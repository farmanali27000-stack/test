// Cuts the henna pattern out of a design picture.
// Idea: a pixel that is clearly DARKER than the pixels around it is henna ink. Everything else is skin,
// cloth or background and becomes transparent.

const WORK_SIZE = 800 // design pictures are shrunk to this size (longest side) before analysis

// The ink colours the visitor can choose. They are multiplied with the skin, so they look like a stain.
export const HENNA_COLORS = {
  fresh: { label: 'Fresh henna (orange-brown)', rgb: [185, 95, 45] },
  dark: { label: 'Dark brown', rgb: [100, 48, 28] },
  black: { label: 'Black', rgb: [35, 30, 30] },
}

// The average brightness around every pixel, using an "integral image" (a running-total table).
// It lets us average a whole square around each pixel in a fixed number of steps.
function neighbourhoodMeans(gray, width, height, radius) {
  const stride = width + 1
  const integral = new Float64Array(stride * (height + 1))

  for (let y = 0; y < height; y++) {
    let rowSum = 0
    for (let x = 0; x < width; x++) {
      rowSum += gray[y * width + x]
      integral[(y + 1) * stride + (x + 1)] = integral[y * stride + (x + 1)] + rowSum
    }
  }

  const means = new Float32Array(width * height)
  for (let y = 0; y < height; y++) {
    const top = Math.max(0, y - radius)
    const bottom = Math.min(height, y + radius + 1)
    for (let x = 0; x < width; x++) {
      const left = Math.max(0, x - radius)
      const right = Math.min(width, x + radius + 1)
      const sum =
        integral[bottom * stride + right] -
        integral[top * stride + right] -
        integral[bottom * stride + left] +
        integral[top * stride + left]
      means[y * width + x] = sum / ((right - left) * (bottom - top))
    }
  }
  return means
}

// Step 1 (slow part, done once per design picture): for every pixel, how much darker is it than its surroundings?
// Returns null if the browser will not let us read the picture's pixels.
export function analyseDesign(image) {
  // An <img> reports its real size in naturalWidth; a canvas only has width
  const sourceWidth = image.naturalWidth || image.width
  const sourceHeight = image.naturalHeight || image.height
  if (!sourceWidth || !sourceHeight) return null

  const ratio = Math.min(1, WORK_SIZE / Math.max(sourceWidth, sourceHeight))
  const width = Math.max(1, Math.round(sourceWidth * ratio))
  const height = Math.max(1, Math.round(sourceHeight * ratio))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })

  // Transparent areas become white, so a design with a see-through background works too
  context.fillStyle = '#fff'
  context.fillRect(0, 0, width, height)
  context.drawImage(image, 0, 0, width, height)

  let pixels
  try {
    pixels = context.getImageData(0, 0, width, height).data
  } catch {
    return null // the picture comes from a site that does not allow reading it
  }

  const gray = new Float32Array(width * height)
  for (let i = 0; i < gray.length; i++) {
    const o = i * 4
    gray[i] = 0.299 * pixels[o] + 0.587 * pixels[o + 1] + 0.114 * pixels[o + 2]
  }

  const radius = Math.max(6, Math.round(Math.max(width, height) / 15))
  const means = neighbourhoodMeans(gray, width, height, radius)

  const diff = new Float32Array(width * height)
  for (let i = 0; i < diff.length; i++) diff[i] = means[i] - gray[i] // positive = darker than around

  return { width, height, diff }
}

// Where the ink starts and ends along one direction, ignoring stray specks at the very edges
function inkSpan(sums, size) {
  let total = 0
  for (const value of sums) total += value
  if (total < 20) return null // hardly any ink at all

  const edge = total * 0.005
  let start = 0
  let running = 0
  while (start < size - 1 && running + sums[start] < edge) {
    running += sums[start]
    start++
  }

  let end = size - 1
  running = 0
  while (end > start && running + sums[end] < edge) {
    running += sums[end]
    end--
  }

  return { start, length: end - start + 1 }
}

// Step 2 (fast part, redone when a slider moves): turn the "darker than around" numbers into a coloured,
// see-through pattern, cropped to the area that holds the ink. Returns null if no pattern was found.
export function buildPattern(analysis, sensitivity, colorKey) {
  const { width, height, diff } = analysis
  const [red, green, blue] = HENNA_COLORS[colorKey].rgb

  // A higher sensitivity accepts fainter lines
  const threshold = 70 - 60 * sensitivity
  const ramp = 40 // how quickly a pixel goes from "not ink" to "full ink"

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  const imageData = context.createImageData(width, height)
  const data = imageData.data

  const columnInk = new Float32Array(width)
  const rowInk = new Float32Array(height)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      const strength = Math.min(1, Math.max(0, (diff[i] - threshold) / ramp))
      const o = i * 4
      data[o] = red
      data[o + 1] = green
      data[o + 2] = blue
      data[o + 3] = Math.round(strength * 255)
      columnInk[x] += strength
      rowInk[y] += strength
    }
  }
  context.putImageData(imageData, 0, 0)

  const columns = inkSpan(columnInk, width)
  const rows = inkSpan(rowInk, height)
  if (!columns || !rows) return null

  const cropped = document.createElement('canvas')
  cropped.width = columns.length
  cropped.height = rows.length
  cropped
    .getContext('2d')
    .drawImage(
      canvas,
      columns.start,
      rows.start,
      columns.length,
      rows.length,
      0,
      0,
      columns.length,
      rows.length
    )

  return cropped
}
