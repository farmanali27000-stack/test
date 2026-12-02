// Copies MediaPipe's WebAssembly files and downloads its hand model into client/public,
// so the try-on runs from our own website and uses no third-party server at run time.
import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const wasmSource = resolve(root, 'node_modules/@mediapipe/tasks-vision/wasm')
const wasmTarget = resolve(root, 'public/mediapipe/wasm')
const modelTarget = resolve(root, 'public/models/hand_landmarker.task')

const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

if (!existsSync(wasmSource)) {
  console.error('MediaPipe is not installed. Run: npm install @mediapipe/tasks-vision')
  process.exit(1)
}

// 1. The WebAssembly engine (copied every time, so it always matches the installed version)
mkdirSync(wasmTarget, { recursive: true })
cpSync(wasmSource, wasmTarget, { recursive: true })
console.log('MediaPipe engine files are in public/mediapipe/wasm')

// 2. The hand model (downloaded once)
if (existsSync(modelTarget) && statSync(modelTarget).size > 1_000_000) {
  console.log('Hand model is already in public/models')
} else {
  console.log('Downloading the hand model...')
  try {
    const response = await fetch(MODEL_URL)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = Buffer.from(await response.arrayBuffer())
    mkdirSync(dirname(modelTarget), { recursive: true })
    writeFileSync(modelTarget, data)
    console.log(`Downloaded the hand model (${(data.length / 1024 / 1024).toFixed(1)} MB)`)
  } catch (error) {
    console.error(`Could not download the hand model: ${error.message}`)
    console.error(
      'Download hand_landmarker.task from the MediaPipe Hand Landmarker page (Models section)'
    )
    console.error('and save it as client/public/models/hand_landmarker.task')
    process.exit(1)
  }
}
