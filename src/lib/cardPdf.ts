import business from '../config/business'
import { LOGO_C, LOGO_W, logoBWithStem } from '../components/ui/logoParts'
import { directionsLink } from './links'

/**
 * Printable PDF of the business card front, laid out after the printed one: hanging emblem, gold band.
 *
 * The card is drawn with Canvas 2D in a 400×252 design space (same geometry as
 * the on-screen card), rendered at ~650 dpi, and wrapped in a minimal,
 * dependency-free PDF at the exact card size (85.6 × 54 mm) with clickable
 * phone / e-mail / website / LinkedIn links.
 */

const W = 400
const H = 252
const CARD_MM = { w: 85.6, h: 54 }
const SCALE = 5.5 // 2200 × 1386 px ≈ 650 dpi at 85.6 mm

const ICONS = {
  phone:
    'M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384',
  mail: 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7 M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  globe: 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20z M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20 M2 12h20',
  instagram: 'M8 3.5h8a4.5 4.5 0 0 1 4.5 4.5v8a4.5 4.5 0 0 1-4.5 4.5H8A4.5 4.5 0 0 1 3.5 16V8A4.5 4.5 0 0 1 8 3.5z M12 8.2a3.8 3.8 0 1 0 0 7.6a3.8 3.8 0 1 0 0-7.6z',
  facebook: 'M14.5 8.5h2V5h-2.6A3.4 3.4 0 0 0 10.5 8.4V11H8v3.4h2.5V21h3.4v-6.6h2.4l.5-3.4h-2.9V9.2c0-.4.3-.7.6-.7Z',
  whatsapp: 'M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z M9 9.5c.4 2.4 2.6 4.8 5.5 5.5',
  pin: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0 M12 7a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
}

const FONT_LOGO = '"Lora Variable", Lora'
const FONT_TEXT = '"Inter Variable", Inter'

type Ctx = CanvasRenderingContext2D

/** Draws text with manual letter-spacing (canvas letterSpacing is not universal). */
function spacedText(ctx: Ctx, text: string, x: number, y: number, spacing: number, align: 'center' | 'left' = 'center') {
  const chars = [...text]
  const widths = chars.map((c) => ctx.measureText(c).width)
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)
  let cx = align === 'center' ? x - total / 2 : x
  ctx.textAlign = 'left'
  chars.forEach((c, i) => {
    ctx.fillText(c, cx, y)
    cx += widths[i] + spacing
  })
}

/** Shrinks the font until `text` fits `maxWidth`, then draws it. */
function fitText(ctx: Ctx, text: string, x: number, y: number, maxWidth: number, weight: number, size: number, family: string) {
  let s = size
  ctx.font = `${weight} ${s}px ${family}`
  while (ctx.measureText(text).width > maxWidth && s > 6) {
    s -= 0.25
    ctx.font = `${weight} ${s}px ${family}`
  }
  ctx.fillText(text, x, y)
}

function drawIcon(ctx: Ctx, d: string, cx: number, cy: number, size: number, color: string) {
  const k = size / 24
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(k, k)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(d))
  ctx.restore()
}

function drawNfc(ctx: Ctx, cx: number, cy: number, size: number) {
  const k = size / 24
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(k, k)
  ctx.globalAlpha = 0.8
  ctx.strokeStyle = business.theme.primary
  ctx.fillStyle = business.theme.primary
  ctx.lineWidth = 1.7
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(4.6, 12, 1.3, 0, Math.PI * 2)
  ctx.fill()
  const a = (52 * Math.PI) / 180
  for (const r of [5.5, 10, 14.5]) {
    ctx.beginPath()
    ctx.arc(4, 12, r, -a, a)
    ctx.stroke()
  }
  ctx.restore()
}

export interface CardLink {
  /** Rectangle in the 400×252 design space: x, y, width, height. */
  rect: [number, number, number, number]
  uri: string
}

/** Contact rows printed on the card: phone, e-mail, first social profile, address. The website is on the gold band. */
function rows() {
  const { contact, social } = business
  const out: { icon: string; text: string; uri: string }[] = []
  if (contact.phone) out.push({ icon: ICONS.phone, text: contact.phoneDisplay ?? contact.phone, uri: `tel:${contact.phone}` })
  if (contact.email) out.push({ icon: ICONS.mail, text: contact.email, uri: `mailto:${contact.email}` })
  for (const s of social.slice(0, 1)) out.push({ icon: ICONS[s.icon as keyof typeof ICONS] ?? ICONS.link, text: s.handle ?? s.label, uri: s.url })
  if (contact.address) out.push({ icon: ICONS.pin, text: `${contact.address.street}, ${contact.address.city}`, uri: directionsLink(business) })
  return out
}

/** Draws the card front into a 400×252 design space; returns link areas. */
export function drawCardFront(ctx: Ctx): CardLink[] {
  const { theme, profile, logo, contact } = business
  const band = 30
  const links: CardLink[] = []

  ctx.fillStyle = theme.background
  ctx.fillRect(0, 0, W, H)
  ctx.textBaseline = 'alphabetic'

  // Left: the emblem hanging from the top edge, then the name of the agency.
  const cx = 98
  const k = 100 / LOGO_W
  ctx.save()
  ctx.translate(cx - 50, 82)
  ctx.scale(k, k)
  ctx.fillStyle = theme.primary
  ctx.fill(new Path2D(logoBWithStem(82 / k + 10)))
  ctx.fill(new Path2D(LOGO_C))
  ctx.restore()
  ctx.fillStyle = theme.ink
  ctx.font = `500 11.6px ${FONT_LOGO}`
  spacedText(ctx, logo.wordmark.primary, cx, 180, 0.35)
  ctx.fillStyle = theme.muted ?? theme.ink
  ctx.font = `400 6.6px ${FONT_LOGO}`
  spacedText(ctx, logo.wordmark.secondary, cx, 190, 0.85)

  // Right: the person, then the contact rows.
  const x0 = 202
  const maxX = 384
  ctx.textAlign = 'left'
  ctx.fillStyle = theme.primary
  fitText(ctx, `${profile.firstName} ${profile.lastName}`, x0, 54, maxX - x0 - 26, 600, 20, FONT_LOGO)
  ctx.fillStyle = theme.ink
  fitText(ctx, [profile.role, profile.qualification].filter(Boolean).join(' & '), x0, 69, maxX - x0, 400, 9, FONT_TEXT)
  rows().forEach((row, i) => {
    const ry = 103 + i * 26
    drawIcon(ctx, row.icon, x0 + 7, ry, 13, theme.primary)
    ctx.fillStyle = theme.ink
    fitText(ctx, row.text, x0 + 22, ry + 3.6, maxX - x0 - 22, 500, 10.4, FONT_TEXT)
    links.push({ rect: [x0, ry - 12, maxX - x0, 24], uri: row.uri })
  })

  // Gold band with the website, as on the printed card.
  ctx.fillStyle = theme.primary
  ctx.fillRect(0, H - band, W, band)
  if (contact.website) {
    ctx.fillStyle = theme.onPrimary ?? '#000'
    ctx.font = `600 12px ${FONT_LOGO}`
    spacedText(ctx, contact.websiteDisplay ?? contact.website, W / 2, H - band / 2 + 4, 1)
    links.push({ rect: [90, H - band, 220, band], uri: contact.website })
  }

  drawNfc(ctx, 374, 26, 18)
  return links
}

// ── Minimal PDF writer (one page, one JPEG, link annotations) ─────────────

const latin1 = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 0xff)
const pdfString = (s: string) => `(${s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')})`
/** UTF-16BE hex string, for non-ASCII metadata. */
const pdfText = (s: string) =>
  '<FEFF' + [...s].map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('').toUpperCase() + '>'

export function buildPdf(
  jpeg: Uint8Array,
  px: { w: number; h: number },
  links: CardLink[],
  title: string,
): Uint8Array {
  const mm = 72 / 25.4
  const pw = +(CARD_MM.w * mm).toFixed(2)
  const ph = +(CARD_MM.h * mm).toFixed(2)
  const sx = pw / W
  const sy = ph / H

  const annots = links.map((l) => {
    const [x, y, w, h] = l.rect
    const r = [x * sx, ph - (y + h) * sy, (x + w) * sx, ph - y * sy].map((v) => v.toFixed(2)).join(' ')
    return `<< /Type /Annot /Subtype /Link /Rect [${r}] /Border [0 0 0] /A << /S /URI /URI ${pdfString(l.uri)} >> >>`
  })
  const firstAnnot = 6
  const infoId = firstAnnot + annots.length
  const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`

  const objects: (string | [string, Uint8Array])[] = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R /Annots [${annots
      .map((_, i) => `${firstAnnot + i} 0 R`)
      .join(' ')}] >>`,
    [
      `<< /Type /XObject /Subtype /Image /Width ${px.w} /Height ${px.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,
      jpeg,
    ],
    [`<< /Length ${content.length} >>`, latin1(content)],
    ...annots,
    `<< /Title ${pdfText(title)} /Author ${pdfText(business.company.legalName ?? business.company.name)} /Producer (Popcard) >>`,
  ]

  const chunks: Uint8Array[] = []
  let size = 0
  const push = (b: Uint8Array) => {
    chunks.push(b)
    size += b.length
  }
  push(latin1('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'))
  const offsets: number[] = []
  objects.forEach((obj, i) => {
    offsets.push(size)
    if (typeof obj === 'string') {
      push(latin1(`${i + 1} 0 obj\n${obj}\nendobj\n`))
    } else {
      push(latin1(`${i + 1} 0 obj\n${obj[0]}\nstream\n`))
      push(obj[1])
      push(latin1('\nendstream\nendobj\n'))
    }
  })
  const xref = size
  push(
    latin1(
      `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` +
        offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('') +
        `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
    ),
  )
  const out = new Uint8Array(size)
  let o = 0
  for (const c of chunks) {
    out.set(c, o)
    o += c.length
  }
  return out
}

/** Renders the card and returns the PDF bytes. */
export async function renderCardPdf(): Promise<Uint8Array> {
  await Promise.all([
    document.fonts.load(`500 12px ${FONT_LOGO}`),
    document.fonts.load(`600 20px ${FONT_LOGO}`),
    document.fonts.load(`500 12px ${FONT_TEXT}`),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(W * SCALE)
  canvas.height = Math.round(H * SCALE)
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / W, canvas.height / H)
  const links = drawCardFront(ctx)
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/jpeg', 0.93),
  )
  const jpeg = new Uint8Array(await blob.arrayBuffer())
  return buildPdf(jpeg, { w: canvas.width, h: canvas.height }, links, `Carte de visite — ${business.company.name}`)
}

export const cardPdfFileName = () =>
  `carte-visite-${business.company.name}`
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .toLowerCase() + '.pdf'

/** Generates and downloads the card PDF. */
export async function downloadCardPdf() {
  const bytes = await renderCardPdf()
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
  const a = document.createElement('a')
  a.href = url
  a.download = cardPdfFileName()
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
