import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import puppeteer from 'puppeteer'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const indexHtml = path.join(__dirname, 'index.html')
const outPdf = path.join(__dirname, 'Silhouette-presentation.pdf')
const fileUrl = pathToFileURL(indexHtml).href

const browser = await puppeteer.launch({ headless: true })
try {
  const page = await browser.newPage()
  await page.goto(fileUrl, { waitUntil: 'networkidle0', timeout: 120_000 })
  await page.emulateMediaType('print')
  await page.pdf({
    path: outPdf,
    format: 'A4',
    landscape: true,
    printBackground: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
  })
  console.log('PDF:', outPdf)
} finally {
  await browser.close()
}
