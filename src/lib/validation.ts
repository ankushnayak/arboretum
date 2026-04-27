import { z } from 'zod'

export const plantSchema = z.object({
  name: z.string().min(2, 'Name is required.'),
  local_name: z.string().default(''),
  scientific_name: z.string().min(2, 'Scientific name is required.'),
  description: z.string().min(20, 'Description should be descriptive.'),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  tags: z.array(z.string()).default([]),
  existingImages: z.array(z.string().url()).default([]),
})
