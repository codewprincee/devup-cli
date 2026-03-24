import { join } from 'node:path';
import { fileExists } from '../utils/fs.js';
import type { IDetector } from './detector.interface.js';
import type { DetectionResult } from '../types/detection.js';

export class RustDetector implements IDetector {
  readonly name = 'Rust';
  readonly priority = 8;

  async detect(projectDir: string): Promise<DetectionResult | null> {
    if (!fileExists(join(projectDir, 'Cargo.toml'))) return null;

    return {
      stack: 'rust',
      packageManager: 'cargo',
      installCommand: 'cargo build',
      startCommand: 'cargo run',
      buildCommand: 'cargo build --release',
      services: [],
      envFiles: fileExists(join(projectDir, '.env.example')) && !fileExists(join(projectDir, '.env'))
        ? [{ from: '.env.example', to: '.env' }] : [],
    };
  }
}
