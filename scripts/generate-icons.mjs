// Renders public/favicon.svg into the PNG icons the PWA manifest and iOS need.
// Usage: node scripts/generate-icons.mjs (requires Playwright with Chromium).
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const svg = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8')
const outDir = new URL('../public/icons/', import.meta.url)

// Maskable icons need the artwork inside the central 80% "safe zone".
const targets = [
  { file: 'icon-192.png', size: 192, padding: 0 },
  { file: 'icon-512.png', size: 512, padding: 0 },
  { file: 'apple-touch-icon-180.png', size: 180, padding: 0 },
  { file: 'icon-maskable-512.png', size: 512, padding: 0.12 },
]

const browser = await chromium.launch()
const page = await browser.newPage()
for (const { file, size, padding } of targets) {
  const inset = Math.round(size * padding)
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`
    <body style="margin:0;background:#141210">
      <div style="padding:${inset}px;width:${size - inset * 2}px;height:${size - inset * 2}px">
        ${svg.replace('<svg ', '<svg width="100%" height="100%" ')}
      </div>
    </body>`)
  await page.screenshot({ path: new URL(file, outDir).pathname, omitBackground: false })
}
await browser.close()
