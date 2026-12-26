declare global {
  interface Navigator {
    audioSession?: { type: string };
  }
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

/** Synthesised sounds for the discussion timer; there are no audio files. */
export class TimerSounds {
  private context: AudioContext | null = null;
  private tock = false;

  /** Must be called from a tap, or browsers keep the sound muted. */
  unlock(): void {
    try {
      // Lets iPhones play the timer even with the silent switch on.
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      const Context = window.AudioContext || window.webkitAudioContext;
      if (Context) this.context ||= new Context();
      void this.context?.resume();
    } catch {
      // No sound is better than a broken timer.
    }
  }

  tick(urgent: boolean): void {
    this.tock = !this.tock;
    const frequency = (this.tock ? 1100 : 800) * (urgent ? 1.5 : 1);
    this.tone(frequency, 0, 0.06, 'square', urgent ? 0.35 : 0.2);
    if (urgent) this.tone(frequency, 0.5, 0.06, 'square', 0.25);
  }

  timeUp(): void {
    this.tone(180, 0, 1, 'sawtooth', 0.5, 30);
    for (let index = 0; index < 6; index++) {
      this.tone(index % 2 ? 700 : 1050, 0.2 + index * 0.22, 0.2, 'square', 0.25);
    }
    this.tone(220, 1.6, 1.8, 'triangle', 0.6, 110);
  }

  private tone(
    frequency: number,
    at: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    endFrequency = frequency,
  ): void {
    if (!this.context) return;
    const time = this.context.currentTime + at;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, time);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, time + duration);
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(time);
    oscillator.stop(time + duration);
  }
}
