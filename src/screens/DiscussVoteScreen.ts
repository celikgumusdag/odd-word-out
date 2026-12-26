import type { AppContext } from '../app/context';
import { DEFAULT_DISCUSSION_SECONDS, URGENT_SECONDS } from '../config/rules';
import { CountdownTimer, formatSeconds } from '../domain/CountdownTimer';
import { TimerSounds } from '../services/TimerSounds';
import styles from '../styles/screens/discuss-vote.css?inline';
import template from '../templates/discuss-vote.html?raw';
import { Screen } from './Screen';

export class DiscussVoteScreen extends Screen {
  private readonly sounds = new TimerSounds();
  private readonly timer = new CountdownTimer(DEFAULT_DISCUSSION_SECONDS);
  private stopTicking: (() => void) | null = null;

  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    const options = this.elements('[data-minutes]');
    for (const option of options) {
      option.addEventListener('click', () => {
        this.stop();
        this.timer.reset(Number(option.dataset.minutes) * 60);
        this.setToggle('Start timer', 'green');
        for (const other of options) other.classList.toggle('on', other === option);
        this.render();
      });
    }
    this.onClick('#timer-toggle', () => this.toggle());
    this.onClick('#reveal-imposter', () => this.app.navigate('result'));
    this.render();
  }

  private toggle(): void {
    if (this.timer.running) {
      this.stop();
      this.setToggle('Resume timer', 'green');
      return;
    }
    this.timer.start();
    this.setToggle('Pause timer', 'orange');
    this.render();
    this.sounds.unlock();
    this.tick();
    this.stopTicking = this.timeouts.every(100, () => this.update());
  }

  private update(): void {
    if (!this.timer.update()) return;
    this.render();
    if (this.timer.secondsLeft) this.tick();
    else this.finish();
  }

  private finish(): void {
    this.stop();
    this.sounds.timeUp();
    this.setToggle('Restart timer', 'green');
    const display = this.element('#timer-display');
    display.textContent = 'Time’s up!';
    display.className = 'big urgent boom';
    navigator.vibrate?.([300, 150, 300, 150, 600]);
  }

  private stop(): void {
    this.stopTicking?.();
    this.timer.pause();
  }

  private tick(): void {
    this.sounds.tick(this.timer.secondsLeft <= URGENT_SECONDS);
  }

  private setToggle(label: string, color: 'green' | 'orange'): void {
    const button = this.button('#timer-toggle');
    button.textContent = label;
    button.className = color;
  }

  private render(): void {
    const display = this.element('#timer-display');
    display.className = this.timer.secondsLeft <= URGENT_SECONDS ? 'big urgent' : 'big';
    display.textContent = formatSeconds(this.timer.secondsLeft);
  }
}
