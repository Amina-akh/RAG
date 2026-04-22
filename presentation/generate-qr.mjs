import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import QRCode from 'qrcode'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const indexPath = path.join(__dirname, 'index.html')
const html = fs.readFileSync(indexPath, 'utf8')
const m = html.match(/\bdata-public-url="([^"]+)"/)
const url = (m && m[1].trim()) || 'https://silhouette.app'
const outDir = path.join(__dirname, 'assets')
fs.mkdirSync(outDir, { recursive: true })
const outFile = path.join(outDir, 'qr-app.png')
await QRCode.toFile(outFile, url, {
  width: 256,
  margin: 2,
  color: { dark: '#2a1f24', light: '#ffffff' },
})
console.log('QR →', outFile, '\n URL:', url)
