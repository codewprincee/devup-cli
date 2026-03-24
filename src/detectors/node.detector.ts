import { join } from 'node:path';
import { fileExists, readFile } from '../utils/fs.js';
import type { IDetector } from './detector.interface.js';
import type { DetectionResult } from '../types/detection.js';

export class NodeDetector implements IDetector {
  readonly name = 'Node.js';
  readonly priority = 10;

  async detect(projectDir: string): Promise<DetectionResult | null> {
    const pkgPath = join(projectDir, 'package.json');
    if (!fileExists(pkgPath)) return null;

    const pkg = JSON.parse(readFile(pkgPath));
    const pm = this.detectPackageManager(projectDir);
    const scripts = pkg.scripts || {};

    return {
      stack: 'node',
      packageManager: pm,
      version: pkg.engines?.node,
      installCommand: this.installCommand(pm),
      startCommand: scripts.dev ? `${pm} run dev` : scripts.start ? `${pm} start` : undefined,
      buildCommand: scripts.build ? `${pm} run build` : undefined,
      services: this.detectServices(pkg),
      envFiles: fileExists(join(projectDir, '.env.example')) && !fileExists(join(projectDir, '.env'))
        ? [{ from: '.env.example', to: '.env' }] : [],
    };
  }

  private detectPackageManager(dir: string): string {
    if (fileExists(join(dir, 'bun.lockb')) || fileExists(join(dir, 'bun.lock'))) return 'bun';
    if (fileExists(join(dir, 'pnpm-lock.yaml'))) return 'pnpm';
    if (fileExists(join(dir, 'yarn.lock'))) return 'yarn';
    return 'npm';
  }

  private installCommand(pm: string): string {
    return pm === 'bun' ? 'bun install' : `${pm} install`;
  }

  private detectServices(pkg: Record<string, unknown>): DetectionResult['services'] {
    const deps = { ...pkg.dependencies as Record<string, string>, ...pkg.devDependencies as Record<string, string> };
    const services: DetectionResult['services'] = [];

    if (deps['pg'] || deps['postgres'] || deps['@prisma/client'] || deps['typeorm'] || deps['drizzle-orm']) {
      services.push({ name: 'postgres', image: 'postgres', port: 5432,
        env: { POSTGRES_DB: 'devup', POSTGRES_USER: 'dev', POSTGRES_PASSWORD: 'dev' } });
    }
    if (deps['redis'] || deps['ioredis'] || deps['bullmq']) {
      services.push({ name: 'redis', image: 'redis', port: 6379 });
    }
    if (deps['mongodb'] || deps['mongoose'] || deps['mongosh']) {
      services.push({ name: 'mongo', image: 'mongo', port: 27017 });
    }
    if (deps['mysql'] || deps['mysql2']) {
      services.push({ name: 'mysql', image: 'mysql', port: 3306,
        env: { MYSQL_ROOT_PASSWORD: 'dev', MYSQL_DATABASE: 'devup' } });
    }
    if (deps['amqplib'] || deps['amqp-connection-manager']) {
      services.push({ name: 'rabbitmq', image: 'rabbitmq:management', port: 5672 });
    }
    if (deps['@elastic/elasticsearch']) {
      services.push({ name: 'elasticsearch', image: 'elasticsearch:8.15.0', port: 9200,
        env: { 'discovery.type': 'single-node', 'xpack.security.enabled': 'false' } });
    }

    return services;
  }
}
