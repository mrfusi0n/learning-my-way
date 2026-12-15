type Voice = Pick<SpeechSynthesisVoice, "voiceURI" | "lang" | "localService" | "default">;

/**
 * An English voice that runs on this device, or null. Voices that aren't local may
 * send the text to a server to be spoken, which would break "nothing leaves the
 * browser", so they are never used.
 */
export function pickVoice<V extends Voice>(voices: readonly V[]): V | null {
  const usable = voices.filter((voice) => voice.localService && /^en\b/i.test(voice.lang));
  return usable.find((voice) => voice.default) ?? usable[0] ?? null;
}
