import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../lib/api.js'
import { formatPrice } from '../lib/format.js'
import { loadHandLandmarker } from '../lib/tryon/handLandmarker.js'
import { analyseDesign, buildPattern, HENNA_COLORS } from '../lib/tryon/pattern.js'
import {
  buildHandMask,
  drawTryOn,
  handPlacement,
  loadDesignImage,
  loadPhotoCanvas,
} from '../lib/tryon/tryOn.js'

const DEFAULT_CONTROLS = {
  opacity: 0.9,
  scale: 1,
  rotation: 0,
  offsetX: 0,
  offsetY: 0,
  mirror: false,
  blend: true,
  sensitivity: 0.5,
  color: 'fresh',
  fit: 'hand', // 'hand' = wrist to fingertips, 'palm' = back of the hand only
}
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_PHOTO_SIZE = 15 * 1024 * 1024 // 15 MB

const formatMs = (ms) => (ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`)

const fieldClass =
  'min-h-11 w-full rounded border border-stone-300 bg-white px-3 py-2 focus:border-maroon focus:outline-none focus:ring-1 focus:ring-maroon'

const groupTitle = 'text-xs font-semibold uppercase tracking-wide text-stone-600'

function Slider({ id, label, display, value, min, max, step, onChange }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <label htmlFor={id} className="font-medium text-stone-700">
          {label}
        </label>
        <span className="tabular-nums text-stone-600">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="block h-11 w-full accent-maroon"
      />
    </div>
  )
}

// A styled button that opens the file chooser. The real input is hidden but still works with the keyboard.
function PhotoPicker({ label, onChange, variant = 'solid', className = 'inline-flex' }) {
  const look =
    variant === 'outline'
      ? 'border border-maroon bg-white px-4 py-2 text-maroon hover:bg-stone-100'
      : 'bg-maroon px-6 py-3 text-white hover:bg-red-950'
  return (
    <label
      className={`min-h-11 cursor-pointer items-center justify-center rounded-lg font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-maroon ${look} ${className}`}
    >
      {label}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onChange}
        className="sr-only"
      />
    </label>
  )
}

const nudgeClass =
  'flex h-11 w-11 items-center justify-center rounded border border-stone-300 bg-white text-lg hover:bg-stone-100'

const actionBase =
  'inline-flex min-h-11 flex-1 items-center justify-center rounded-lg px-4 py-2 text-sm font-medium sm:text-base lg:flex-none'

export default function TryOn() {
  const [searchParams, setSearchParams] = useSearchParams()
  const designParam = searchParams.get('design')

  const [designsResult, setDesignsResult] = useState(null) // { designs, error }
  const [model, setModel] = useState('loading') // loading, ready or error
  const [modelAttempt, setModelAttempt] = useState(0)
  const [photo, setPhoto] = useState(null) // { canvas, placement, mask, ms }
  const [status, setStatus] = useState('idle') // idle, working, found, none or error
  const [message, setMessage] = useState('')
  const [controls, setControls] = useState(DEFAULT_CONTROLS)
  const [designImage, setDesignImage] = useState(null) // { url, image, tainted }
  const [notice, setNotice] = useState('')

  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const runRef = useRef(0) // counts photo analyses, so an old one cannot overwrite a newer one
  const dragRef = useRef(null)

  const designs = designsResult?.designs ?? []
  const selected = designs.find((design) => design._id === designParam) ?? designs[0] ?? null
  const designUrl = selected?.imageUrl

  // Measure the real site header, so the pinned preview sits right below it at any width
  useEffect(() => {
    const root = rootRef.current
    const header = document.querySelector('header')
    if (!root || !header) return undefined

    const update = () => {
      root.style.setProperty('--header-h', `${Math.round(header.getBoundingClientRect().height)}px`)
    }
    update()

    const observer = new ResizeObserver(update)
    observer.observe(header)
    window.addEventListener('resize', update)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  // The designs the visitor can choose from
  useEffect(() => {
    let cancelled = false

    api('/designs')
      .then((data) => {
        if (!cancelled) setDesignsResult({ designs: data.designs, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setDesignsResult({ designs: [], error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Start loading the AI model as soon as the page opens, so it is ready when the photo arrives
  useEffect(() => {
    let cancelled = false

    loadHandLandmarker()
      .then(() => {
        if (!cancelled) setModel('ready')
      })
      .catch(() => {
        if (!cancelled) setModel('error')
      })

    return () => {
      cancelled = true
    }
  }, [modelAttempt])

  // The picture of the chosen design
  useEffect(() => {
    if (!designUrl) return undefined
    let cancelled = false

    loadDesignImage(designUrl)
      .then(({ image, tainted }) => {
        if (!cancelled) setDesignImage({ url: designUrl, image, tainted })
      })
      .catch(() => {
        if (!cancelled) setDesignImage({ url: designUrl, image: null, tainted: false })
      })

    return () => {
      cancelled = true
    }
  }, [designUrl])

  // Only a picture that belongs to the design currently chosen counts
  const designPicture = designImage && designImage.url === designUrl ? designImage : null

  // Step 1: analyse the design picture (once per design)
  const analysis = useMemo(
    () => (designPicture?.image ? analyseDesign(designPicture.image) : null),
    [designPicture]
  )

  // Step 2: cut out the pattern (again whenever "Pattern detail" or the colour changes)
  const pattern = useMemo(
    () => (analysis ? buildPattern(analysis, controls.sensitivity, controls.color) : null),
    [analysis, controls.sensitivity, controls.color]
  )

  let designProblem = ''
  if (designPicture) {
    if (!designPicture.image) designProblem = 'The picture of this design could not be loaded.'
    else if (!analysis)
      designProblem =
        "This design's picture cannot be processed (the site hosting it does not allow it)."
    else if (!pattern)
      designProblem =
        'No henna pattern was found in this picture. Try raising "Pattern detail", or choose a design drawn as dark lines.'
  }

  // Draw whenever the photo, the pattern or a control changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !photo) return
    drawTryOn(canvas, photo, pattern, controls)
  }, [photo, pattern, controls])

  function chooseDesign(id) {
    setSearchParams({ design: id }, { replace: true })
    setNotice('')
  }

  function setControl(name, value) {
    setControls((current) => ({ ...current, [name]: value }))
  }

  // Move the pattern by a small step (used by the arrow buttons)
  function nudge(dx, dy) {
    const step = photo.placement.palmWidth * 0.05
    setControls((current) => ({
      ...current,
      offsetX: current.offsetX + dx * step,
      offsetY: current.offsetY + dy * step,
    }))
  }

  // Dragging the pattern with the mouse or a finger
  function handlePointerDown(event) {
    if (!photo?.placement || !pattern) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX, y: event.clientY }
  }

  function handlePointerMove(event) {
    if (!dragRef.current) return
    const canvas = event.currentTarget
    const ratio = canvas.width / canvas.getBoundingClientRect().width // screen pixels -> photo pixels
    const dx = (event.clientX - dragRef.current.x) * ratio
    const dy = (event.clientY - dragRef.current.y) * ratio
    dragRef.current = { x: event.clientX, y: event.clientY }
    setControls((current) => ({
      ...current,
      offsetX: current.offsetX + dx,
      offsetY: current.offsetY + dy,
    }))
  }

  function handlePointerUp() {
    dragRef.current = null
  }

  async function handleFile(event) {
    const file = event.target.files[0]
    event.target.value = '' // lets the visitor choose the same file again later
    if (!file) return

    setNotice('')

    if (!ALLOWED_TYPES.includes(file.type)) {
      setStatus('error')
      setMessage('Please choose a JPG, PNG or WEBP photo')
      return
    }
    if (file.size > MAX_PHOTO_SIZE) {
      setStatus('error')
      setMessage('The photo must be 15 MB or smaller')
      return
    }

    const run = ++runRef.current
    setStatus('working')
    setMessage('')

    try {
      // Waiting for the model is not counted in the detection time
      const landmarker = await loadHandLandmarker()
      const started = performance.now()

      const canvas = await loadPhotoCanvas(file)
      const result = landmarker.detect(canvas)

      const landmarks = result.landmarks[0]
      const placement = landmarks ? handPlacement(landmarks, canvas.width, canvas.height) : null
      const mask = landmarks
        ? buildHandMask(landmarks, canvas.width, canvas.height, placement.palmWidth)
        : null
      const ms = Math.round(performance.now() - started)

      if (run !== runRef.current) return // a newer photo was chosen meanwhile

      setPhoto({ canvas, placement, mask, ms })
      // A new photo restarts the position, size and rotation, but keeps the chosen colour and detail
      setControls((current) => ({
        ...DEFAULT_CONTROLS,
        sensitivity: current.sensitivity,
        color: current.color,
        fit: current.fit,
      }))
      setStatus(landmarks ? 'found' : 'none')
    } catch {
      if (run !== runRef.current) return
      setStatus('error')
      setMessage(
        'Something went wrong while reading the photo. Please try a different one, or refresh the page.'
      )
    }
  }

  function download() {
    try {
      canvasRef.current.toBlob((blob) => {
        if (!blob) {
          setNotice('Could not create the picture. Please try again.')
          return
        }
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = 'naqshhub-try-on.png'
        link.click()
        URL.revokeObjectURL(url)
      }, 'image/png')
    } catch {
      setNotice('This picture cannot be saved.')
    }
  }

  const canDownload = Boolean(photo?.placement && pattern)
  // The preview is pinned only once a hand was found (that is when the controls exist)
  const pinned = Boolean(photo?.placement)

  const pinnedClass =
    'sticky top-[var(--header-h,81px)] z-10 -mx-4 bg-cream px-4 py-2 shadow-[0_6px_8px_-6px_rgba(63,6,13,0.25)] ' +
    'lg:top-[calc(var(--header-h,81px)_+_1rem)] lg:mx-0 lg:max-h-[calc(100dvh_-_var(--header-h,81px)_-_2rem)] ' +
    'lg:overflow-y-auto lg:bg-transparent lg:p-0 lg:shadow-none'

  const canvasSize = pinned
    ? 'max-h-[26dvh] md:max-h-[32dvh] lg:max-h-[calc(100dvh_-_var(--header-h,81px)_-_12rem)]'
    : 'max-h-[60dvh] lg:max-h-[calc(100dvh_-_var(--header-h,81px)_-_12rem)]'

  return (
    <div ref={rootRef}>
      <h1 className="text-2xl font-bold text-maroon">AI hand try-on</h1>
      <p className="mt-1 text-sm text-stone-600 sm:text-base">
        See a design on your own hand before you book. Your photo stays on your device: it is
        analysed in your browser and is never uploaded.
      </p>

      <p aria-live="polite" className="mt-2 text-sm">
        {model === 'loading' && (
          <span className="text-stone-600">
            Preparing the AI model (the first time takes a moment)...
          </span>
        )}
        {model === 'ready' && <span className="text-green-800">AI model ready.</span>}
        {model === 'error' && (
          <span role="alert" className="text-red-800">
            The AI model could not be loaded.{' '}
            <button
              type="button"
              onClick={() => {
                setModel('loading')
                setModelAttempt((attempt) => attempt + 1)
              }}
              className="min-h-11 px-1 underline"
            >
              Try again
            </button>
          </span>
        )}
      </p>

      <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
        {/* The photo and the result. On phones this wrapper disappears, so the pinned preview can stay in place while the controls scroll. */}
        <div className="contents lg:block lg:space-y-3">
          {!pinned && (
            <p className="mb-3 flex items-start gap-2 rounded-lg border border-maroon-text/15 bg-sand/60 px-3 py-2 text-sm text-maroon-text lg:mb-0">
              <svg
                className="mt-0.5 h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 8h.01" />
              </svg>
              <span>Upload a clear picture of your hand in natural lighting.</span>
            </p>
          )}

          <div className={pinned ? pinnedClass : 'mb-4 lg:mb-0'}>
            <div className="rounded-lg border border-stone-200 bg-white p-2 lg:p-3">
              {!photo ? (
                <div className="flex flex-col items-center gap-3 rounded border-2 border-dashed border-stone-300 p-6 text-center sm:p-8">
                  <p className="text-stone-700">
                    Choose a photo of the <strong>back of your hand</strong>, fingers pointing up.
                  </p>
                  <PhotoPicker label="Choose a photo" onChange={handleFile} />
                  <p className="text-xs text-stone-600">
                    JPG, PNG or WEBP, up to 15 MB. Use good light and a plain background. A hand
                    without henna gives the best result.
                  </p>
                </div>
              ) : (
                <>
                  <canvas
                    ref={canvasRef}
                    role="img"
                    aria-label={`Your hand photo with the ${selected?.title ?? 'chosen'} design placed on it`}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className={`mx-auto block h-auto max-w-full rounded ${canvasSize} ${
                      photo.placement && pattern
                        ? 'cursor-grab touch-none active:cursor-grabbing'
                        : ''
                    }`}
                  />
                  {photo.placement && pattern && (
                    <p className="mt-2 hidden text-center text-xs text-stone-600 lg:block">
                      Drag the design to move it, or use the arrow buttons.
                    </p>
                  )}
                </>
              )}

              <div
                aria-live="polite"
                className="space-y-2 text-xs sm:text-sm [&:not(:empty)]:mt-2"
              >
                {status === 'working' && <p className="text-stone-600">Finding your hand...</p>}

                {status === 'found' && photo && (
                  <p className="text-green-800">
                    Hand found in {formatMs(photo.ms)}. Adjust the controls to fine-tune the
                    design.
                  </p>
                )}

                {status === 'none' && (
                  <p className="rounded bg-amber-50 p-3 text-amber-900">
                    We could not find a hand in this photo. Try the back of your hand with the
                    fingers pointing up, in good light, on a plain background.
                  </p>
                )}

                {status === 'error' && (
                  <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
                    {message}
                  </p>
                )}

                {photo?.placement && designProblem && (
                  <p className="rounded bg-amber-50 p-3 text-amber-900">{designProblem}</p>
                )}
              </div>

              {/* Hand not found: no controls yet, so the picker sits right under the photo */}
              {photo && !photo.placement && (
                <div className="mt-3 text-center">
                  <PhotoPicker
                    label="Choose another photo"
                    onChange={handleFile}
                    variant="outline"
                  />
                </div>
              )}

              {photo?.placement && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={download}
                    disabled={!canDownload}
                    className={`${actionBase} border border-maroon text-maroon hover:bg-stone-100 disabled:opacity-50`}
                  >
                    Download picture
                  </button>
                  {selected && (
                    <Link
                      to={`/book/${selected._id}`}
                      className={`${actionBase} bg-maroon text-white hover:bg-red-950`}
                    >
                      Book this design
                    </Link>
                  )}
                  {/* Wide screens only: on phones this button is at the end of the controls */}
                  <PhotoPicker
                    label="Choose another photo"
                    onChange={handleFile}
                    variant="outline"
                    className="hidden lg:inline-flex"
                  />
                </div>
              )}

              {notice && (
                <p role="alert" className="mt-3 rounded bg-red-50 p-3 text-sm text-red-800">
                  {notice}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* The designs and the controls (on wide screens this column scrolls by itself) */}
        <div className="mt-2 space-y-6 overscroll-contain lg:sticky lg:top-[calc(var(--header-h,81px)_+_1rem)] lg:mt-0 lg:max-h-[calc(100dvh_-_var(--header-h,81px)_-_2rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
          <section aria-labelledby="designs-heading">
            <h2 id="designs-heading" className="mb-2 text-lg font-semibold">
              1. Choose a design
            </h2>

            {!designsResult && <p className="text-stone-600">Loading designs...</p>}

            {designsResult?.error && (
              <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
                {designsResult.error}
              </p>
            )}

            {designsResult && !designsResult.error && designs.length === 0 && (
              <p className="text-stone-600">There are no designs yet.</p>
            )}

            {designs.length > 0 && (
              <>
                <ul className="grid max-h-40 grid-cols-4 gap-2 overflow-y-auto p-1 sm:grid-cols-6 lg:max-h-44 lg:grid-cols-4">
                  {designs.map((design) => {
                    const isSelected = selected?._id === design._id
                    return (
                      <li key={design._id}>
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => chooseDesign(design._id)}
                          className={`block w-full overflow-hidden rounded border text-left ${
                            isSelected
                              ? 'border-maroon ring-2 ring-maroon'
                              : 'border-stone-200 hover:border-maroon'
                          }`}
                        >
                          <img
                            src={design.imageUrl}
                            alt=""
                            loading="lazy"
                            className="aspect-square w-full object-cover"
                          />
                          <span className="block truncate px-1 py-1 text-xs">{design.title}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
                {selected && (
                  <p className="mt-2 text-sm text-stone-600">
                    {selected.title} &middot; from {formatPrice(selected.basePrice)} &middot;{' '}
                    <Link to={`/designs/${selected._id}`} className="text-maroon underline">
                      details
                    </Link>
                  </p>
                )}
              </>
            )}
          </section>

          <section aria-labelledby="adjust-heading">
            <h2 id="adjust-heading" className="mb-2 text-lg font-semibold">
              2. Adjust
            </h2>

            {!photo?.placement ? (
              <p className="text-sm text-stone-600">
                The controls appear once your hand has been found in a photo.
              </p>
            ) : (
              <div className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
                <div className="space-y-4 p-4">
                  <h3 className={groupTitle}>Look</h3>

                  <div>
                    <label
                      htmlFor="henna-color"
                      className="mb-1 block text-sm font-medium text-stone-700"
                    >
                      Henna colour
                    </label>
                    <select
                      id="henna-color"
                      value={controls.color}
                      onChange={(e) => setControl('color', e.target.value)}
                      className={fieldClass}
                    >
                      {Object.entries(HENNA_COLORS).map(([key, option]) => (
                        <option key={key} value={key}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <fieldset>
                    <legend className="mb-1 text-sm font-medium text-stone-700">Coverage</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: 'hand', label: 'Full hand' },
                        { value: 'palm', label: 'Back of hand' },
                      ].map((option) => (
                        <label
                          key={option.value}
                          className="flex min-h-11 cursor-pointer items-center gap-2 rounded border border-stone-300 bg-white px-3 py-2 text-sm has-[:checked]:border-maroon has-[:checked]:bg-stone-100"
                        >
                          <input
                            type="radio"
                            name="coverage"
                            value={option.value}
                            checked={controls.fit === option.value}
                            onChange={() => setControl('fit', option.value)}
                            className="accent-maroon"
                          />
                          {option.label}
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div>
                    <Slider
                      id="detail"
                      label="Pattern detail"
                      display={`${Math.round(controls.sensitivity * 100)}%`}
                      value={controls.sensitivity}
                      min={0}
                      max={1}
                      step={0.05}
                      onChange={(value) => setControl('sensitivity', value)}
                    />
                    <p className="text-xs text-stone-600">
                      Raise it if the design looks faint. Lower it if it picks up skin or cloth.
                    </p>
                  </div>

                  <Slider
                    id="opacity"
                    label="Strength"
                    display={`${Math.round(controls.opacity * 100)}%`}
                    value={controls.opacity}
                    min={0.2}
                    max={1}
                    step={0.05}
                    onChange={(value) => setControl('opacity', value)}
                  />

                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={controls.blend}
                      onChange={(e) => setControl('blend', e.target.checked)}
                      className="h-4 w-4 accent-maroon"
                    />
                    Blend with skin (looks like a stain)
                  </label>
                </div>

                <div className="space-y-4 p-4">
                  <h3 className={groupTitle}>Placement</h3>

                  <Slider
                    id="size"
                    label="Size"
                    display={`${Math.round(controls.scale * 100)}%`}
                    value={controls.scale}
                    min={0.5}
                    max={1.8}
                    step={0.05}
                    onChange={(value) => setControl('scale', value)}
                  />
                  <Slider
                    id="rotation"
                    label="Rotation"
                    display={`${controls.rotation}°`}
                    value={controls.rotation}
                    min={-180}
                    max={180}
                    step={1}
                    onChange={(value) => setControl('rotation', value)}
                  />

                  <div className="flex items-start gap-4">
                    <div>
                      <p className="mb-1 text-sm font-medium text-stone-700">Move</p>
                      <div className="grid w-fit grid-cols-3 gap-1">
                        <span />
                        <button
                          type="button"
                          aria-label="Move up"
                          onClick={() => nudge(0, -1)}
                          className={nudgeClass}
                        >
                          &uarr;
                        </button>
                        <span />
                        <button
                          type="button"
                          aria-label="Move left"
                          onClick={() => nudge(-1, 0)}
                          className={nudgeClass}
                        >
                          &larr;
                        </button>
                        <span />
                        <button
                          type="button"
                          aria-label="Move right"
                          onClick={() => nudge(1, 0)}
                          className={nudgeClass}
                        >
                          &rarr;
                        </button>
                        <span />
                        <button
                          type="button"
                          aria-label="Move down"
                          onClick={() => nudge(0, 1)}
                          className={nudgeClass}
                        >
                          &darr;
                        </button>
                        <span />
                      </div>
                    </div>

                    <label className="flex min-h-11 flex-1 items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={controls.mirror}
                        onChange={(e) => setControl('mirror', e.target.checked)}
                        className="h-4 w-4 shrink-0 accent-maroon"
                      />
                      Mirror the design (for the other hand)
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 p-4">
                  <button
                    type="button"
                    onClick={() => setControls(DEFAULT_CONTROLS)}
                    className="min-h-11 text-sm text-maroon underline"
                  >
                    Reset adjustments
                  </button>
                  {/* Phones and tablets only: on wide screens this button is under the photo */}
                  <PhotoPicker
                    label="Choose another photo"
                    onChange={handleFile}
                    variant="outline"
                    className="inline-flex lg:hidden"
                  />
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}