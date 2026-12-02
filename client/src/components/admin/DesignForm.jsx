import { useEffect, useId, useState } from 'react'
import { capitalize } from '../../lib/format.js'
import FormField from '../ui/FormField.jsx'

// Must match what the server accepts (the Design model and the upload middleware)
const OCCASIONS = ['wedding', 'eid', 'engagement', 'party', 'casual']
// Quiz style values: must match server/utils/styleOptions.js
const PATTERN_TYPES = ['mandala', 'floral', 'peacock', 'arabic', 'geometric', 'minimal']
const DENSITIES = ['light', 'medium', 'heavy']
const PLACEMENTS = ['fingers', 'wrist', 'back-hand', 'full-hand', 'feet']
const MOODS = ['elegant', 'bold', 'playful', 'traditional', 'modern']
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 5 * 1024 * 1024 // 5 MB

const fieldClass =
  'w-full rounded border border-stone-300 bg-white px-3 py-2 focus:border-maroon focus:outline-none focus:ring-1 focus:ring-maroon'
const labelClass = 'mb-1 block text-sm font-medium text-stone-700'

// "back-hand" -> "Back hand"
const niceLabel = (value) => capitalize(value.replace('-', ' '))

// A row of checkboxes for a list field (occasions, pattern, placement, mood)
function CheckGroup({ legend, options, selected, onToggle }) {
  return (
    <fieldset>
      <legend className={labelClass}>{legend}</legend>
      <div className="flex flex-wrap gap-4">
        {options.map((option) => (
          <label key={option} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => onToggle(option)}
              className="accent-maroon"
            />
            {niceLabel(option)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

// One form for adding a design (design = null) and editing one.
// It hands a FormData to onSubmit, which throws if the server refuses.
export default function DesignForm({ design, categories, onSubmit, onClose }) {
  const idPrefix = useId()

  const [title, setTitle] = useState(design?.title ?? '')
  const [category, setCategory] = useState(design?.category?._id ?? '')
  const [basePrice, setBasePrice] = useState(design ? String(design.basePrice) : '')
  const [description, setDescription] = useState(design?.description ?? '')
  const [occasions, setOccasions] = useState(design?.occasions ?? [])
  const [patternType, setPatternType] = useState(design?.patternType ?? [])
  const [density, setDensity] = useState(design?.density ?? '')
  const [placement, setPlacement] = useState(design?.placement ?? [])
  const [mood, setMood] = useState(design?.mood ?? [])
  const [tags, setTags] = useState((design?.tags ?? []).join(', '))
  const [status, setStatus] = useState(design?.status ?? 'active')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Free the temporary preview address when it changes or when the form closes
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  function handleFile(event) {
    const chosen = event.target.files[0]
    setError('')

    if (!chosen) {
      setFile(null)
      setPreview('')
      return
    }
    if (!ALLOWED_TYPES.includes(chosen.type)) {
      setError('Please choose a JPG, PNG or WEBP picture')
      event.target.value = ''
      setFile(null)
      setPreview('')
      return
    }
    if (chosen.size > MAX_SIZE) {
      setError('The picture must be 5 MB or smaller')
      event.target.value = ''
      setFile(null)
      setPreview('')
      return
    }

    setFile(chosen)
    setPreview(URL.createObjectURL(chosen)) // a temporary address to show the chosen picture
  }

  // Add the value to a list if it is missing, remove it if it is there
  const toggleIn = (setter) => (value) =>
    setter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    )

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const price = Number(basePrice)
    if (!title.trim()) return setError('Please enter a title')
    if (!category) return setError('Please choose a category')
    if (basePrice.trim() === '' || Number.isNaN(price) || price < 0) {
      return setError('Please enter a price of 0 or more')
    }
    if (!design && !file) return setError('Please choose a picture')

    // FormData sends the text fields and the picture together
    const formData = new FormData()
    formData.append('title', title.trim())
    formData.append('category', category)
    formData.append('basePrice', String(price))
    formData.append('description', description.trim())
    formData.append('occasions', occasions.join(',')) // the server turns "wedding,eid" into a list
    formData.append('patternType', patternType.join(','))
    formData.append('density', density) // empty text means "not set"
    formData.append('placement', placement.join(','))
    formData.append('mood', mood.join(','))
    formData.append('tags', tags)
    formData.append('status', status)
    if (file) formData.append('image', file) // the field name Multer expects

    setSubmitting(true)
    try {
      await onSubmit(formData)
      // On success the page closes this form
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
    return undefined
  }

  const shownPicture = preview || design?.imageUrl

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border border-maroon/40 bg-white p-4"
    >
      <h3 className="text-lg font-semibold">{design ? 'Edit design' : 'Add a design'}</h3>

      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          id={`${idPrefix}-title`}
          label="Title"
          type="text"
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div>
          <label htmlFor={`${idPrefix}-category`} className={labelClass}>
            Category
          </label>
          <select
            id={`${idPrefix}-category`}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={fieldClass}
          >
            <option value="">Choose a category</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <FormField
          id={`${idPrefix}-price`}
          label="Base price (BHD, for natural henna)"
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          value={basePrice}
          onChange={(e) => setBasePrice(e.target.value)}
        />

        <div>
          <label htmlFor={`${idPrefix}-status`} className={labelClass}>
            Visibility
          </label>
          <select
            id={`${idPrefix}-status`}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={fieldClass}
          >
            <option value="active">Active (shown to everyone)</option>
            <option value="draft">Draft (hidden)</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-description`} className={labelClass}>
          Description
        </label>
        <textarea
          id={`${idPrefix}-description`}
          rows={3}
          maxLength={1000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={fieldClass}
        />
      </div>

      <CheckGroup
        legend="Good for"
        options={OCCASIONS}
        selected={occasions}
        onToggle={toggleIn(setOccasions)}
      />

      <div className="space-y-4 rounded border border-stone-200 p-3">
        <p className="text-sm font-medium text-stone-700">
          Quiz style (used to recommend this design in the quiz)
        </p>

        <CheckGroup
          legend="Pattern"
          options={PATTERN_TYPES}
          selected={patternType}
          onToggle={toggleIn(setPatternType)}
        />

        <div>
          <label htmlFor={`${idPrefix}-density`} className={labelClass}>
            Detail level
          </label>
          <select
            id={`${idPrefix}-density`}
            value={density}
            onChange={(e) => setDensity(e.target.value)}
            className={fieldClass}
          >
            <option value="">Not set</option>
            {DENSITIES.map((option) => (
              <option key={option} value={option}>
                {niceLabel(option)}
              </option>
            ))}
          </select>
        </div>

        <CheckGroup
          legend="Placement"
          options={PLACEMENTS}
          selected={placement}
          onToggle={toggleIn(setPlacement)}
        />

        <CheckGroup legend="Mood" options={MOODS} selected={mood} onToggle={toggleIn(setMood)} />
      </div>

      <FormField
        id={`${idPrefix}-tags`}
        label="Tags (separate with commas)"
        type="text"
        value={tags}
        onChange={(e) => setTags(e.target.value)}
      />

      <div>
        <label htmlFor={`${idPrefix}-image`} className={labelClass}>
          Picture {design ? '(leave empty to keep the current one)' : ''}
        </label>
        <input
          id={`${idPrefix}-image`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFile}
          className="block w-full text-sm"
        />
        <p className="mt-1 text-xs text-stone-600">JPG, PNG or WEBP, up to 5 MB.</p>
        {shownPicture && (
          <img
            src={shownPicture}
            alt="Preview of the design"
            className="mt-3 h-40 rounded border border-stone-200 object-cover"
          />
        )}
      </div>

      {error && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-maroon px-5 py-2 font-medium text-white hover:bg-red-950 disabled:opacity-60"
        >
          {submitting ? 'Saving...' : design ? 'Save changes' : 'Add design'}
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          className="rounded border border-stone-300 px-5 py-2 hover:bg-stone-100"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}