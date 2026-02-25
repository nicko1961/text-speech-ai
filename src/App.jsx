import { useEffect, useMemo, useRef, useState } from 'react'
import { CLINICAL_CATEGORIES, EMERGENCY_PHRASES, SUPPORTED_LANGUAGES } from './data/phrases'
import { speakText } from './utils/speech'

const CUSTOM_STORAGE_KEY = 'aac-custom-phrases'
const CUSTOM_SAVED_AT_KEY = 'aac-custom-phrases-saved-at'
const STORAGE_HEALTH_KEY = 'aac-storage-health-check'
const LARGE_MODE_KEY = 'aac-large-mode'
const HOME_SCREEN_PREF_KEY = 'aac-skip-home'
const PHRASE_EXPORT_VERSION = 1
const MAX_SPEECH_LOG_ITEMS = 25
const DEFAULT_VISIBLE_SPEECH_LOG_ITEMS = 5
const EN_BADGE_BASE = 'rounded border px-1 py-0.5 text-[10px] font-bold leading-none'
const EN_BADGE_DARK = `${EN_BADGE_BASE} border-slate-400/45 bg-slate-700 text-slate-100`
const EN_BADGE_ROSE = `${EN_BADGE_BASE} border-rose-100/40 bg-rose-950/45 text-rose-50`

const readSavedPhrases = () => {
  try {
    const stored = window.localStorage.getItem(CUSTOM_STORAGE_KEY)
    if (!stored) {
      return []
    }

    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const createPhraseId = () => {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

const readSavedAt = () => {
  try {
    return window.localStorage.getItem(CUSTOM_SAVED_AT_KEY) ?? ''
  } catch {
    return ''
  }
}

const canWriteLocalStorage = () => {
  try {
    window.localStorage.setItem(STORAGE_HEALTH_KEY, 'ok')
    window.localStorage.removeItem(STORAGE_HEALTH_KEY)
    return true
  } catch {
    return false
  }
}

const readLargeMode = () => {
  try {
    return window.localStorage.getItem(LARGE_MODE_KEY) === '1'
  } catch {
    return false
  }
}

const readSkipHome = () => {
  try {
    return window.localStorage.getItem(HOME_SCREEN_PREF_KEY) === '1'
  } catch {
    return false
  }
}

const LABELS = {
  'en-US': {
    title: 'AAC Medical Communication Device',
    subtitle: 'Tap full-sentence phrases for clear speech output',
    emergency: 'Emergency',
    language: 'Speech Language',
    customTitle: 'Custom Phrases',
    customPlaceholder: 'Type a complete sentence and save it',
    customSave: 'Save phrase',
    saved: 'Saved phrases',
    noSaved: 'No saved phrases yet.',
    delete: 'Delete',
    speak: 'Speak',
    noSpeech: 'Speech synthesis is unavailable in this browser.',
    fallback: 'Preset translation unavailable for this language; using English text.',
    savedCount: 'Saved count',
    lastSaved: 'Last saved',
    neverSaved: 'Not saved yet',
    storageStatus: 'Storage',
    storageOk: 'Writable',
    storageFail: 'Unavailable',
    englishHelperLabel: 'English meaning (optional)',
    englishHelperPlaceholder: 'Add an English note for caregivers',
    phraseToSpeak: 'Phrase to speak',
    phraseToSpeakHint: 'Enter this phrase in the selected language for accurate speech output.',
    phraseLanguage: 'Language',
    stop: 'Stop',
    repeatLast: 'Repeat last',
    speakingNow: 'Speaking now',
    ready: 'Ready',
    largeMode: 'Large mode',
    exportPhrases: 'Export phrases',
    importPhrases: 'Import phrases',
    clearAll: 'Clear all',
    deleteConfirm: 'Delete this saved phrase?',
    clearAllConfirm: 'Delete all saved phrases?',
    importError: 'Could not import phrases from this file.',
    importedCount: 'Imported phrases',
    testMode: 'Test mode',
    exportLog: 'Export log',
    clearLog: 'Clear log',
    noLog: 'No speech activity yet.',
    spokenAt: 'Spoken at',
    spokenText: 'Text',
    spokenEnglish: 'English',
    showMore: 'Show more',
    showLess: 'Show less',
    homeTitle: 'Medical Communication Assistant',
    homeSubtitle: 'Open the AAC device interface for bedside communication.',
    homeStart: 'Start Communication Device',
    homeEmergencyStart: 'Start in Emergency Mode',
    homeSkip: 'Skip home next time',
    backHome: 'Home',
    homeIcon: 'Home Screen',
  },
  'hi-IN': {
    title: 'एएसी मेडिकल कम्युनिकेशन डिवाइस',
    subtitle: 'स्पष्ट आवाज आउटपुट के लिए पूरे वाक्य चुनें',
    emergency: 'आपातकाल',
    language: 'भाषा चुनें',
    customTitle: 'कस्टम वाक्य',
    customPlaceholder: 'पूरा वाक्य लिखें और सेव करें',
    customSave: 'वाक्य सेव करें',
    saved: 'सेव किए गए वाक्य',
    noSaved: 'अभी कोई सेव किया हुआ वाक्य नहीं है।',
    delete: 'हटाएं',
    speak: 'बोलें',
    noSpeech: 'इस ब्राउज़र में स्पीच सिंथेसिस उपलब्ध नहीं है।',
    fallback: 'इस भाषा के लिए प्रीसेट अनुवाद उपलब्ध नहीं है; अंग्रेजी टेक्स्ट उपयोग किया जा रहा है।',
    savedCount: 'सेव संख्या',
    lastSaved: 'आखिरी सेव',
    neverSaved: 'अभी सेव नहीं हुआ',
    storageStatus: 'स्टोरेज',
    storageOk: 'उपलब्ध',
    storageFail: 'उपलब्ध नहीं',
    englishHelperLabel: 'अंग्रेजी अर्थ (वैकल्पिक)',
    englishHelperPlaceholder: 'देखभाल करने वालों के लिए अंग्रेजी नोट जोड़ें',
    phraseToSpeak: 'बोलने वाला वाक्य',
    phraseToSpeakHint: 'सही आवाज़ आउटपुट के लिए यह वाक्य चुनी हुई भाषा में लिखें।',
    phraseLanguage: 'भाषा',
    stop: 'रोकें',
    repeatLast: 'पिछला दोहराएं',
    speakingNow: 'अभी बोल रहा है',
    ready: 'तैयार',
    largeMode: 'लार्ज मोड',
    exportPhrases: 'वाक्य एक्सपोर्ट करें',
    importPhrases: 'वाक्य इंपोर्ट करें',
    clearAll: 'सभी हटाएं',
    deleteConfirm: 'क्या इस सेव किए गए वाक्य को हटाना है?',
    clearAllConfirm: 'क्या सभी सेव किए गए वाक्य हटाने हैं?',
    importError: 'इस फाइल से वाक्य इंपोर्ट नहीं हो सके।',
    importedCount: 'इंपोर्ट किए गए वाक्य',
    testMode: 'टेस्ट मोड',
    exportLog: 'लॉग एक्सपोर्ट करें',
    clearLog: 'लॉग साफ करें',
    noLog: 'अभी कोई स्पीच गतिविधि नहीं हुई है।',
    spokenAt: 'बोलने का समय',
    spokenText: 'टेक्स्ट',
    spokenEnglish: 'अंग्रेजी',
    showMore: 'और दिखाएं',
    showLess: 'कम दिखाएं',
    homeTitle: 'मेडिकल कम्युनिकेशन असिस्टेंट',
    homeSubtitle: 'बेडसाइड कम्युनिकेशन के लिए एएसी डिवाइस इंटरफेस खोलें।',
    homeStart: 'कम्युनिकेशन डिवाइस शुरू करें',
    homeEmergencyStart: 'इमरजेंसी मोड में शुरू करें',
    homeSkip: 'अगली बार होम स्क्रीन छोड़ें',
    backHome: 'होम',
    homeIcon: 'होम स्क्रीन',
  },
}

const ensureSentence = (value) => {
  const trimmed = value.trim()
  if (!trimmed) {
    return ''
  }

  if (/[.!?।]$/.test(trimmed)) {
    return trimmed
  }

  return `${trimmed}.`
}

const getDisplayText = (phrase, shortCode) => {
  return phrase[shortCode] ?? phrase.en
}

function App() {
  const importInputRef = useRef(null)
  const [selectedLanguage, setSelectedLanguage] = useState(SUPPORTED_LANGUAGES[0].code)
  const [customInput, setCustomInput] = useState('')
  const [customEnglishHint, setCustomEnglishHint] = useState('')
  const [customPhrases, setCustomPhrases] = useState(() => readSavedPhrases())
  const [lastSavedAt, setLastSavedAt] = useState(() => readSavedAt())
  const [isStorageWritable, setIsStorageWritable] = useState(() => canWriteLocalStorage())
  const [isLargeMode, setIsLargeMode] = useState(() => readLargeMode())
  const [skipHome, setSkipHome] = useState(() => readSkipHome())
  const [currentView, setCurrentView] = useState(() => (readSkipHome() ? 'app' : 'home'))
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [lastSpoken, setLastSpoken] = useState(null)
  const [isTestMode, setIsTestMode] = useState(false)
  const [speechLog, setSpeechLog] = useState([])
  const [showAllSpeechLog, setShowAllSpeechLog] = useState(false)
  const [voices, setVoices] = useState([])

  const isSpeechSupported = useMemo(() => 'speechSynthesis' in window, [])
  const selectedLanguageMeta = SUPPORTED_LANGUAGES.find((item) => item.code === selectedLanguage)
  const selectedShortCode = selectedLanguageMeta?.shortCode ?? 'en'
  const showEnglishHelper = selectedShortCode !== 'en'
  const selectedLanguageLabel = selectedLanguageMeta?.label ?? 'English'
  const labels = LABELS[selectedLanguage] ?? LABELS['en-US']
  const buildTag = `${import.meta.env.VITE_APP_VERSION} (${new Date(
    import.meta.env.VITE_APP_BUILD_TIME,
  ).toLocaleDateString()})`
  const phraseInputPlaceholder =
    selectedShortCode === 'en'
      ? labels.customPlaceholder
      : `${labels.phraseToSpeak} (${selectedLanguageLabel})`

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(customPhrases))
      if (lastSavedAt) {
        window.localStorage.setItem(CUSTOM_SAVED_AT_KEY, lastSavedAt)
      }
      window.localStorage.setItem(LARGE_MODE_KEY, isLargeMode ? '1' : '0')
      window.localStorage.setItem(HOME_SCREEN_PREF_KEY, skipHome ? '1' : '0')
      setIsStorageWritable(true)
    } catch {
      // Keep app usable even when storage is unavailable.
      setIsStorageWritable(false)
    }
  }, [customPhrases, isLargeMode, lastSavedAt, skipHome])

  const markSavedNow = () => {
    setLastSavedAt(new Date().toISOString())
  }

  useEffect(() => {
    if (!isSpeechSupported) {
      return undefined
    }

    const updateVoices = () => {
      setVoices(window.speechSynthesis.getVoices())
    }

    updateVoices()
    window.speechSynthesis.addEventListener('voiceschanged', updateVoices)

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', updateVoices)
    }
  }, [isSpeechSupported])

  const handleSpeak = (text, langCode = selectedLanguage, englishHint = '') => {
    if (!isSpeechSupported) {
      return
    }

    const didSpeak = speakText({
      text,
      langCode,
      voices,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    })

    if (didSpeak) {
      setLastSpoken({ text, langCode, englishHint })
      setSpeechLog((current) => {
        const languageLabel = SUPPORTED_LANGUAGES.find((item) => item.code === langCode)?.label ?? langCode
        const next = [
          {
            id: createPhraseId(),
            text,
            langCode,
            languageLabel,
            englishHint,
            spokenAt: new Date().toISOString(),
          },
          ...current,
        ]

        return next.slice(0, MAX_SPEECH_LOG_ITEMS)
      })
    }
  }

  const stopSpeaking = () => {
    if (!isSpeechSupported) {
      return
    }

    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }

  const repeatLastPhrase = () => {
    if (!lastSpoken) {
      return
    }

    handleSpeak(lastSpoken.text, lastSpoken.langCode, lastSpoken.englishHint)
  }

  const addCustomPhrase = (event) => {
    event.preventDefault()
    const sentence = ensureSentence(customInput)

    if (!sentence) {
      return
    }

    setCustomPhrases((current) => {
      const next = [
        {
          id: createPhraseId(),
          text: sentence,
          langCode: selectedLanguage,
          englishHint: customEnglishHint.trim(),
        },
        ...current,
      ]

      return next.slice(0, 30)
    })
    markSavedNow()
    setCustomInput('')
    setCustomEnglishHint('')
  }

  const removeCustomPhrase = (id) => {
    if (!window.confirm(labels.deleteConfirm)) {
      return
    }

    setCustomPhrases((current) => current.filter((item) => item.id !== id))
    markSavedNow()
  }

  const clearAllPhrases = () => {
    if (!customPhrases.length) {
      return
    }

    if (!window.confirm(labels.clearAllConfirm)) {
      return
    }

    setCustomPhrases([])
    markSavedNow()
  }

  const exportPhrases = () => {
    const payload = {
      type: 'aac-custom-phrases',
      version: PHRASE_EXPORT_VERSION,
      exportedAt: new Date().toISOString(),
      phrases: customPhrases,
    }

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `aac-phrases-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const triggerImportPhrases = () => {
    importInputRef.current?.click()
  }

  const importPhrases = async (event) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    try {
      const raw = await file.text()
      const parsed = JSON.parse(raw)
      const source = Array.isArray(parsed) ? parsed : parsed.phrases

      if (!Array.isArray(source)) {
        throw new Error('Invalid format')
      }

      const normalized = source
        .filter((item) => item && typeof item.text === 'string' && typeof item.langCode === 'string')
        .map((item) => ({
          id: createPhraseId(),
          text: ensureSentence(item.text),
          langCode: item.langCode,
          englishHint: typeof item.englishHint === 'string' ? item.englishHint : '',
        }))
        .filter((item) => item.text)

      setCustomPhrases((current) => [...normalized, ...current].slice(0, 30))
      markSavedNow()
      window.alert(`${labels.importedCount}: ${normalized.length}`)
    } catch {
      window.alert(labels.importError)
    } finally {
      event.target.value = ''
    }
  }

  const clearSpeechLog = () => {
    setSpeechLog([])
    setShowAllSpeechLog(false)
  }

  const exportSpeechLog = () => {
    if (!speechLog.length) {
      window.alert(labels.noLog)
      return
    }

    const escapeCsv = (value) => `"${String(value).replaceAll('"', '""')}"`
    const rows = [
      ['timestamp', 'languageLabel', 'languageCode', 'text', 'englishHint'],
      ...speechLog.map((item) => [item.spokenAt, item.languageLabel, item.langCode, item.text, item.englishHint ?? '']),
    ]
    const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `aac-test-log-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const savedTimeLabel = lastSavedAt
    ? new Date(lastSavedAt).toLocaleString(undefined, {
        hour12: true,
      })
    : labels.neverSaved

  const emergencyTexts = EMERGENCY_PHRASES[selectedShortCode] ?? EMERGENCY_PHRASES.en
  const visibleSpeechLog = showAllSpeechLog
    ? speechLog
    : speechLog.slice(0, DEFAULT_VISIBLE_SPEECH_LOG_ITEMS)
  const hasMoreSpeechLog = speechLog.length > DEFAULT_VISIBLE_SPEECH_LOG_ITEMS

  const openApp = () => {
    setCurrentView('app')
  }

  const openEmergencyMode = () => {
    const emergencyText = (EMERGENCY_PHRASES[selectedShortCode] ?? EMERGENCY_PHRASES.en)[0]
    const emergencyEnglish = EMERGENCY_PHRASES.en[0] ?? emergencyText
    setCurrentView('app')
    setTimeout(() => {
      handleSpeak(emergencyText, selectedLanguage, emergencyEnglish)
    }, 0)
  }

  if (currentView === 'home') {
    return (
      <div className="min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top_left,_#1f2d37,_#0d1117_55%)] text-slate-100">
        <main className="mobile-shell w-full px-3 py-8 sm:px-4 sm:py-12">
          <section className="animate-[rise_500ms_ease-out] rounded-xl border border-cyan-200/20 bg-slate-900/70 p-5 shadow-[0_10px_30px_rgba(8,145,178,0.15)] sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">AAC Device</p>
            <h1 className="mt-2 break-words text-2xl font-bold leading-tight tracking-tight text-cyan-100 sm:text-3xl">
              {labels.homeTitle}
            </h1>
            <p className="mt-3 text-sm text-cyan-50/90 sm:text-base">{labels.homeSubtitle}</p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={openApp}
                className="min-h-12 rounded-lg border border-emerald-300/60 bg-emerald-700 px-4 py-2 text-sm font-bold text-emerald-50 transition hover:bg-emerald-600"
              >
                {labels.homeStart}
              </button>
              <button
                type="button"
                onClick={openEmergencyMode}
                className="min-h-12 rounded-lg border border-rose-300/60 bg-rose-700 px-4 py-2 text-sm font-bold text-rose-50 transition hover:bg-rose-600"
              >
                {labels.homeEmergencyStart}
              </button>
            </div>

            <label className="mt-5 flex items-center gap-2 text-sm font-semibold text-slate-200">
              <input
                type="checkbox"
                checked={skipHome}
                onChange={(event) => setSkipHome(event.target.checked)}
                className="h-4 w-4 rounded border-slate-500 bg-slate-800"
              />
              {labels.homeSkip}
            </label>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div
      className={`min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top_left,_#1f2d37,_#0d1117_55%)] text-slate-100 ${
        isLargeMode ? 'large-mode' : ''
      }`}
    >
      <header className="sticky top-0 z-20 border-b-4 border-rose-200 bg-rose-700/95 px-3 py-3 shadow-[0_8px_30px_rgba(244,63,94,0.35)] backdrop-blur sm:px-4 sm:py-4">
        <div className="mobile-shell flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-100">{labels.emergency}</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap">
              {emergencyTexts.map((text, index) => {
                const englishText = EMERGENCY_PHRASES.en[index] ?? text
                return (
                <button
                  key={text}
                  type="button"
                  onClick={() => handleSpeak(text, selectedLanguage, englishText)}
                  className="min-h-12 break-words rounded-md border border-rose-100/40 bg-rose-900 px-4 py-2.5 text-left text-sm font-semibold leading-snug text-rose-50 transition hover:-translate-y-0.5 hover:bg-rose-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-100"
                >
                  <span className="block">{text}</span>
                  {showEnglishHelper && (
                    <span className="mt-1 flex items-start gap-1.5 text-xs font-medium text-rose-100/85">
                      <span className={EN_BADGE_ROSE}>EN</span>
                      <span>{englishText}</span>
                    </span>
                  )}
                </button>
                )
              })}
            </div>
          </div>
          <div className="flex w-full items-end gap-2 md:w-auto md:flex-col md:items-end">
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="min-h-12 rounded-md border border-rose-200/50 bg-rose-900 px-3 py-2 text-sm font-bold text-rose-50 transition hover:bg-rose-800"
              aria-label={labels.homeIcon}
              title={labels.backHome}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M3 10.5 12 3l9 7.5" />
                <path d="M5.5 9.5V21h13V9.5" />
                <path d="M10 21v-6h4v6" />
              </svg>
            </button>
            <label className="flex w-full flex-col gap-1 text-sm font-semibold text-rose-50 md:w-auto md:items-end">
              <span>{labels.language}</span>
              <select
                value={selectedLanguage}
                onChange={(event) => setSelectedLanguage(event.target.value)}
                className="min-h-12 w-full rounded-md border border-rose-200/50 bg-rose-900 px-3 py-2 text-sm text-rose-50 md:w-auto"
              >
                {SUPPORTED_LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.label} ({language.native})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      <main className="mobile-shell w-full px-3 py-6 sm:px-4 sm:py-8">
        <section className="mb-8 w-full min-w-0 animate-[rise_500ms_ease-out] rounded-xl border border-cyan-200/20 bg-slate-900/70 p-4 shadow-[0_10px_30px_rgba(8,145,178,0.15)] sm:p-5 md:p-7">
          <div className="min-w-0 sm:flex sm:items-start sm:justify-between sm:gap-2">
            <h1 className="w-full min-w-0 break-words whitespace-normal text-base font-bold leading-tight tracking-tight text-cyan-100 [overflow-wrap:anywhere] sm:text-2xl md:text-3xl">
              {labels.title}
            </h1>
            <span className="mt-2 inline-flex max-w-full rounded border border-cyan-300/30 bg-cyan-500/10 px-2 py-1 text-[11px] font-semibold text-cyan-100 sm:hidden">
              Build {buildTag}
            </span>
            <span className="hidden rounded border border-cyan-300/30 bg-cyan-500/10 px-2 py-1 text-xs font-semibold text-cyan-100 sm:inline-flex">
              Build {buildTag}
            </span>
          </div>
          <p className="mt-2 break-words whitespace-normal text-sm text-cyan-50/90 [overflow-wrap:anywhere] md:text-base">
            {labels.subtitle}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="min-h-10 w-full whitespace-normal rounded-md border border-cyan-300/60 bg-cyan-700 px-2 py-1.5 text-center text-[11px] font-bold leading-tight text-cyan-50 transition hover:bg-cyan-600 sm:w-auto sm:px-3 sm:text-xs"
              aria-label={labels.backHome}
            >
              {labels.backHome}
            </button>
            <button
              type="button"
              onClick={stopSpeaking}
              className="min-h-10 w-full whitespace-normal rounded-md border border-rose-300/60 bg-rose-700 px-2 py-1.5 text-center text-[11px] font-bold leading-tight text-rose-50 transition hover:bg-rose-600 sm:w-auto sm:px-3 sm:text-xs"
              aria-label={labels.stop}
            >
              {labels.stop}
            </button>
            <button
              type="button"
              onClick={repeatLastPhrase}
              disabled={!lastSpoken}
              className="min-h-10 w-full whitespace-normal rounded-md border border-cyan-300/60 bg-cyan-700 px-2 py-1.5 text-center text-[11px] font-bold leading-tight text-cyan-50 transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto sm:px-3 sm:text-xs"
              aria-label={labels.repeatLast}
            >
              {labels.repeatLast}
            </button>
            <button
              type="button"
              onClick={() => setIsLargeMode((current) => !current)}
              className="min-h-10 w-full whitespace-normal rounded-md border border-emerald-300/60 bg-emerald-700 px-2 py-1.5 text-center text-[11px] font-bold leading-tight text-emerald-50 transition hover:bg-emerald-600 sm:w-auto sm:px-3 sm:text-xs"
              aria-label={labels.largeMode}
            >
              {labels.largeMode}: {isLargeMode ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => setIsTestMode((current) => !current)}
              className="min-h-10 w-full whitespace-normal rounded-md border border-cyan-300/60 bg-cyan-700 px-2 py-1.5 text-center text-[11px] font-bold leading-tight text-cyan-50 transition hover:bg-cyan-600 sm:w-auto sm:px-3 sm:text-xs"
              aria-label={labels.testMode}
            >
              {labels.testMode}: {isTestMode ? 'ON' : 'OFF'}
            </button>
            <span className="w-fit rounded-md border border-cyan-300/30 bg-cyan-500/10 px-2 py-1 text-[11px] font-semibold text-cyan-100 min-[420px]:col-span-2 sm:col-auto sm:text-xs">
              {isSpeaking ? labels.speakingNow : labels.ready}
            </span>
          </div>
          {!isSpeechSupported && (
            <p className="mt-3 rounded-md border border-amber-300/30 bg-amber-500/15 px-3 py-2 text-sm text-amber-100">
              {labels.noSpeech}
            </p>
          )}
          {!EMERGENCY_PHRASES[selectedShortCode] && (
            <p className="mt-3 rounded-md border border-sky-300/30 bg-sky-500/15 px-3 py-2 text-sm text-sky-100">
              {labels.fallback}
            </p>
          )}

          {isTestMode && (
            <section className="mt-4 rounded-lg border border-cyan-300/30 bg-cyan-500/10 p-3">
              <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-cyan-100">{labels.testMode}</h3>
                <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:flex sm:items-center">
                  <button
                    type="button"
                    onClick={exportSpeechLog}
                    className="min-h-8 w-full whitespace-normal rounded-md border border-cyan-300/60 bg-cyan-700 px-2.5 py-1 text-center text-[11px] font-bold leading-tight text-cyan-50 transition hover:bg-cyan-600 sm:w-auto"
                  >
                    {labels.exportLog}
                  </button>
                  <button
                    type="button"
                    onClick={clearSpeechLog}
                    className="min-h-8 w-full whitespace-normal rounded-md border border-cyan-300/60 bg-cyan-700 px-2.5 py-1 text-center text-[11px] font-bold leading-tight text-cyan-50 transition hover:bg-cyan-600 sm:w-auto"
                  >
                    {labels.clearLog}
                  </button>
                </div>
              </div>
              <div className="mt-2 space-y-2">
                {!speechLog.length && <p className="text-xs text-cyan-100/90">{labels.noLog}</p>}
                {visibleSpeechLog.map((item) => (
                  <article key={item.id} className="rounded-md border border-cyan-200/30 bg-slate-900/50 px-2.5 py-2">
                    <p className="text-[11px] font-semibold text-cyan-100">
                      {item.languageLabel} ({item.langCode})
                    </p>
                    <p className="mt-1 text-xs text-slate-100">
                      <span className="font-semibold">{labels.spokenText}:</span> {item.text}
                    </p>
                    {!!item.englishHint && item.langCode !== 'en-US' && (
                      <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-200">
                        <span className={EN_BADGE_DARK}>EN</span>
                        <span>
                          <span className="font-semibold">{labels.spokenEnglish}:</span> {item.englishHint}
                        </span>
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-cyan-100/90">
                      <span className="font-semibold">{labels.spokenAt}:</span>{' '}
                      {new Date(item.spokenAt).toLocaleString(undefined, { hour12: true })}
                    </p>
                  </article>
                ))}
                {hasMoreSpeechLog && (
                  <button
                    type="button"
                    onClick={() => setShowAllSpeechLog((current) => !current)}
                    className="min-h-8 rounded-md border border-cyan-300/60 bg-cyan-700 px-2.5 py-1 text-[11px] font-bold text-cyan-50 transition hover:bg-cyan-600"
                  >
                    {showAllSpeechLog ? labels.showLess : `${labels.showMore} (${speechLog.length - DEFAULT_VISIBLE_SPEECH_LOG_ITEMS})`}
                  </button>
                )}
              </div>
            </section>
          )}
        </section>

        <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CLINICAL_CATEGORIES.map((category, categoryIndex) => (
            <article
              key={category.id}
              className="animate-[rise_500ms_ease-out] rounded-xl border border-slate-700 bg-slate-900/80 p-4 shadow-[0_10px_25px_rgba(15,23,42,0.5)]"
              style={{ animationDelay: `${categoryIndex * 90}ms` }}
            >
              <h2 className="mb-3 text-sm font-black tracking-[0.2em] text-cyan-200">{category.label}</h2>
              <div className="space-y-2">
                {category.phrases.map((phrase) => {
                  const text = getDisplayText(phrase, selectedShortCode)
                  return (
                    <button
                      key={`${category.id}-${phrase.en}`}
                      type="button"
                      onClick={() => handleSpeak(text, selectedLanguage, phrase.en)}
                      className="min-h-12 w-full break-words rounded-lg border border-slate-700 bg-slate-800 p-3 text-left text-sm font-semibold leading-relaxed text-slate-100 transition hover:border-cyan-200/50 hover:bg-slate-700"
                    >
                      <span className="block">{text}</span>
                      {showEnglishHelper && (
                        <span className="mt-1 flex items-start gap-1.5 text-xs font-medium text-slate-300">
                          <span className={EN_BADGE_DARK}>EN</span>
                          <span>{phrase.en}</span>
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </article>
          ))}
        </section>

        <section className="mt-8 animate-[rise_500ms_ease-out] rounded-xl border border-emerald-200/20 bg-slate-900/75 p-5 shadow-[0_10px_30px_rgba(16,185,129,0.2)] md:p-7">
          <h2 className="text-xl font-bold text-emerald-100">{labels.customTitle}</h2>
          <div className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3 sm:flex sm:flex-wrap">
            <button
              type="button"
              onClick={exportPhrases}
              className="min-h-10 w-full whitespace-normal rounded-md border border-cyan-300/60 bg-cyan-700 px-3 py-1.5 text-center text-xs font-bold leading-tight text-cyan-50 transition hover:bg-cyan-600 sm:w-auto"
            >
              {labels.exportPhrases}
            </button>
            <button
              type="button"
              onClick={triggerImportPhrases}
              className="min-h-10 w-full whitespace-normal rounded-md border border-emerald-300/60 bg-emerald-700 px-3 py-1.5 text-center text-xs font-bold leading-tight text-emerald-50 transition hover:bg-emerald-600 sm:w-auto"
            >
              {labels.importPhrases}
            </button>
            <button
              type="button"
              onClick={clearAllPhrases}
              className="min-h-10 w-full whitespace-normal rounded-md border border-rose-300/60 bg-rose-700 px-3 py-1.5 text-center text-xs font-bold leading-tight text-rose-50 transition hover:bg-rose-600 sm:w-auto"
            >
              {labels.clearAll}
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={importPhrases}
            />
          </div>
          <form onSubmit={addCustomPhrase} className="mt-4 flex flex-col gap-3 md:flex-row">
            <div className="flex flex-1 flex-col gap-2">
              {selectedShortCode !== 'en' && (
                <p className="text-xs font-semibold text-emerald-200">{labels.phraseToSpeakHint}</p>
              )}
              <input
                value={customInput}
                onChange={(event) => setCustomInput(event.target.value)}
                className="min-h-12 flex-1 rounded-lg border border-slate-600 bg-slate-800 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-400"
                placeholder={phraseInputPlaceholder}
                maxLength={160}
              />
              {selectedShortCode !== 'en' && (
                <input
                  value={customEnglishHint}
                  onChange={(event) => setCustomEnglishHint(event.target.value)}
                  className="min-h-10 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-400"
                  placeholder={`${labels.englishHelperLabel}: ${labels.englishHelperPlaceholder}`}
                  maxLength={180}
                />
              )}
            </div>
            <button
              type="submit"
              className="min-h-12 rounded-lg border border-emerald-300/60 bg-emerald-700 px-5 py-3 text-sm font-bold text-emerald-50 transition hover:bg-emerald-600"
            >
              {labels.customSave}
            </button>
          </form>

          <h3 className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-emerald-200">{labels.saved}</h3>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 rounded-md border border-emerald-300/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-100">
            <p>
              <span className="font-bold">{labels.savedCount}:</span> {customPhrases.length}
            </p>
            <p>
              <span className="font-bold">{labels.lastSaved}:</span> {savedTimeLabel}
            </p>
            <p className="flex items-center gap-1.5">
              <span className="font-bold">{labels.storageStatus}:</span>
              <span
                className={`inline-block h-2.5 w-2.5 rounded-full ${
                  isStorageWritable ? 'bg-emerald-300' : 'bg-rose-300'
                }`}
                aria-hidden="true"
              />
              <span>{isStorageWritable ? labels.storageOk : labels.storageFail}</span>
            </p>
          </div>
          <div className="mt-3 space-y-2">
            {!customPhrases.length && <p className="text-sm text-slate-300">{labels.noSaved}</p>}
            {customPhrases.map((phrase) => (
              <div
                key={phrase.id}
                className="flex flex-col gap-2 rounded-lg border border-slate-700 bg-slate-800/90 p-3 md:flex-row md:items-center md:justify-between"
              >
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    {labels.phraseLanguage}: {SUPPORTED_LANGUAGES.find((item) => item.code === phrase.langCode)?.label ?? phrase.langCode}
                  </p>
                  <p className="break-words text-sm font-semibold text-slate-100">{phrase.text}</p>
                  {phrase.englishHint && (
                    <p className="flex items-start gap-1.5 break-words text-xs font-medium text-slate-300">
                      <span className={EN_BADGE_DARK}>EN</span>
                      <span>{phrase.englishHint}</span>
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 md:flex">
                  <button
                    type="button"
                    onClick={() => handleSpeak(phrase.text, phrase.langCode, phrase.englishHint || '')}
                    className="min-h-10 rounded-md border border-cyan-300/60 bg-cyan-700 px-3 py-1.5 text-xs font-bold text-cyan-50 transition hover:bg-cyan-600"
                  >
                    {labels.speak}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeCustomPhrase(phrase.id)}
                    className="min-h-10 rounded-md border border-rose-300/60 bg-rose-700 px-3 py-1.5 text-xs font-bold text-rose-50 transition hover:bg-rose-600"
                  >
                    {labels.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-8 border-t border-slate-700/70 pt-4 text-center text-xs text-slate-400">
          Copyright (c) {new Date().getFullYear()} J Sohal. All rights reserved.
        </footer>
      </main>
    </div>
  )
}

export default App
