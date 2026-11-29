import { GameAudio } from "../game/audio";

export class DefendAudio extends GameAudio {
  placeUnit(): void {
    this.tone("triangle", 340, 560, 0, 0.09, 0.18);
    this.tone("sine", 560, 740, 0.05, 0.08, 0.12);
  }

  upgradeUnit(): void {
    [523, 659, 880].forEach((f, i) => this.tone("triangle", f, f * 1.02, i * 0.05, 0.14, 0.16));
  }

  sellUnit(): void {
    this.tone("sine", 620, 420, 0, 0.1, 0.12);
  }

  shoot(): void {
    this.tone("sine", 420, 220, 0, 0.06, 0.07);
  }

  shockwave(): void {
    this.tone("sine", 140, 55, 0, 0.18, 0.22);
    this.burst("lowpass", 650, 0, 0.12, 0.15);
  }

  chainPass(): void {
    this.tone("triangle", 760, 1180, 0, 0.07, 0.09);
  }

  enemyKO(): void {
    this.tone("sine", 780, 1080, 0, 0.07, 0.08);
  }

  goalLeak(): void {
    this.tone("sawtooth", 240, 110, 0, 0.26, 0.16);
  }

  bossHorn(): void {
    this.tone("sawtooth", 165, 155, 0, 0.42, 0.14);
    this.tone("triangle", 247, 238, 0.06, 0.36, 0.12);
  }

  roarBlast(): void {
    this.tone("sawtooth", 130, 320, 0, 0.32, 0.22);
    this.burst("bandpass", 950, 0, 0.48, 0.28, 0.04);
    [523, 784, 1047].forEach((f, i) => this.tone("triangle", f, f, 0.08 + i * 0.06, 0.2, 0.15));
  }

  waveClear(): void {
    [523, 659, 784].forEach((f, i) => this.tone("sine", f, f, i * 0.07, 0.15, 0.12));
  }
}
