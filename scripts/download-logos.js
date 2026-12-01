import fs from 'node:fs/promises'
import path from 'node:path'
import { catalog } from './association-catalog.js'

// Optional public assets; missing images never stop the application.
const directory = path.resolve('client/public/logos')
await fs.mkdir(directory, { recursive: true })
const results = await Promise.all(catalog.map(async entry => {
  const target = path.join(directory, path.basename(entry.logoPath))
  try {
    try {
      await fs.access(target)
      return true
    } catch {}
    const response = await fetch(entry.logoSource, { signal: AbortSignal.timeout(15000) })
    if (!response.ok) return false
    const bytes = Buffer.from(await response.arrayBuffer())
    const png = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    const jpg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
    if ((!png && !jpg) || bytes.length > 2000000) return false
    await fs.writeFile(target, bytes)
    return true
  } catch {
    return false
  }
}))
console.log('Association logos available locally: ' + results.filter(Boolean).length + '/' + catalog.length + '. Missing logos use initials.')
