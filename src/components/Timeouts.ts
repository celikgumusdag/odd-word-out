/** Timeouts and intervals that all stop together when their screen goes away. */
export class Timeouts {
  private readonly stoppers = new Set<() => void>();

  after(delay: number, task: () => void): () => void {
    const id = setTimeout(task, delay);
    return this.track(() => clearTimeout(id));
  }

  every(delay: number, task: () => void): () => void {
    const id = setInterval(task, delay);
    return this.track(() => clearInterval(id));
  }

  clear(): void {
    for (const stop of this.stoppers) stop();
  }

  private track(cancel: () => void): () => void {
    const stop = () => {
      cancel();
      this.stoppers.delete(stop);
    };
    this.stoppers.add(stop);
    return stop;
  }
}
