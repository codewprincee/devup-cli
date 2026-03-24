import type { DetectionResult } from '../types/detection.js';

export interface IDetector {
  readonly name: string;
  readonly priority: number;
  detect(projectDir: string): Promise<DetectionResult | null>;
}
