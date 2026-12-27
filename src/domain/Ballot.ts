/** The votes of one round, cast one player at a time in seat order. */
export class Ballot {
  private readonly playerCount: number;
  private readonly cast: number[] = [];

  constructor(playerCount: number) {
    this.playerCount = playerCount;
  }

  /** Zero-based seat of the player whose turn it is to vote. */
  get voter(): number {
    return this.cast.length;
  }

  get complete(): boolean {
    return this.cast.length === this.playerCount;
  }

  /** Who each player voted for, by seat. */
  get votes(): readonly number[] {
    return this.cast;
  }

  /** Everyone the current voter may choose: all players but themselves. */
  get suspects(): number[] {
    return Array.from({ length: this.playerCount }, (_, seat) => seat).filter(
      (seat) => seat !== this.voter,
    );
  }

  vote(suspect: number): void {
    if (this.complete) throw new Error('Everyone has already voted.');
    if (!this.suspects.includes(suspect)) throw new Error('Vote for one of the other players.');
    this.cast.push(suspect);
  }

  votesFor(seat: number): number {
    return this.cast.filter((suspect) => suspect === seat).length;
  }

  /** Everyone has voted, but nobody has the most votes. */
  get tied(): boolean {
    return this.complete && this.leaders.length > 1;
  }

  /** The seats with the most votes; more than one means a tie. */
  get leaders(): number[] {
    const totals = Array.from({ length: this.playerCount }, (_, seat) => this.votesFor(seat));
    const most = Math.max(...totals);
    return totals.flatMap((total, seat) => (total === most ? [seat] : []));
  }
}
