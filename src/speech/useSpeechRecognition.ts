import { useCallback, useEffect, useRef, useState } from 'react';
import { getActiveLanguage } from '@/audio/tts';

/* ============================================================================
   SpeechRecognition wrapper.
   ----------------------------------------------------------------------------
   The Web Speech API's recognition half is Chromium-only in practice (Chrome,
   Edge, Opera; Safari has a partial `webkitSpeechRecognition`). Firefox does
   not ship it at all. Every speaking exercise therefore needs a graceful
   fallback path — see `supported` below, which the UI uses to offer a
   self-assessment option instead of a hard block.

   Note: in Chrome, recognition is performed server-side by Google. That is a
   privacy consideration worth surfacing to users in a real product.
   ========================================================================== */

type RecognitionStatus = 'idle' | 'listening' | 'processing' | 'error' | 'denied';

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  return (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition ?? null;
}

export function speechRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

interface UseSpeechRecognitionOptions {
  lang?: string;
  /** Auto-stop after this long, so a silent mic doesn't hang the exercise. */
  maxDurationMs?: number;
  onFinal?: (transcript: string) => void;
}

export function useSpeechRecognition({
  // Defaults to whatever language the learner is studying, so call sites don't
  // have to know or care which course is active.
  lang = getActiveLanguage(),
  maxDurationMs = 7000,
  onFinal,
}: UseSpeechRecognitionOptions = {}) {
  const [status, setStatus] = useState<RecognitionStatus>('idle');
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const timeoutRef = useRef<number | undefined>(undefined);
  const finalRef = useRef('');
  // Keeps the callback fresh without re-creating the recogniser on every render.
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  const supported = speechRecognitionSupported();

  const stop = useCallback(() => {
    window.clearTimeout(timeoutRef.current);
    try {
      recognitionRef.current?.stop();
    } catch {
      /* already stopped */
    }
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setStatus('error');
      setError('Speech recognition is not available in this browser.');
      return;
    }

    // Tear down any previous instance — Chrome throws if start() is called twice.
    try {
      recognitionRef.current?.abort();
    } catch {
      /* no-op */
    }

    finalRef.current = '';
    setTranscript('');
    setInterim('');
    setError(null);

    const recognition = new Ctor();
    recognitionRef.current = recognition;

    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => setStatus('listening');

    recognition.onresult = (event: any) => {
      let finalText = '';
      let interimText = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript;
        else interimText += result[0].transcript;
      }

      if (finalText) {
        finalRef.current += finalText;
        setTranscript(finalRef.current);
      }
      setInterim(interimText);
    };

    recognition.onerror = (event: any) => {
      window.clearTimeout(timeoutRef.current);
      const code = event?.error;

      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setStatus('denied');
        setError('Microphone access was blocked. Enable it in your browser settings to use speaking exercises.');
      } else if (code === 'no-speech') {
        setStatus('error');
        setError("Didn't catch anything — try again a bit louder.");
      } else if (code === 'aborted') {
        setStatus('idle');
      } else if (code === 'network') {
        setStatus('error');
        setError('Speech recognition needs a network connection in this browser.');
      } else {
        setStatus('error');
        setError('Something went wrong with the microphone. Try again.');
      }
    };

    recognition.onend = () => {
      window.clearTimeout(timeoutRef.current);
      setInterim('');

      setStatus((prev) => {
        if (prev === 'denied' || prev === 'error') return prev;
        return 'idle';
      });

      const result = finalRef.current.trim();
      if (result) onFinalRef.current?.(result);
    };

    try {
      recognition.start();
      timeoutRef.current = window.setTimeout(() => {
        setStatus('processing');
        stop();
      }, maxDurationMs);
    } catch {
      setStatus('error');
      setError('Could not start the microphone.');
    }
  }, [lang, maxDurationMs, stop]);

  const reset = useCallback(() => {
    finalRef.current = '';
    setTranscript('');
    setInterim('');
    setError(null);
    setStatus('idle');
  }, []);

  // Clean up on unmount — a live recogniser keeps the mic indicator on.
  useEffect(() => {
    return () => {
      window.clearTimeout(timeoutRef.current);
      try {
        recognitionRef.current?.abort();
      } catch {
        /* no-op */
      }
    };
  }, []);

  return {
    supported,
    status,
    transcript,
    interim,
    error,
    listening: status === 'listening',
    start,
    stop,
    reset,
  };
}
