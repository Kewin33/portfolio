"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';

interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechWindow = {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

/** The browser's speech input. `onSentence` always runs with the newest props. */
export function useSpeech(onSentence: (sentence: string) => void) {
  const locale = useLocale();
  const t = useTranslations('SurveyTool.data');
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [error, setError] = useState('');
  const recognition = useRef<Recognition | null>(null);
  const handler = useRef(onSentence);

  useEffect(() => {
    handler.current = onSentence;
  });

  const stop = useCallback(() => {
    recognition.current?.stop();
    recognition.current = null;
    setListening(false);
  }, []);

  useEffect(() => () => recognition.current?.stop(), []);

  const start = useCallback(() => {
    if (recognition.current) return;
    const speech = window as unknown as SpeechWindow;
    const Speech = speech.SpeechRecognition ?? speech.webkitSpeechRecognition;
    if (!Speech) {
      setError(t('browserNoVoice'));
      return;
    }
    const next = new Speech();
    next.lang = locale === 'en' ? 'en-US' : 'de-DE';
    next.interimResults = false;
    next.continuous = true;
    next.onresult = (event) => {
      const sentence = event.results[event.results.length - 1][0].transcript.trim();
      setHeard(sentence);
      handler.current(sentence);
    };
    next.onerror = (event) => {
      setError(t('voiceError', { reason: event.error ?? '?' }));
      stop();
    };
    next.onend = () => {
      if (recognition.current === next) stop();
    };
    recognition.current = next;
    setError('');
    setListening(true);
    next.start();
  }, [locale, stop, t]);

  return { listening, heard, error, start, stop };
}
