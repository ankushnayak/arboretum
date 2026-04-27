'use server'

import { revalidatePath } from 'next/cache'

import { getCurrentUserRole } from '@/lib/auth'
import { generatePlantMetadata } from '@/lib/openai'
import { createClient } from '@/lib/supabase/server'
import { parseTags } from '@/lib/utils'
import { plantSchema } from '@/lib/validation'

type FormState = {
  success: boolean
  message: string
  fieldErrors?: Record<string, string[] | undefined>
}

type PlantSuggestionState = {
  success: boolean
  message: string
  data?: {
    name: string
    local_name: string
    scientific_name: string
    description: string
    tags: string[]
  }
}

async function uploadImages(files: File[]) {
  const supabase = await createClient()
  const uploadedUrls: string[] = []

  for (const file of files) {
    if (!file.size) {
      continue
    }

    const extension = file.name.split('.').pop() || 'jpg'
    const filePath = `plants/${Date.now()}-${crypto.randomUUID()}.${extension}`
    const { error } = await supabase.storage.from('plant-images').upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || 'image/jpeg',
    })

    if (error) {
      throw new Error(`Image upload failed: ${error.message}`)
    }

    const { data } = supabase.storage.from('plant-images').getPublicUrl(filePath)
    uploadedUrls.push(data.publicUrl)
  }

  return uploadedUrls
}

async function assertAdmin() {
  const role = await getCurrentUserRole()

  if (!role || (role !== 'admin' && role !== 'super_admin')) {
    throw new Error('You do not have permission to manage plants.')
  }

  return role
}

export async function createPlantAction(formData: FormData): Promise<FormState> {
  try {
    await assertAdmin()

    const parsed = plantSchema.safeParse({
      name: formData.get('name'),
      local_name: formData.get('local_name'),
      scientific_name: formData.get('scientific_name'),
      description: formData.get('description'),
      latitude: formData.get('latitude'),
      longitude: formData.get('longitude'),
      tags: parseTags(String(formData.get('tags') ?? '')),
      existingImages: [],
    })

    if (!parsed.success) {
      return {
        success: false,
        message: 'Please review the highlighted fields.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    const files = formData.getAll('images').filter((value): value is File => value instanceof File)
    const uploadedUrls = await uploadImages(files)
    const supabase = await createClient()

    const { error } = await supabase.from('plants').insert({
      name: parsed.data.name,
      local_name: parsed.data.local_name,
      scientific_name: parsed.data.scientific_name,
      description: parsed.data.description,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      tags: parsed.data.tags,
      images: uploadedUrls,
    })

    if (error) {
      return {
        success: false,
        message: error.message,
      }
    }

    revalidatePath('/admin')
    revalidatePath('/map')
    return {
      success: true,
      message: 'Plant created successfully.',
    }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unable to create plant.',
    }
  }
}

export async function updatePlantAction(formData: FormData): Promise<FormState> {
  try {
    await assertAdmin()

    const id = String(formData.get('id') ?? '')
    const parsed = plantSchema.safeParse({
      name: formData.get('name'),
      local_name: formData.get('local_name'),
      scientific_name: formData.get('scientific_name'),
      description: formData.get('description'),
      latitude: formData.get('latitude'),
      longitude: formData.get('longitude'),
      tags: parseTags(String(formData.get('tags') ?? '')),
      existingImages: formData.getAll('existingImages'),
    })

    if (!parsed.success) {
      return {
        success: false,
        message: 'Please review the highlighted fields.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    const files = formData.getAll('images').filter((value): value is File => value instanceof File)
    const uploadedUrls = await uploadImages(files)
    const supabase = await createClient()

    const { error } = await supabase
      .from('plants')
      .update({
        name: parsed.data.name,
        local_name: parsed.data.local_name,
        scientific_name: parsed.data.scientific_name,
        description: parsed.data.description,
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        tags: parsed.data.tags,
        images: uploadedUrls.length
          ? [...parsed.data.existingImages, ...uploadedUrls]
          : parsed.data.existingImages,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      return {
        success: false,
        message: error.message,
      }
    }

    revalidatePath('/admin')
    revalidatePath(`/tree/${id}`)
    revalidatePath('/map')
    return {
      success: true,
      message: 'Plant updated successfully.',
    }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unable to update plant.',
    }
  }
}

export async function suggestPlantMetadataAction(formData: FormData): Promise<PlantSuggestionState> {
  try {
    await assertAdmin()

    const query = String(formData.get('query') ?? '').trim()
    const localLanguage = String(formData.get('localLanguage') ?? '').trim()

    if (query.length < 2) {
      return {
        success: false,
        message: 'Enter a plant name or search phrase first.',
      }
    }

    const suggestion = await generatePlantMetadata({
      query,
      localLanguage,
    })

    return {
      success: true,
      message: 'AI suggestion generated. Review and edit before saving.',
      data: suggestion,
    }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Unable to generate plant metadata right now.',
    }
  }
}

export async function deletePlantAction(formData: FormData): Promise<FormState> {
  try {
    const role = await assertAdmin()

    if (role !== 'super_admin') {
      return {
        success: false,
        message: 'Only super admins can delete plants.',
      }
    }

    const id = String(formData.get('id') ?? '')
    const supabase = await createClient()
    const { error } = await supabase.from('plants').delete().eq('id', id)

    if (error) {
      return {
        success: false,
        message: error.message,
      }
    }

    revalidatePath('/admin')
    revalidatePath('/map')
    return {
      success: true,
      message: 'Plant deleted successfully.',
    }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unable to delete plant.',
    }
  }
}

export async function updatePlantOfWeekAction(formData: FormData): Promise<FormState> {
  try {
    await assertAdmin()

    const plantId = String(formData.get('plantId') ?? '').trim()
    const supabase = await createClient()
    const { error } = await supabase.from('public_highlights').upsert({
      id: 'plant_of_week',
      plant_id: plantId || null,
      updated_at: new Date().toISOString(),
    })

    if (error) {
      return {
        success: false,
        message: error.message,
      }
    }

    revalidatePath('/admin')
    revalidatePath('/dashboard')

    return {
      success: true,
      message: plantId
        ? 'Plant of the Week updated successfully.'
        : 'Plant of the Week cleared successfully.',
    }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unable to update Plant of the Week.',
    }
  }
}
