export const VOICE_MODES = [
  { id: "avatar", label: "跟着头像变", detail: "选谁陪你学，就由谁读每个英文词。" },
  { id: "normal", label: "正常英文", detail: "清楚、自然的读音。" },
  { id: "cute", label: "软萌怪", detail: "轻轻的高音，先啾一声。" },
  { id: "loud", label: "大嗓门怪", detail: "字头更响，像在喊你来上课。" },
  { id: "odd", label: "故障怪", detail: "慢半拍，还有一串怪怪的电子音。" },
] as const;

export type VoiceMode = (typeof VOICE_MODES)[number]["id"];
type CreatureVoice = {
  pitch: number;
  rate: number;
  volume: number;
  motif?: readonly [start: number, end: number, wave: OscillatorType];
};

const normal: CreatureVoice = { pitch: 1, rate: 0.94, volume: 0.9 };
const fixed: Record<Exclude<VoiceMode, "avatar">, CreatureVoice> = {
  normal,
  cute: { pitch: 1.34, rate: 0.91, volume: 0.8, motif: [680, 1040, "sine"] },
  loud: { pitch: 0.79, rate: 1.1, volume: 1, motif: [190, 100, "triangle"] },
  odd: { pitch: 0.73, rate: 0.78, volume: 0.86, motif: [430, 240, "square"] },
};

const creatureVoices: CreatureVoice[] = [
  { pitch: 0.84, rate: 1.11, volume: 1, motif: [220, 108, "triangle"] }, // 冠军怪
  { pitch: 0.68, rate: 0.88, volume: 0.92, motif: [145, 94, "triangle"] }, // 小猪
  { pitch: 0.96, rate: 0.84, volume: 0.9, motif: [220, 440, "square"] },
  { pitch: 1.09, rate: 1.12, volume: 0.92, motif: [275, 154, "triangle"] },
  { pitch: 1.37, rate: 1.04, volume: 0.84, motif: [540, 950, "sine"] },
  { pitch: 1.28, rate: 0.95, volume: 0.8, motif: [750, 390, "sine"] }, // 小猫
  { pitch: 1.24, rate: 1.04, volume: 0.88, motif: [850, 1220, "sine"] }, // 黄毛小狗
  { pitch: 0.93, rate: 0.90, volume: 0.88 },
  { pitch: 0.88, rate: 1.02, volume: 0.91, motif: [330, 215, "sine"] },
  { pitch: 0.76, rate: 0.92, volume: 0.87, motif: [170, 235, "triangle"] },
  { pitch: 1.32, rate: 0.96, volume: 0.8, motif: [580, 980, "sine"] },
  { pitch: 1.42, rate: 0.87, volume: 0.8, motif: [680, 520, "sine"] },
  { pitch: 1.18, rate: 1.02, volume: 0.91, motif: [460, 305, "triangle"] },
  { pitch: 0.71, rate: 1.03, volume: 0.95, motif: [280, 154, "triangle"] },
  { pitch: 0.83, rate: 0.79, volume: 0.85, motif: [250, 510, "square"] },
  { pitch: 1.15, rate: 1.06, volume: 0.9, motif: [355, 640, "square"] },
  { pitch: 1.16, rate: 0.76, volume: 0.78, motif: [655, 460, "sine"] },
  { pitch: 1.04, rate: 1.15, volume: 0.87, motif: [420, 760, "square"] },
  { pitch: 1.3, rate: 1.08, volume: 0.88, motif: [535, 270, "square"] },
  { pitch: 0.80, rate: 0.85, volume: 0.86, motif: [310, 167, "triangle"] },
];

export function voiceStyle(mode: VoiceMode, avatar: number) {
  return mode === "avatar" ? creatureVoices[avatar] ?? creatureVoices[0] : fixed[mode];
}

const avatarVoiceNames = [
  ["Zarvox", "Ralph", "Alex", "Guy"],
  ["Daniel", "Rocko", "Fred", "Guy"],
  ["Ralph", "Zarvox", "Albert", "Alex"],
  ["Boing", "Eddy", "Fred", "Guy"],
  ["Jester", "Junior", "Flo", "Sandy"],
  ["Whisper", "Shelley", "Ava", "Samantha"],
  ["Junior", "Sandy", "Flo", "Ava"],
  ["Karen", "Shelley", "Samantha", "Jenny"],
  ["Bubbles", "Albert", "Daniel", "Guy"],
  ["Cellos", "Ralph", "Daniel", "Alex"],
  ["Albert", "Junior", "Flo", "Ava"],
  ["Wobble", "Junior", "Sandy", "Jenny"],
  ["Bahh", "Boing", "Eddy", "Fred"],
  ["Bad News", "Daniel", "Rocko", "Guy"],
  ["Trinoids", "Zarvox", "Ralph", "Alex"],
  ["Kathy", "Shelley", "Flo", "Ava"],
  ["Organ", "Whisper", "Karen", "Samantha"],
  ["Bells", "Albert", "Ralph", "Eddy"],
  ["Fred", "Junior", "Reed", "Guy"],
  ["Superstar", "Bubbles", "Kathy", "Shelley"],
];

export function voiceNames(mode: VoiceMode, avatar: number) {
  if (mode === "avatar") return avatarVoiceNames[avatar] ?? avatarVoiceNames[0];
  if (mode === "loud") return ["Bad News", "Rocko", "Daniel", "Guy", "Alex"];
  if (mode === "odd") return ["Trinoids", "Zarvox", "Ralph", "Daniel", "Alex"];
  if (mode === "cute") return ["Junior", "Sandy", "Flo", "Ava", "Jenny"];
  return ["Ava", "Samantha", "Aria", "Jenny", "Google US English"];
}
