import { join } from 'node:path';
import { fileExists } from '../utils/fs.js';
import type { IDetector } from './detector.interface.js';
import type { DetectionResult } from '../types/detection.js';

export class GoDetector implements IDetector {
  readonly name = 'Go';
  readonly priority = 8;

  async detect(projectDir: string): Promise<DetectionResult | null> {
    if (!fileExists(join(projectDir, 'go.mod'))) return null;

    return {
      stack: 'go',
      packageManager: 'go',
      installCommand: 'go mod download',
      startCommand: 'go run .',
      buildCommand: 'go build -o ./bin/app .',
      services: [],
      envFiles: fileExists(join(projectDir, '.env.example')) && !fileExists(join(projectDir, '.env'))
        ? [{ from: '.env.example', to: '.env' }] : [],
    };
  }
}
