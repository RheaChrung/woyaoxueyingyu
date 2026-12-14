import { VOICE_MODES, voiceNames, voiceStyle, type VoiceMode } from "@/lib/voiceModes";

const AUTO_READ_KEY = "wyxyy.auto-read";
const VOICE_KEY = "wyxyy.pronunciation-voice";
const MODE_KEY = "wyxyy.voice-mode";
export const VOICE_SAMPLE = "I want to study English!";
let previewAudio: HTMLAudioElement | undefined;
let effectContext: AudioContext | undefined;
let startedWord: string | undefined;

const letterSounds: Record<string, string> = {
  BTC: "B T C", ETH: "E T H", LP: "L P", NFT: "N F T",
  DAO: "D A O", MEV: "M E V", KYB: "K Y B", UTXO: "U T X O", ERC: "E R C",
  PoW: "proof of work", PoS: "proof of stake", DeFi: "Dee Fye",
};

export function canPronounce() {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

export function autoReadEnabled() {
  try {
    return localStorage.getItem(AUTO_READ_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setAutoReadEnabled(enabled: boolean) {
  try {
    localStorage.setItem(AUTO_READ_KEY, enabled ? "on" : "off");
  } catch {
    // The lesson can still use its current preference.
  }
}

export function selectedVoice() {
  try { return localStorage.getItem(VOICE_KEY) ?? ""; } catch { return ""; }
}

export function selectVoice(uri: string) {
  try { localStorage.setItem(VOICE_KEY, uri); } catch { /* device default */ }
}

export function stopPronunciation() {
  previewAudio?.pause();
  previewAudio = undefined;
  if (canPronounce()) window.speechSynthesis.cancel();
}

export function selectedMode(): VoiceMode {
  try { return VOICE_MODES.find(mode => mode.id === localStorage.getItem(MODE_KEY))?.id ?? "avatar"; }
  catch { return "avatar"; }
}

export function selectMode(mode: VoiceMode) {
  try { localStorage.setItem(MODE_KEY, mode); } catch { /* browser default */ }
}

export function selectedAvatar() {
  try { return Number(localStorage.getItem("wyxyy.avatar") ?? "0"); } catch { return 0; }
}

function playMotif(motif: NonNullable<ReturnType<typeof voiceStyle>["motif"]>) {
  try {
    effectContext ??= new AudioContext();
    const context = effectContext;
    if (context.state === "suspended") void context.resume().catch(() => {});
    const at = context.currentTime;
    const [start, end, wave] = motif;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.type = wave;
    tone.frequency.setValueAtTime(start, at);
    tone.frequency.exponentialRampToValueAtTime(end, at + 0.085);
    volume.gain.setValueAtTime(0.001, at);
    volume.gain.linearRampToValueAtTime(wave === "square" ? 0.025 : 0.055, at + 0.013);
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.105);
    tone.connect(volume).connect(context.destination);
    tone.start(at);
    tone.stop(at + 0.12);
  } catch { /* keep the pronunciation when Web Audio is unavailable */ }
}

export function englishVoices(normal = false) {
  if (!canPronounce()) return [];
  const voices = window.speechSynthesis.getVoices().filter(voice => voice.lang.toLowerCase().startsWith("en"));
  if (!normal) return voices;
  const novelty = /Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Jester|Junior|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox/i;
  return voices.filter(voice => !novelty.test(voice.name));
}

export function pronounce(word: string, options: { mode?: VoiceMode; avatar?: number } = {}) {
  if (!canPronounce() || !word.trim()) return;
  const spoken = word.replace(/\b[A-Za-z]+\b/g, token => letterSounds[token] ?? token);
  const utterance = new SpeechSynthesisUtterance(spoken);
  utterance.lang = "en-US";
  const mode = options.mode ?? selectedMode();
  const avatar = options.avatar ?? selectedAvatar();
  const style = voiceStyle(mode, avatar);
  utterance.rate = style.rate;
  utterance.pitch = style.pitch;
  utterance.volume = style.volume;
  const candidates = englishVoices(mode === "normal");
  const preferred = voiceNames(mode, avatar);
  const custom = mode === "normal" ? candidates.find(voice => voice.voiceURI === selectedVoice()) : undefined;
  utterance.voice = custom ?? preferred.map(name => candidates.find(voice => voice.name.toLowerCase().includes(name.toLowerCase()))).find(Boolean) ??
    candidates.find(voice => voice.lang.toLowerCase() === "en-us") ??
    candidates[0] ?? null;
  stopPronunciation();
  if (style.motif) playMotif(style.motif);
  window.speechSynthesis.speak(utterance);
}

export function previewVoice(mode: VoiceMode, avatar = selectedAvatar()) {
  stopPronunciation();
  const index = Number.isInteger(avatar) && avatar >= 0 && avatar < 20 ? avatar : 0;
  if (mode === "normal") {
    pronounce(VOICE_SAMPLE, { mode });
    return;
  }
  const key = mode === "avatar" ? "avatar-" + index : mode;
  const audio = new Audio("/collage/voice-previews/" + key + ".m4a");
  previewAudio = audio;
  audio.volume = 0.76;
  audio.play().catch(() => {
    if (previewAudio === audio) pronounce(VOICE_SAMPLE, { mode, avatar: index });
  });
}

export function pronounceOnEntry(word: string) {
  if (!canPronounce() || !autoReadEnabled()) return;
  startedWord = word;
  pronounce(word);
}

export function pronounceQuestion(word: string) {
  const alreadyRead = startedWord === word;
  startedWord = undefined;
  if (!alreadyRead) pronounce(word);
}
