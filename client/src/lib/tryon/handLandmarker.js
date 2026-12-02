import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'

let landmarkerPromise = null

// Loads the AI model once and reuses it. Both the engine and the model are files on our own website.
export function loadHandLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = FilesetResolver.forVisionTasks('/mediapipe/wasm')
      .then((vision) =>
        HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: '/models/hand_landmarker.task' },
          runningMode: 'IMAGE', // we analyse one photo, not a video
          numHands: 1,
        })
      )
      .catch((error) => {
        landmarkerPromise = null // so the next attempt starts again from scratch
        throw error
      })
  }
  return landmarkerPromise
}
