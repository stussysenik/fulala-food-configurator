import type { FullMenu } from './types'
import { ApiError } from './types'

const CONVEX_URL = import.meta.env.VITE_CONVEX_URL

if (!CONVEX_URL) {
  throw new Error(
    'VITE_CONVEX_URL is not set. Add it to your .env file.',
  )
}

async function query<T>(path: string, args: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`${CONVEX_URL}/api/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path, args, format: 'json' }),
  })

  if (!res.ok) {
    throw new ApiError(res.status, `Convex query "${path}" failed: ${res.statusText}`)
  }

  const json = await res.json()
  return json.value ?? json
}

export async function fetchFullMenu(): Promise<FullMenu> {
  const categories = await query<FullMenu['categories']>('menu:getFullMenu')
  return { categories }
}
