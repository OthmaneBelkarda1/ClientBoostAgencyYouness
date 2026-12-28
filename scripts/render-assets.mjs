/**
 * Popcard — regenerates the brand images from the config:
 *
 *   public/brand/og-image.jpg           (1200×630 — link preview on WhatsApp, Facebook, Instagram…)
 *   public/brand/apple-touch-icon.png   (180×180 — home-screen icon)
 *
 * Usage:   npm run render:assets
 *
 * Uses your installed Google Chrome (or set CHROME_PATH). Requires Node ≥ 22.6.
 */
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import business from '../src/config/business.ts'
import { LOGO_C, logoBWithStem } from '../src/components/ui/logoParts.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const brand = path.join(root, 'public', 'brand')
const CHROME =
  process.env.CHROME_PATH ??
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
  ].find((p) => fs.existsSync(p))

if (!CHROME) throw new Error('Chrome not found — set CHROME_PATH')
fs.mkdirSync(brand, { recursive: true })

const browser = await chromium.launch({ executablePath: CHROME })
const page = await browser.newPage()

// 0. Vector logo → transparent PNG twin (2000 px wide), for the PDF card and the share image.
if (business.logo.src?.endsWith('.svg')) {
  const svg = fs.readFileSync(path.join(root, 'public', business.logo.src.replace(/^\//, '')), 'utf8')
  const W = 2000
  const H = Math.round((W * (business.logo.height ?? W)) / (business.logo.width ?? W))
  await page.setViewportSize({ width: W, height: H })
  await page.setContent(`<html><body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="display:block;width:${W}px;height:${H}px"></body></html>`)
  await page.screenshot({ path: path.join(brand, business.logo.src.replace(/^\/brand\//, '').replace(/\.svg$/, '.png')), omitBackground: true })
  console.log('  ✓ logo.png (from logo.svg)')
}

const t = business.theme
const mark = fs.readFileSync(path.join(root, 'public', 'favicon.svg'), 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const lora = fs.readFileSync(path.join(root, 'node_modules/@fontsource-variable/lora/files/lora-latin-wght-normal.woff2')).toString('base64')
const { profile, contact, logo } = business

// 1. Open Graph image (link previews), after the printed card: hanging emblem, gold band.
await page.setViewportSize({ width: 1200, height: 630 })
await page.setContent(`<html><head><style>@font-face{font-family:Lora;font-weight:400 700;src:url(data:font/woff2;base64,${lora}) format('woff2')}</style></head><body style="margin:0;font-family:Lora">
<div style="position:relative;width:1200px;height:630px;overflow:hidden;color:${t.ink};background:${t.background}">
  <svg viewBox="0 0 825 630" width="330" style="position:absolute;left:120px;top:150px;overflow:visible" fill="${t.primary}"><path d="${logoBWithStem(500)}"/><path d="${LOGO_C}"/></svg>
  <div style="position:absolute;left:35px;width:500px;top:426px;text-align:center;font-size:36px;font-weight:500;white-space:nowrap">${esc(logo.wordmark.primary)}<div style="font-size:20px;letter-spacing:.09em;color:${t.muted}">${esc(logo.wordmark.secondary)}</div></div>
  <div style="position:absolute;left:610px;top:170px">
    <div style="font-size:66px;font-weight:600;line-height:1.1;color:${t.primary}">${esc(profile.firstName)} ${esc(profile.lastName)}</div>
    <div style="margin-top:14px;font-size:29px;line-height:1.4">${esc(profile.role)}<br/>${esc(profile.qualification)}</div>
    <div style="margin-top:28px;font-size:42px;font-weight:600">${esc(contact.phoneDisplay)}</div>
  </div>
  <div style="position:absolute;inset:auto 0 0 0;height:84px;line-height:80px;text-align:center;background:${t.primary};color:${t.onPrimary};font-size:32px;font-weight:600;letter-spacing:.06em">${esc(contact.websiteDisplay)}</div>
</div></body></html>`)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: path.join(brand, 'og-image.jpg'), type: 'jpeg', quality: 88 })
console.log('  ✓ og-image.jpg')

// 2. Apple touch icon (square, iOS applies its own rounding).
await page.setViewportSize({ width: 180, height: 180 })
await page.setContent(`<html><body style="margin:0">${mark.replace('<svg ', '<svg width="180" height="180" ').replace(/rx="\d+"/, 'rx="0"')}</body></html>`)
await page.screenshot({ path: path.join(brand, 'apple-touch-icon.png') })
console.log('  ✓ apple-touch-icon.png')

await browser.close()
