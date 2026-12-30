import { createRequire } from 'node:module'

// Same glyphs and wordmark as the Open Design reader.
export const ui = createRequire(import.meta.url)(
  process.cwd() + '/design/whale-reader/assets/components.js'
) as {
  whale: string
  icon: (key: string, size?: number) => string
  parts: (data: { title: string; tags: string[] }) => [string, string]
  library: string
  exit: string
  pager: string
  lead: (title: string, date: string[], minutes: number, author: string) => string
}
