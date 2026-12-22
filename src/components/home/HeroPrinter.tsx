'use client'

import { useEffect, useRef, useState } from 'react'
import { useLocale } from '@/i18n/useLocale'

// A pixel-art Bambu Lab A1 prints Burak once, layer by layer. The figure turns
// to full color, hops off the bed and stays. A click prints again.
// The sprite sheet and these numbers come from ~/Documents/github-profil-banner
// (anim.cjs --atlas). One unit is one figure pixel; a printer cell is two units.
const SPRITES = '/images/hero/a1-print.webp'

type Rect = readonly [x: number, y: number, w: number, h: number]
const R = {
  printer: [0, 0, 270, 324],
  color: [272, 0, 80, 154],
  blue: [354, 0, 80, 154],
  white: [436, 0, 80, 154],
  blink: [436, 156, 80, 11],
  head: [272, 156, 38, 68],
  box: [330, 156, 44, 50],
  rail: [272, 232, 270, 40],
  bubble: [272, 280, 166, 36],
} as const satisfies Record<string, Rect>

const VIEW = { x: 52, y: 6, w: 470, h: 340 }
const SCALE = 3
const PX = 62
const PY = 16
const FIG = { w: 80, h: 154 }
const BED_X = 152
const BED_Y = 278
const STAND = { x: 380, y: 184 }
const HOME = PX + 16 * 2
const NOZZLE_TOP = BED_Y - FIG.h - 4
const LAYER = 5
// First and last filled column of each layer, from the shoes up.
const LAYERS = [
  [18, 65], [18, 65], [22, 61], [22, 61], [1, 77], [0, 79], [2, 79], [10, 79], [12, 79], [12, 79], [14, 71],
  [15, 69], [18, 66], [20, 63], [16, 67], [14, 69], [12, 74], [8, 75], [4, 79], [4, 79], [4, 79], [7, 76],
  [8, 75], [8, 75], [8, 75], [8, 75], [10, 73], [14, 69], [20, 63], [22, 57], [28, 45],
] as const
// Where each letter of "builder, solver" ends inside the bubble.
const LETTERS = [22, 34, 38, 44, 56, 68, 78, 84, 92, 104, 116, 122, 134, 146, 156]

// The scenes, in seconds.
const T = { idle: 0.5, approach: 0.5, layer: 0.2, park: 0.6, color: 0.8, rest: 0.5, hop: 0.65, pause: 0.35, letter: 0.09 }
const PRINT_AT = T.idle + T.approach
const PARK_AT = PRINT_AT + LAYERS.length * T.layer
const COLOR_AT = PARK_AT + T.park
const HOP_AT = COLOR_AT + T.color + T.rest
const TALK_AT = HOP_AT + T.hop + T.pause
const END = TALK_AT + LETTERS.length * T.letter

const DIGITS: Record<string, string> = {
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111',
  '%': '101001010100101',
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t))
const clamp = (t: number) => Math.min(1, Math.max(0, t))

type Point = readonly [number, number]

function hose(ctx: CanvasRenderingContext2D, a: Point, b: Point, c: Point, d: Point) {
  const points: Point[] = []
  for (let i = 0; i <= 120; i++) {
    const t = i / 120
    const u = 1 - t
    const at = (k: 0 | 1) =>
      Math.round((u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) / 2) * 2
    points.push([at(0), at(1)])
  }
  for (const [color, offset, size] of [['#0e1016', 4, 8], ['#54606c', 2, 4], ['#7a8692', 2, 2]] as const) {
    ctx.fillStyle = color
    for (const [x, y] of points) ctx.fillRect(x - offset, y - offset, size, size)
  }
}

function draw(ctx: CanvasRenderingContext2D, sprites: HTMLImageElement, time: number) {
  const sprite = (r: Rect, x: number, y: number) => ctx.drawImage(sprites, r[0], r[1], r[2], r[3], x, y, r[2], r[3])
  // Rows [from, to) of a figure sprite, counted from the top.
  const rows = (r: Rect, x: number, y: number, from: number, to: number, left = 0, right: number = FIG.w) => {
    if (to > from && right > left)
      ctx.drawImage(sprites, r[0] + left, r[1] + from, right - left, to - from, x + left, y + from, right - left, to - from)
  }

  // Where the nozzle is.
  let nozzleX = HOME
  let nozzleY = NOZZLE_TOP
  let layer = -1
  let done = 0
  const start = BED_X + LAYERS[0][0]
  const lastLayer = LAYERS.length - 1
  const lastX = BED_X + LAYERS[lastLayer][lastLayer % 2 === 0 ? 1 : 0]
  if (time < PRINT_AT) {
    const t = ease(clamp((time - T.idle) / T.approach))
    nozzleX = HOME + (start - HOME) * t
    nozzleY = NOZZLE_TOP + (BED_Y - LAYER - NOZZLE_TOP) * t
  } else if (time < PARK_AT) {
    const p = (time - PRINT_AT) / T.layer
    layer = Math.min(lastLayer, Math.floor(p))
    done = clamp(p - layer)
    const [a, b] = LAYERS[layer]
    nozzleX = BED_X + (layer % 2 === 0 ? a + (b - a) * done : b - (b - a) * done)
    nozzleY = Math.max(NOZZLE_TOP, BED_Y - (layer + 1) * LAYER - 1)
  } else {
    nozzleX = lastX + (HOME - lastX) * ease(clamp((time - PARK_AT) / T.park))
  }
  const lift = Math.round((nozzleY - (PY + 52 * 2)) / 2) * 2
  const gantry = PY + lift
  const headX = PX + Math.round((nozzleX - PX) / 2 - 67) * 2

  ctx.clearRect(VIEW.x, VIEW.y, VIEW.w, VIEW.h)
  sprite(R.printer, PX, PY)

  // The figure on the bed.
  const top = BED_Y - FIG.h
  if (layer >= 0) {
    const y = FIG.h - layer * LAYER
    rows(R.blue, BED_X, top, y, FIG.h)
    const x = Math.round(nozzleX - BED_X)
    const from = Math.max(0, y - LAYER)
    if (layer % 2 === 0) rows(R.blue, BED_X, top, from, y, 0, Math.min(FIG.w, x + 1))
    else rows(R.blue, BED_X, top, from, y, Math.max(0, x), FIG.w)
  } else if (time >= PARK_AT && time < HOP_AT) {
    const colored = Math.round(clamp((time - COLOR_AT) / T.color) * (FIG.h + 6))
    const edge = Math.max(0, FIG.h - colored)
    if (time < COLOR_AT) rows(R.blue, BED_X, top, 0, FIG.h)
    else {
      rows(R.blue, BED_X, top, 0, Math.max(0, edge - 4))
      rows(R.white, BED_X, top, Math.max(0, edge - 4), edge)
      rows(R.color, BED_X, top, edge, FIG.h)
    }
  }

  // Cable, filament tube, then the moving parts over them.
  const boxX = PX + 126 * 2
  hose(ctx, [boxX, gantry + 96], [boxX + 8, gantry + 148], [PX + 274, PY + 280], [PX + 238, PY + 308])
  const tubeX = headX + 67 * 2
  hose(ctx, [tubeX, gantry + 40], [tubeX + 4, PY - 20 + lift * 0.72], [boxX - 2, PY - 20 + lift * 0.72], [boxX, gantry + 62])
  sprite(R.rail, PX, gantry + 70)
  sprite(R.box, PX + 220, gantry + 50)
  sprite(R.head, headX + 116, gantry + 36)
  if (layer >= 0) {
    ctx.fillStyle = '#ff9b3d'
    ctx.fillRect(tubeX - 1, nozzleY - 1, 3, 2)
  }

  // The touch screen stays in front of the cable.
  ctx.drawImage(sprites, 200, 254, 52, 34, PX + 200, PY + 254, 52, 34)
  const ui = { x: PX + 206, y: PY + 260, w: 42, h: 24 }
  ctx.fillStyle = '#161b22'
  ctx.fillRect(ui.x, ui.y, ui.w, ui.h)
  if (time < PARK_AT) {
    const percent = layer < 0 ? 0 : Math.min(99, Math.round(((layer + done) / LAYERS.length) * 100))
    const label = `${percent}%`
    ctx.fillStyle = '#e6edf3'
    let x = ui.x + Math.floor((ui.w - label.length * 4 + 1) / 2)
    for (const char of label) {
      for (let i = 0; i < 15; i++) if (DIGITS[char][i] === '1') ctx.fillRect(x + (i % 3), ui.y + 5 + Math.floor(i / 3), 1, 1)
      x += 4
    }
    ctx.fillStyle = '#3d444d'
    ctx.fillRect(ui.x + 4, ui.y + 15, ui.w - 8, 3)
    ctx.fillStyle = '#00ae42'
    ctx.fillRect(ui.x + 4, ui.y + 15, Math.round(((ui.w - 8) * percent) / 100), 3)
  } else {
    ctx.fillStyle = '#00ae42'
    for (let i = 0; i < 10; i++) ctx.fillRect(ui.x + 15 + i, ui.y + 6 + (i < 4 ? 5 + i : 11 - i), 2, 3)
  }

  // Off the bed: one hop, then the figure stands there and talks.
  if (time < HOP_AT) return
  const t = clamp((time - HOP_AT) / T.hop)
  const x = Math.round(BED_X + (STAND.x - BED_X) * t)
  const y = Math.round(top + (STAND.y - top) * t - 4 * 64 * t * (1 - t))
  sprite(R.color, x, y)
  const awake = time - TALK_AT
  if (awake > 1 && awake % 4.2 < 0.15) sprite(R.blink, x, y + 49)
  if (awake < 0) return
  const letters = Math.min(LETTERS.length, Math.floor(awake / T.letter) + 1)
  const [bx, by, bw, bh] = R.bubble
  const left = STAND.x + FIG.w / 2 - 83
  ctx.drawImage(sprites, bx, by, bw, bh, left, STAND.y - 38, bw, bh)
  if (letters < LETTERS.length) {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(left + LETTERS[letters - 1], STAND.y - 38 + 6, bw - 4 - LETTERS[letters - 1], 18)
  }
}

export function HeroPrinter() {
  const { t } = useLocale()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [run, setRun] = useState(0)

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    ctx.setTransform(SCALE, 0, 0, SCALE, -VIEW.x * SCALE, -VIEW.y * SCALE)
    ctx.imageSmoothingEnabled = false

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sprites = new Image()
    let frame = 0
    let last = 0
    let time = 0
    let shown = -1
    let visible = false
    let ready = false

    const tick = (now: number) => {
      // Time stops while the scene is off screen, so the print is not missed.
      time += Math.min(0.1, (now - last) / 1000)
      last = now
      const step = Math.floor(time * 30)
      if (step !== shown) {
        shown = step
        draw(ctx, sprites, step / 30)
      }
      frame = requestAnimationFrame(tick)
    }
    const update = () => {
      cancelAnimationFrame(frame)
      if (!ready) return
      if (still) draw(ctx, sprites, END)
      else if (visible) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    }, { threshold: 0.35 })

    sprites.onload = () => {
      ready = true
      draw(ctx, sprites, still ? END : 0)
      update()
    }
    sprites.src = SPRITES
    observer.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      sprites.onload = null
    }
  }, [run])

  return (
    <button
      type="button"
      onClick={() => setRun((n) => n + 1)}
      aria-label={t('hero.printer.label')}
      title={t('hero.printer.again')}
      className="block w-full max-w-[560px] cursor-pointer rounded-lg"
    >
      <canvas ref={canvas} width={VIEW.w * SCALE} height={VIEW.h * SCALE} aria-hidden="true" className="block h-auto w-full" />
    </button>
  )
}
