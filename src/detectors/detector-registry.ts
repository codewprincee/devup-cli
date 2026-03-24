import type { IDetector } from './detector.interface.js';
import type { DetectionResult } from '../types/detection.js';
import { NodeDetector } from './node.detector.js';
import { PythonDetector } from './python.detector.js';
import { RustDetector } from './rust.detector.js';
import { GoDetector } from './go.detector.js';
import { DockerDetector } from './docker.detector.js';

const detectors: IDetector[] = [
  new NodeDetector(),
  new PythonDetector(),
  new RustDetector(),
  new GoDetector(),
  new DockerDetector(),
].sort((a, b) => b.priority - a.priority);

export async function detectAll(projectDir: string): Promise<DetectionResult[]> {
  const results: DetectionResult[] = [];

  for (const detector of detectors) {
    const result = await detector.detect(projectDir);
    if (result) results.push(result);
  }

  return results;
}

export function getDetectors(): IDetector[] {
  return detectors;
}
