/**
 * Measures contiguous animation frames, not wall-clock time while rendering is
 * paused. Call resetSamples() whenever the frame loop starts or resumes.
 *
 * After a two-second warm-up, frames slower than 25 fps for four seconds
 * lower one tier. Frames faster than 40 fps for ten seconds restore one tier.
 * At minimum quality, frames slower than roughly 14 fps for eight seconds
 * request the poster. Judge one-second windows so a single fast frame cannot hide a slow run.
 * Ignore isolated stalls but count repeated very slow frames. Thresholds intentionally leave
 * stable 30 fps alone and create a wide recovery band to prevent oscillation.
 */
export class FrameQuality {
  tier: 0 | 1 | 2 = 2;

  private lastWasStall = false;
  private windowMs = 0;
  private frames = 0;
  private warmupMs = 0;
  private slowMs = 0;
  private fastMs = 0;
  private severeMs = 0;

  resetSamples(): void {
    this.windowMs = this.frames = 0;
    this.lastWasStall = false;
    this.warmupMs = 0;
    this.slowMs = 0;
    this.fastMs = 0;
    this.severeMs = 0;
  }

  sample(deltaMs: number): "keep" | "change" | "fallback" {
    if (deltaMs > 250 && !this.lastWasStall) {
      this.resetSamples();
      this.lastWasStall = true;
      return "keep";
    }
    this.lastWasStall = deltaMs > 250;
    if (!Number.isFinite(deltaMs) || deltaMs <= 0) {
      this.resetSamples();
      return "keep";
    }

    deltaMs = Math.min(deltaMs, 250);
    if (this.warmupMs < 2000) {
      this.warmupMs += deltaMs;
      return "keep";
    }

    this.windowMs += deltaMs;
    this.frames++;
    if (this.windowMs < 1000) return "keep";
    const average = this.windowMs / this.frames;
    this.slowMs = average > 40 ? this.slowMs + this.windowMs : 0;
    this.fastMs = average < 25 ? this.fastMs + this.windowMs : 0;
    this.severeMs = average > 70 ? this.severeMs + this.windowMs : 0;
    this.windowMs = this.frames = 0;

    if (this.tier === 0 && this.severeMs >= 8000) {
      this.resetSamples();
      return "fallback";
    }
    if (this.tier > 0 && this.slowMs >= 4000) {
      this.tier = (this.tier - 1) as 0 | 1;
      this.resetSamples();
      return "change";
    }
    if (this.tier < 2 && this.fastMs >= 10000) {
      this.tier = (this.tier + 1) as 1 | 2;
      this.resetSamples();
      return "change";
    }
    return "keep";
  }
}

// Bound fill cost separately from geometry. A tall 3x phone shouldn't
// rasterize nine times its CSS area or load a desktop mesh on rotation.
export function pixelRatio(
  width: number,
  height: number,
  dpr: number,
  phone: boolean,
  tier: 0 | 1 | 2,
) {
  const ceiling = phone ? [0.95, 1.35, 2][tier] : [1, 1.45, 2][tier];
  const pixels = phone
    ? [450000, 800000, 1350000][tier]
    : [1900000, 3200000, 5200000][tier];
  return Math.min(
    dpr,
    ceiling,
    Math.sqrt(pixels / Math.max(1, width * height)),
  );
}
