import { useState } from 'react'
import { api } from '../lib/api.js'
import DesignCard from '../components/designs/DesignCard.jsx'
import { QUIZ_TEXT } from '../lib/quizText.js'

const primaryBtn =
  'rounded bg-maroon-deep px-5 py-2 text-cream transition-colors hover:bg-maroon disabled:cursor-not-allowed disabled:opacity-50'
const outlineBtn =
  'rounded border border-maroon-deep px-5 py-2 text-maroon-deep transition-colors hover:bg-maroon-deep/5 disabled:cursor-not-allowed disabled:opacity-50'

export default function Quiz() {
  const [lang, setLang] = useState('en') // 'en' or 'ar'
  const [status, setStatus] = useState('intro') // intro, loading, asking, error, finding, resultsError, expired, done
  const [questions, setQuestions] = useState([])
  const [step, setStep] = useState(0) // index of the question on screen
  const [answers, setAnswers] = useState({}) // like { occasion: 'wedding' }
  const [results, setResults] = useState([]) // the matching designs from the server

  const t = QUIZ_TEXT[lang]
  const otherLang = lang === 'en' ? 'ar' : 'en'
  const question = questions[step]
  const isLast = step === questions.length - 1

  async function start() {
    setStatus('loading')
    try {
      const data = await api('/quiz/questions')
      if (!data.questions?.length) throw new Error('No questions')
      setQuestions(data.questions)
      setStep(0)
      setAnswers({})
      setStatus('asking')
    } catch (err) {
      setStatus(err.status === 401 ? 'expired' : 'error')
    }
  }

  function choose(value) {
    setAnswers({ ...answers, [question.id]: value })
  }

  async function findDesigns() {
    setStatus('finding')
    try {
      const data = await api('/quiz/recommend', { method: 'POST', body: { answers } })
      setResults(data.results ?? [])
      setStatus('done')
    } catch (err) {
      setStatus(err.status === 401 ? 'expired' : 'resultsError')
    }
  }

  function next() {
    if (isLast) findDesigns()
    else setStep(step + 1)
  }

  function restart() {
    setStep(0)
    setAnswers({})
    setResults([])
    setStatus('intro')
  }

  return (
    // dir flips the whole page to right-to-left in Arabic
    <section dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang} className="mx-auto max-w-2xl py-8">
      <div className="flex justify-end">
        <button
          type="button"
          lang={otherLang}
          onClick={() => setLang(otherLang)}
          className="rounded border border-maroon-deep px-3 py-1 text-sm text-maroon-deep hover:bg-maroon-deep/5"
        >
          {QUIZ_TEXT[otherLang].languageName}
        </button>
      </div>

      <h1 className="mt-4 font-display text-3xl font-semibold text-maroon-text">{t.title}</h1>

      {status === 'intro' && (
        <div className="mt-2">
          <p className="text-stone-600">{t.intro}</p>
          <button type="button" onClick={start} className={`mt-6 ${primaryBtn}`}>
            {t.start}
          </button>
        </div>
      )}

      {(status === 'loading' || status === 'finding') && (
        <p className="mt-6 text-stone-600">{t.loading}</p>
      )}

      {status === 'error' && (
        <div className="mt-6">
          <p role="alert" className="text-red-700">
            {t.error}
          </p>
          <button type="button" onClick={start} className={`mt-4 ${primaryBtn}`}>
            {t.retry}
          </button>
        </div>
      )}

      {status === 'asking' && question && (
        <div className="mt-6">
          <p className="text-sm text-stone-600">{t.questionOf(step + 1, questions.length)}</p>
          <div
            role="progressbar"
            aria-label={t.questionOf(step + 1, questions.length)}
            aria-valuemin={1}
            aria-valuemax={questions.length}
            aria-valuenow={step + 1}
            className="mt-2 h-2 overflow-hidden rounded bg-stone-200"
          >
            <div
              className="h-full bg-maroon-deep transition-all"
              style={{ width: `${((step + 1) / questions.length) * 100}%` }}
            />
          </div>

          <fieldset className="mt-6">
            <legend className="font-display text-2xl font-semibold text-maroon-text">
              {question.text[lang]}
            </legend>
            <div className="mt-4 grid gap-3">
              {question.options.map((option) => {
                const selected = answers[question.id] === option.value
                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 ${
                      selected
                        ? 'border-maroon-deep bg-maroon-deep/10'
                        : 'border-stone-300 bg-white hover:border-maroon-deep'
                    }`}
                  >
                    <input
                      type="radio"
                      name={question.id}
                      value={option.value}
                      checked={selected}
                      onChange={() => choose(option.value)}
                      className="accent-maroon-deep"
                    />
                    <span>{option.label[lang]}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="mt-6 flex justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              disabled={step === 0}
              className={outlineBtn}
            >
              {t.back}
            </button>
            <button
              type="button"
              onClick={next}
              disabled={!answers[question.id]}
              className={primaryBtn}
            >
              {isLast ? t.seeResults : t.next}
            </button>
          </div>
        </div>
      )}

      {status === 'expired' && (
        <div className="mt-6">
          <p role="alert" className="text-red-700">
            {t.sessionExpired}
          </p>
          <button
            type="button"
            onClick={() => window.location.assign('/login')}
            className={`mt-4 ${primaryBtn}`}
          >
            {t.logInAgain}
          </button>
        </div>
      )}

      {status === 'resultsError' && (
        <div className="mt-6">
          <p role="alert" className="text-red-700">
            {t.error}
          </p>
          <button type="button" onClick={findDesigns} className={`mt-4 ${primaryBtn}`}>
            {t.retry}
          </button>
        </div>
      )}

      {status === 'done' && (
        <div className="mt-6">
          <h2 className="font-display text-2xl font-semibold text-maroon-text">
            {t.resultsTitle}
          </h2>

          {results.length === 0 ? (
            <p className="mt-3 text-stone-600">{t.noResults}</p>
          ) : (
            <ul className="mt-4 grid gap-6 sm:grid-cols-2">
              {results.map(({ design }) => (
                <DesignCard key={design._id} design={design} lang={lang} />
              ))}
            </ul>
          )}

          <button type="button" onClick={restart} className={`mt-6 ${outlineBtn}`}>
            {t.restart}
          </button>
        </div>
      )}
    </section>
  )
}