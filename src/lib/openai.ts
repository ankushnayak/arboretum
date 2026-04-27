import 'server-only'

type PlantMetadataSuggestion = {
  name: string
  local_name: string
  scientific_name: string
  description: string
  tags: string[]
}

type GeneratePlantMetadataInput = {
  query: string
  localLanguage: string
}

const plantMetadataSchema = {
  name: 'plant_metadata',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    properties: {
      name: { type: 'string' },
      local_name: { type: 'string' },
      scientific_name: { type: 'string' },
      description: { type: 'string' },
      tags: {
        type: 'array',
        items: { type: 'string' },
      },
    },
    required: ['name', 'local_name', 'scientific_name', 'description', 'tags'],
  },
} as const

function getOpenAIConfig() {
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured.')
  }

  return {
    apiKey,
    model: process.env.OPENAI_MODEL || 'gpt-5.4-mini',
  }
}

function parseStructuredOutput(payload: unknown): PlantMetadataSuggestion {
  if (!payload || typeof payload !== 'object') {
    throw new Error('OpenAI returned an empty response.')
  }

  const response = payload as {
    output_text?: string
    output?: Array<{
      content?: Array<{
        type?: string
        text?: string
      }>
    }>
  }

  const text =
    response.output_text ||
    response.output
      ?.flatMap((item) => item.content ?? [])
      .find((item) => item.type === 'output_text' || typeof item.text === 'string')
      ?.text

  if (!text) {
    throw new Error('OpenAI did not return structured text output.')
  }

  const parsed = JSON.parse(text) as PlantMetadataSuggestion

  return {
    name: parsed.name?.trim() || '',
    local_name: parsed.local_name?.trim() || '',
    scientific_name: parsed.scientific_name?.trim() || '',
    description: parsed.description?.trim() || '',
    tags: Array.isArray(parsed.tags)
      ? parsed.tags
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean)
          .slice(0, 8)
      : [],
  }
}

export async function generatePlantMetadata({
  query,
  localLanguage,
}: GeneratePlantMetadataInput) {
  const { apiKey, model } = getOpenAIConfig()

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      input: [
        {
          role: 'system',
          content: [
            {
              type: 'input_text',
              text:
                'You generate botanical metadata for a campus tree and plant information system. Return strict JSON only. If uncertain, give the most likely identification but keep description careful and avoid making up highly specific facts. Write concise, public-facing content. Tags should be short lowercase keywords.',
            },
          ],
        },
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: `Plant search query: ${query}\nPreferred local language for local_name: ${localLanguage || 'same as the admin input language if known, otherwise leave blank'}`,
            },
          ],
        },
      ],
      text: {
        format: {
          type: 'json_schema',
          ...plantMetadataSchema,
        },
      },
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`OpenAI request failed: ${response.status} ${errorText}`)
  }

  return parseStructuredOutput(await response.json())
}
