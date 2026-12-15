import { useEffect, useState, useSyncExternalStore } from "react";
import { pickVoice } from "@/lib/voice";

const synth = () => (typeof window !== "undefined" ? window.speechSynthesis : undefined);

function subscribe(listener: () => void) {
  synth()?.addEventListener("voiceschanged", listener);
  return () => synth()?.removeEventListener("voiceschanged", listener);
}

/** The id is a string, so React can compare snapshots without new objects each time. */
const voiceId = () => pickVoice(synth()?.getVoices() ?? [])?.voiceURI ?? null;

/**
 * The on-device voice to read with: its id, null if there is none, or undefined while
 * the browser may still be loading its voices (some load a moment after the page).
 */
export function useVoice(): string | null | undefined {
  const id = useSyncExternalStore(subscribe, voiceId, () => null);
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), 1500);
    return () => clearTimeout(timer);
  }, []);
  return id ?? (waited ? null : undefined);
}

/** Reads text aloud, stopping anything already speaking. */
export function speak(text: string, id: string, volume = 1) {
  const speech = synth();
  const voice = speech?.getVoices().find((v) => v.voiceURI === id);
  if (!speech || !voice) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.9;
  utterance.volume = volume;
  speech.cancel();
  speech.speak(utterance);
}

/**
 * Phones only allow speech that starts from a tap. A silent word spoken on the Start
 * tap unlocks it for the turns that follow.
 */
export const unlockSpeech = (id: string | null | undefined) => id && speak(" ", id, 0);

export const stopSpeaking = () => synth()?.cancel();
