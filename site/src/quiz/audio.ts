import { GameAudio } from "../game/audio";

export class QuizAudio extends GameAudio {
  correct(streak: number): void {
    const base = 523 + Math.min(6, streak) * 35;
    [base, base * 1.25, base * 1.5].forEach((f, i) => this.tone("triangle", f, f * 1.01, i * 0.055, 0.16, 0.17));
  }

  wrong(): void {
    this.tone("sawtooth", 260, 150, 0, 0.25, 0.12);
    this.tone("triangle", 190, 120, 0.08, 0.22, 0.12);
  }

  lifeline(): void {
    [660, 880, 1175].forEach((f, i) => this.tone("sine", f, f, i * 0.045, 0.12, 0.14));
  }

  tick(): void {
    this.tone("sine", 920, 860, 0, 0.035, 0.07);
  }
}
