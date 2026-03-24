import { join } from 'node:path';
import { fileExists, readFile } from '../utils/fs.js';
import type { IDetector } from './detector.interface.js';
import type { DetectionResult } from '../types/detection.js';

export class PythonDetector implements IDetector {
  readonly name = 'Python';
  readonly priority = 9;

  async detect(projectDir: string): Promise<DetectionResult | null> {
    const hasRequirements = fileExists(join(projectDir, 'requirements.txt'));
    const hasPyproject = fileExists(join(projectDir, 'pyproject.toml'));
    const hasPipfile = fileExists(join(projectDir, 'Pipfile'));
    const hasSetup = fileExists(join(projectDir, 'setup.py'));

    if (!hasRequirements && !hasPyproject && !hasPipfile && !hasSetup) return null;

    const pm = hasPipfile ? 'pipenv' : hasPyproject ? 'pip' : 'pip';
    const installCmd = hasPipfile ? 'pipenv install' : hasPyproject ? 'pip install -e .' : 'pip install -r requirements.txt';

    const services: DetectionResult['services'] = [];

    // Check requirements for database deps
    if (hasRequirements) {
      const reqs = readFile(join(projectDir, 'requirements.txt'));
      if (reqs.includes('psycopg') || reqs.includes('sqlalchemy') || reqs.includes('django')) {
        services.push({ name: 'postgres', image: 'postgres', port: 5432,
          env: { POSTGRES_DB: 'devup', POSTGRES_USER: 'dev', POSTGRES_PASSWORD: 'dev' } });
      }
      if (reqs.includes('redis') || reqs.includes('celery')) {
        services.push({ name: 'redis', image: 'redis', port: 6379 });
      }
      if (reqs.includes('pymongo') || reqs.includes('motor')) {
        services.push({ name: 'mongo', image: 'mongo', port: 27017 });
      }
    }

    return {
      stack: 'python',
      packageManager: pm,
      installCommand: installCmd,
      startCommand: fileExists(join(projectDir, 'manage.py')) ? 'python manage.py runserver' : undefined,
      services,
      envFiles: fileExists(join(projectDir, '.env.example')) && !fileExists(join(projectDir, '.env'))
        ? [{ from: '.env.example', to: '.env' }] : [],
    };
  }
}
