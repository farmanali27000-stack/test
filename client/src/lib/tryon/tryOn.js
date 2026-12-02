const WRIST = 0
const INDEX_KNUCKLE = 5
const MIDDLE_KNUCKLE = 9
const MIDDLE_TIP = 12
const PINKY_KNUCKLE = 17

const PALM = [0, 1, 5, 9, 13, 17]
const THUMB = [1, 2, 3, 4]
const FINGERS = [
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
  [17, 18, 19, 20],
]

const MAX_SIDE = 1280

// How far the palm stencil reaches past the palm outline, as a share of the palm width.
// Too small and the pattern is cut off at the sides of the hand (gaps, mostly seen when mirrored).
// Too large and the pattern starts to fill the gaps between the fingers.
const PALM_EDGE = 0.32

// Some browsers (Safari) cannot use canvas filters: skip blur there
const CAN_BLUR =
  typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype

export async function loadPhotoCanvas(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const ratio = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * ratio)
  canvas.height = Math.round(bitmap.height * ratio)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)

  bitmap.close()
  return canvas
}

function loadImage(url, anonymous) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    if (anonymous) image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = url
  })
}

// Loads the design picture with CORS so its pixels can be read (pattern.js cuts the henna
// lines out of it). If the host does not allow CORS, the picture still loads but is
// "tainted": the browser lets us show it, not analyse it.
export async function loadDesignImage(url) {
  try {
    return { image: await loadImage(url, true), tainted: false }
  } catch {
    return { image: await loadImage(url, false), tainted: true }
  }
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

export function handPlacement(landmarks, width, height) {
  const point = (index) => ({ x: landmarks[index].x * width, y: landmarks[index].y * height })

  const wrist = point(WRIST)
  const indexKnuckle = point(INDEX_KNUCKLE)
  const middleKnuckle = point(MIDDLE_KNUCKLE)
  const middleTip = point(MIDDLE_TIP)
  const pinkyKnuckle = point(PINKY_KNUCKLE)

  // Fingers may be bent: use the longer of the straight line and the joint-by-joint length
  const fingerLength =
    distance(middleKnuckle, point(10)) +
    distance(point(10), point(11)) +
    distance(point(11), middleTip)
  const palmLength = distance(wrist, middleKnuckle)

  return {
    // Centre of the back of the hand (for palm-only designs)
    palmCenter: { x: (wrist.x + middleKnuckle.x) / 2, y: (wrist.y + middleKnuckle.y) / 2 },
    // Centre of the whole hand, wrist to fingertip (for full-hand designs)
    handCenter: { x: (wrist.x + middleTip.x) / 2, y: (wrist.y + middleTip.y) / 2 },
    palmWidth: distance(indexKnuckle, pinkyKnuckle),
    palmLength,
    handLength: palmLength + fingerLength,
    // Direction the fingers point (-90 degrees = straight up the picture)
    angle: Math.atan2(middleKnuckle.y - wrist.y, middleKnuckle.x - wrist.x),
  }
}

// Stencil of the hand, with soft edges.
export function buildHandMask(landmarks, width, height, palmWidth) {
  const shape = document.createElement('canvas')
  shape.width = width
  shape.height = height
  const ctx = shape.getContext('2d')

  const point = (index) => ({ x: landmarks[index].x * width, y: landmarks[index].y * height })
  const line = (indices) => {
    ctx.beginPath()
    indices.forEach((index, n) => {
      const p = typeof index === 'number' ? point(index) : index
      if (n === 0) ctx.moveTo(p.x, p.y)
      else ctx.lineTo(p.x, p.y)
    })
  }

  ctx.fillStyle = '#fff'
  ctx.strokeStyle = '#fff'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Palm: thinner outline than before, so it no longer fills the gaps between fingers
  ctx.lineWidth = palmWidth * PALM_EDGE
  line(PALM)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Wrist stub: lets the pattern run a little past the wrist instead of a flat cut
  const wrist = point(WRIST)
  const knuckle = point(MIDDLE_KNUCKLE)
  const stub = {
    x: wrist.x + (wrist.x - knuckle.x) * 0.25,
    y: wrist.y + (wrist.y - knuckle.y) * 0.25,
  }
  ctx.lineWidth = palmWidth * 0.75
  line([wrist, stub])
  ctx.stroke()

  // Thumb is wider than the other fingers
  ctx.lineWidth = palmWidth * 0.3
  line(THUMB)
  ctx.stroke()

  ctx.lineWidth = palmWidth * 0.25
  for (const finger of FINGERS) {
    line(finger)
    ctx.stroke()
  }

  if (!CAN_BLUR) return shape

  // Feather the edges so the pattern fades out like ink, not a hard cut
  const soft = document.createElement('canvas')
  soft.width = width
  soft.height = height
  const softCtx = soft.getContext('2d')
  softCtx.filter = `blur(${Math.max(1.5, palmWidth * 0.02)}px)`
  softCtx.drawImage(shape, 0, 0)
  return soft
}

let layer = null

// controls.fit: 'hand' = design covers wrist to fingertips (default), 'palm' = back of hand only
// pattern: the see-through ink canvas made by buildPattern() in pattern.js
export function drawTryOn(canvas, photo, pattern, controls) {
  const { canvas: base, placement, mask } = photo

  canvas.width = base.width
  canvas.height = base.height
  const context = canvas.getContext('2d')
  context.drawImage(base, 0, 0)

  if (!pattern || !placement) return

  const { opacity, scale, rotation, offsetX, offsetY, mirror, blend, fit = 'hand' } = controls

  if (!layer) layer = document.createElement('canvas')
  layer.width = base.width // also clears it
  layer.height = base.height
  const layerContext = layer.getContext('2d')

  const pw = pattern.width
  const ph = pattern.height
  const aspect = pw / ph

  // Size along the finger direction first, then make sure it is wide enough for the palm
  let height, center
  if (fit === 'palm') {
    height = placement.palmLength * 1.25
    center = placement.palmCenter
  } else {
    height = placement.handLength * 1.02
    center = placement.handCenter
  }
  let width = height * aspect
  const minWidth = placement.palmWidth * 1.15
  if (width < minWidth) {
    width = minWidth
    height = width / aspect
  }
  width *= scale
  height *= scale

  layerContext.save()
  layerContext.translate(center.x + offsetX, center.y + offsetY)
  layerContext.rotate(placement.angle + Math.PI / 2 + (rotation * Math.PI) / 180)
  if (mirror) layerContext.scale(-1, 1)
  if (CAN_BLUR) layerContext.filter = 'blur(0.6px)' // ink soaking into skin
  layerContext.drawImage(pattern, -width / 2, -height / 2, width, height)
  layerContext.restore()

  // Keep only the part on the hand (soft-edged mask)
  layerContext.globalCompositeOperation = 'destination-in'
  layerContext.drawImage(mask, 0, 0)
  layerContext.globalCompositeOperation = 'source-over'

  // The pattern's background is transparent, so multiply only darkens where the ink is
  context.globalAlpha = opacity
  context.globalCompositeOperation = blend ? 'multiply' : 'source-over'
  context.drawImage(layer, 0, 0)
  context.globalAlpha = 1
  context.globalCompositeOperation = 'source-over'
}