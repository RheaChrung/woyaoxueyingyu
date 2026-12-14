let context: AudioContext | undefined;

export function playAnswerSound(correct: boolean) {
  playNotes(correct ? [587, 880] : [220, 139], correct ? "sine" : "triangle");
}

export function playLessonStartSound() {
  playNotes([523, 659, 784], "sine");
}

export function playTrackEntrySound() {
  return playNotes([440, 659], "sine");
}

export function playChestSound() {
  playNotes([330, 440, 659, 880], "sine");
}

function playNotes(frequencies: number[], wave: OscillatorType) {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => {});
    const start = context.currentTime + 0.01;
    frequencies.forEach((frequency, index) => {
      const at = start + index * 0.08;
      const tone = context!.createOscillator();
      const volume = context!.createGain();
      tone.type = wave;
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.001, at);
      volume.gain.exponentialRampToValueAtTime(0.14, at + 0.012);
      volume.gain.exponentialRampToValueAtTime(0.001, at + 0.15);
      tone.connect(volume).connect(context!.destination);
      tone.start(at);
      tone.stop(at + 0.16);
    });
    return true;
  } catch {
    return false;
  }
}
