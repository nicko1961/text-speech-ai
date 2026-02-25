const MALE_VOICE_HINTS = [
  "male",
  "man",
  "david",
  "alex",
  "mark",
  "john",
  "paul",
  "guy",
  "liam",
  "arun",
  "raj",
]

const FEMALE_VOICE_HINTS = ["female", "woman", "susan", "zira", "samantha", "victoria"]

const scoreVoice = (voice) => {
  const name = voice.name.toLowerCase()
  let score = 0

  if (MALE_VOICE_HINTS.some((hint) => name.includes(hint))) {
    score += 2
  }

  if (FEMALE_VOICE_HINTS.some((hint) => name.includes(hint))) {
    score -= 1
  }

  if (voice.localService) {
    score += 1
  }

  return score
}

const pickBestVoice = (voices, langCode) => {
  if (!voices.length) {
    return null
  }

  const baseLanguage = langCode.split("-")[0]
  const exactMatches = voices.filter((voice) => voice.lang === langCode)
  const baseMatches = voices.filter((voice) => voice.lang.startsWith(baseLanguage))
  const candidates = exactMatches.length ? exactMatches : baseMatches.length ? baseMatches : voices

  return [...candidates].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0]
}

export const speakText = ({
  text,
  langCode,
  voices,
  rate = 0.96,
  pitch = 1,
  onStart,
  onEnd,
  onError,
}) => {
  if (!("speechSynthesis" in window) || !text.trim()) {
    return false
  }

  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text.trim())
  utterance.lang = langCode
  utterance.rate = rate
  utterance.pitch = pitch

  const preferredVoice = pickBestVoice(voices, langCode)
  if (preferredVoice) {
    utterance.voice = preferredVoice
  }

  if (typeof onStart === "function") {
    utterance.onstart = onStart
  }

  if (typeof onEnd === "function") {
    utterance.onend = onEnd
  }

  if (typeof onError === "function") {
    utterance.onerror = onError
  }

  window.speechSynthesis.speak(utterance)
  return true
}
