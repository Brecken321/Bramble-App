/* ============================================================================
   Text-to-speech via the Web Speech API (SpeechSynthesis).
   ----------------------------------------------------------------------------
   Free, offline, no API keys. Voice quality varies by platform — Windows ships
   "Microsoft Denise/Paul" for fr-FR and "Katja/Stefan" for de-DE, macOS ships
   "Amélie"/"Anna", Chrome adds its own Google voices. We rank whatever is
   installed and pick the best match for the active course's BCP-47 code.

   FUTURE BACKEND SEAM: if v2 wants consistent studio-quality audio across all
   platforms, swap `speak()` to fetch pre-rendered MP3s (ElevenLabs / Azure
   Neural TTS) keyed by phrase id, and keep this as the offline fallback. The
   call signature below is intentionally the same shape a network TTS would use.
   ========================================================================== */

export type SpeechRate = 'slow' | 'normal';

/**
 * The language everything speaks in unless told otherwise. The app sets this
 * from the active course, so adding a language doesn't mean hunting down every
 * `speak()` call site — they all default to whatever the learner is studying.
 */
let activeLang = 'fr-FR';

export function setActiveLanguage(code: string) {
  activeLang = code;
}

export function getActiveLanguage() {
  return activeLang;
}

let voicesCache: SpeechSynthesisVoice[] = [];
let voicesReady = false;
const readyCallbacks: (() => void)[] = [];

function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  const v = window.speechSynthesis.getVoices();
  if (v.length) {
    voicesCache = v;
    if (!voicesReady) {
      voicesReady = true;
      readyCallbacks.splice(0).forEach((cb) => cb());
    }
  }
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices();
  // Chrome populates voices asynchronously.
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function ttsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function onVoicesReady(cb: () => void) {
  if (voicesReady) cb();
  else readyCallbacks.push(cb);
}

/**
 * Picks the most natural-sounding voice for a BCP-47 language tag.
 * Preference order: exact locale + known-good named voice > exact locale >
 * same base language > nothing (browser default).
 */
export function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  if (!voicesCache.length) loadVoices();
  const base = lang.split('-')[0].toLowerCase();

  const scored = voicesCache
    .filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(base))
    .map((v) => {
      const vlang = v.lang.toLowerCase().replace('_', '-');
      let score = 0;
      if (vlang === lang.toLowerCase()) score += 10;
      // Named voices that are known to be the higher-quality neural ones.
      if (/google/i.test(v.name)) score += 6;
      if (/(denise|amélie|amelie|thomas|audrey|virginie|paul|rémy|remy)/i.test(v.name)) score += 5;
      if (/natural|neural|enhanced|premium/i.test(v.name)) score += 4;
      if (v.localService) score += 1;
      return { v, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.v;
}

export function listVoices(lang: string): SpeechSynthesisVoice[] {
  if (!voicesCache.length) loadVoices();
  const base = lang.split('-')[0].toLowerCase();
  return voicesCache.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(base));
}

export function cancelSpeech() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}

interface SpeakOptions {
  lang?: string;
  rate?: SpeechRate | number;
  /** Overrides automatic voice selection (from the settings screen). */
  voiceURI?: string | null;
  onEnd?: () => void;
  onStart?: () => void;
  onError?: () => void;
}

/**
 * Speaks a phrase. Resolves when speech finishes (or immediately if TTS is
 * unavailable, so callers never hang).
 */
export function speak(text: string, opts: SpeakOptions = {}): Promise<void> {
  const { lang = activeLang, rate = 'normal', voiceURI = null, onEnd, onStart, onError } = opts;

  return new Promise((resolve) => {
    if (!ttsSupported() || !text.trim()) {
      onEnd?.();
      resolve();
      return;
    }

    // Chrome quirk: queued utterances can wedge if we don't clear first.
    window.speechSynthesis.cancel();

    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = typeof rate === 'number' ? rate : rate === 'slow' ? 0.62 : 0.92;
    u.pitch = 1;
    u.volume = 1;

    const chosen = voiceURI ? voicesCache.find((v) => v.voiceURI === voiceURI) : pickVoice(lang);
    if (chosen) u.voice = chosen;

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(watchdog);
      onEnd?.();
      resolve();
    };

    u.onstart = () => onStart?.();
    u.onend = finish;
    u.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(watchdog);
      onError?.();
      onEnd?.();
      resolve();
    };

    // Safety net: some platforms silently drop `onend`. Estimate duration from
    // length so the UI never gets stuck in a "speaking" state.
    const estMs = Math.max(1200, (text.length / (u.rate * 11)) * 1000 + 900);
    const watchdog = window.setTimeout(finish, estMs);

    window.speechSynthesis.speak(u);
  });
}

/**
 * Speaks each side of a dialogue with distinct voices where possible, so a
 * two-person exchange actually sounds like two people.
 */
export function speakAsSpeaker(text: string, speakerIndex: number, lang = activeLang): Promise<void> {
  const voices = listVoices(lang);
  const voice = voices.length > 1 ? voices[speakerIndex % voices.length] : undefined;
  return speak(text, {
    lang,
    voiceURI: voice?.voiceURI ?? null,
    rate: 0.9,
  });
}
