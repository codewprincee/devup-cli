import { join } from 'node:path';
import { fileExists, readFile } from '../utils/fs.js';
import { parse as parseYaml } from 'yaml';
import type { IDetector } from './detector.interface.js';
import type { DetectionResult, ServiceRequirement } from '../types/detection.js';

export class DockerDetector implements IDetector {
  readonly name = 'Docker Compose';
  readonly priority = 5;

  async detect(projectDir: string): Promise<DetectionResult | null> {
    const composeFiles = [
      'docker-compose.yml', 'docker-compose.yaml',
      'compose.yml', 'compose.yaml',
    ];

    const composeFile = composeFiles.find(f => fileExists(join(projectDir, f)));
    if (!composeFile) return null;

    const content = readFile(join(projectDir, composeFile));
    const compose = parseYaml(content) as { services?: Record<string, ComposeService> };
    if (!compose.services) return null;

    const services: ServiceRequirement[] = [];

    for (const [name, svc] of Object.entries(compose.services)) {
      if (!svc.image) continue;

      const port = this.extractPort(svc);
      if (port) {
        services.push({
          name,
          image: svc.image,
          port,
          env: this.extractEnv(svc),
          volumes: svc.volumes,
        });
      }
    }

    return {
      stack: 'docker',
      installCommand: `docker compose -f ${composeFile} pull`,
      startCommand: `docker compose -f ${composeFile} up -d`,
      services,
      envFiles: [],
    };
  }

  private extractPort(svc: ComposeService): number | undefined {
    if (!svc.ports?.length) return undefined;
    const portStr = String(svc.ports[0]);
    const match = portStr.match(/(\d+):/);
    return match ? parseInt(match[1]) : undefined;
  }

  private extractEnv(svc: ComposeService): Record<string, string> | undefined {
    if (!svc.environment) return undefined;
    if (Array.isArray(svc.environment)) {
      const env: Record<string, string> = {};
      for (const e of svc.environment) {
        const [k, v] = e.split('=');
        if (k && v) env[k] = v;
      }
      return Object.keys(env).length > 0 ? env : undefined;
    }
    return svc.environment as Record<string, string>;
  }
}

interface ComposeService {
  image?: string;
  ports?: string[];
  environment?: string[] | Record<string, string>;
  volumes?: string[];
}
