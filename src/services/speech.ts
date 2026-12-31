/** Text-to-speech / speech-to-text seam. Connect a real service by implementing this interface. */
export interface SpeechProvider {
  isAvailable(): boolean;
  speak(text: string, language: string): Promise<void>;
  listen(language: string): Promise<string>;
}
const notConnected = () => Promise.reject(new Error("Speech service is not connected"));
export const speech: SpeechProvider = { isAvailable: () => false, speak: notConnected, listen: notConnected };
