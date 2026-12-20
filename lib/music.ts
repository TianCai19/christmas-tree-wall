const TEMPO = 92;
const BEAT = 60 / TEMPO;
const LOOP_BEATS = 64;

interface NoteEvent {
  beat: number;
  midi: number;
  beats: number;
}

const MELODY: NoteEvent[] = [
  { beat: 0, midi: 64, beats: 1 },
  { beat: 1, midi: 64, beats: 1 },
  { beat: 2, midi: 64, beats: 2 },
  { beat: 4, midi: 64, beats: 1 },
  { beat: 5, midi: 64, beats: 1 },
  { beat: 6, midi: 64, beats: 2 },
  { beat: 8, midi: 64, beats: 1 },
  { beat: 9, midi: 67, beats: 1 },
  { beat: 10, midi: 60, beats: 1.5 },
  { beat: 11.5, midi: 62, beats: 0.5 },
  { beat: 12, midi: 64, beats: 4 },
  { beat: 16, midi: 65, beats: 1 },
  { beat: 17, midi: 65, beats: 1 },
  { beat: 18, midi: 65, beats: 1.5 },
  { beat: 19.5, midi: 65, beats: 0.5 },
  { beat: 20, midi: 65, beats: 1 },
  { beat: 21, midi: 64, beats: 1 },
  { beat: 22, midi: 64, beats: 1.5 },
  { beat: 23.5, midi: 64, beats: 0.5 },
  { beat: 24, midi: 64, beats: 1 },
  { beat: 25, midi: 62, beats: 1 },
  { beat: 26, midi: 62, beats: 1 },
  { beat: 27, midi: 64, beats: 1 },
  { beat: 28, midi: 62, beats: 2 },
  { beat: 30, midi: 67, beats: 2 },
  { beat: 32, midi: 64, beats: 1 },
  { beat: 33, midi: 64, beats: 1 },
  { beat: 34, midi: 64, beats: 2 },
  { beat: 36, midi: 64, beats: 1 },
  { beat: 37, midi: 64, beats: 1 },
  { beat: 38, midi: 64, beats: 2 },
  { beat: 40, midi: 64, beats: 1 },
  { beat: 41, midi: 67, beats: 1 },
  { beat: 42, midi: 60, beats: 1.5 },
  { beat: 43.5, midi: 62, beats: 0.5 },
  { beat: 44, midi: 64, beats: 4 },
  { beat: 48, midi: 65, beats: 1 },
  { beat: 49, midi: 65, beats: 1 },
  { beat: 50, midi: 65, beats: 1.5 },
  { beat: 51.5, midi: 65, beats: 0.5 },
  { beat: 52, midi: 65, beats: 1 },
  { beat: 53, midi: 64, beats: 1 },
  { beat: 54, midi: 64, beats: 1.5 },
  { beat: 55.5, midi: 64, beats: 0.5 },
  { beat: 56, midi: 65, beats: 1 },
  { beat: 57, midi: 64, beats: 1 },
  { beat: 58, midi: 62, beats: 1.5 },
  { beat: 59.5, midi: 60, beats: 0.5 },
  { beat: 60, midi: 60, beats: 4 },
];

function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class MusicBox {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private loopStart = 0;
  private eventIndex = 0;
  private readonly voices = new Set<OscillatorNode>();
  private playing = false;

  get isPlaying(): boolean {
    return this.playing;
  }

  async start(): Promise<void> {
    if (this.playing) return;

    const AudioContextCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) {
      throw new Error("Web Audio is not supported");
    }

    if (!this.context) {
      this.context = new AudioContextCtor();
      const master = this.context.createGain();
      master.gain.value = 0.0001;
      master.connect(this.context.destination);

      const delay = this.context.createDelay(1);
      delay.delayTime.value = 0.27;
      const feedback = this.context.createGain();
      feedback.gain.value = 0.16;
      const wet = this.context.createGain();
      wet.gain.value = 0.2;
      master.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(this.context.destination);

      this.master = master;
    }

    const context = this.context;
    if (context.state === "suspended") {
      await context.resume();
    }

    this.playing = true;
    this.loopStart = context.currentTime + 0.12;
    this.eventIndex = 0;
    if (this.master) {
      const now = context.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(0.0001, now);
      this.master.gain.exponentialRampToValueAtTime(0.16, now + 0.8);
    }

    this.schedule();
    this.timer = window.setInterval(() => this.schedule(), 200);
  }

  stop(): void {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    for (const voice of this.voices) {
      try {
        voice.stop();
      } catch {
        // The voice may already have ended.
      }
      this.voices.delete(voice);
    }
    if (this.context && this.master) {
      const now = this.context.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(0.16, now);
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      window.setTimeout(() => {
        if (!this.playing) {
          void this.context?.suspend();
        }
      }, 420);
    }
  }

  private schedule(): void {
    const context = this.context;
    if (!context || !this.playing) return;

    let guard = 0;
    while (guard < 64) {
      guard += 1;
      const event = MELODY[this.eventIndex];
      const noteTime = this.loopStart + event.beat * BEAT;
      if (noteTime > context.currentTime + 0.7) break;
      if (noteTime >= context.currentTime - 0.08) {
        this.playNote(event, noteTime);
      }
      this.eventIndex += 1;
      if (this.eventIndex >= MELODY.length) {
        this.eventIndex = 0;
        this.loopStart += LOOP_BEATS * BEAT;
      }
    }
  }

  private playNote(event: NoteEvent, when: number): void {
    const context = this.context;
    const master = this.master;
    if (!context || !master) return;

    const duration = Math.max(0.18, event.beats * BEAT * 0.92);
    const gain = context.createGain();
    const oscillator = context.createOscillator();
    const shimmer = context.createOscillator();
    const shimmerGain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(midiToFrequency(event.midi), when);
    shimmer.type = "triangle";
    shimmer.frequency.setValueAtTime(midiToFrequency(event.midi + 12), when);
    shimmerGain.gain.value = 0.16;

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.42, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.35);

    oscillator.connect(gain);
    shimmer.connect(shimmerGain).connect(gain);
    gain.connect(master);

    const stopAt = when + duration + 0.4;
    oscillator.start(when);
    shimmer.start(when);
    oscillator.stop(stopAt);
    shimmer.stop(stopAt);

    this.voices.add(oscillator);
    this.voices.add(shimmer);
    oscillator.addEventListener("ended", () => this.voices.delete(oscillator), {
      once: true,
    });
    shimmer.addEventListener("ended", () => this.voices.delete(shimmer), {
      once: true,
    });
  }
}
