import { join, basename } from 'node:path';
import { log } from '../utils/logger.js';
import { fileExists, writeFile } from '../utils/fs.js';
import { detectAll } from '../detectors/detector-registry.js';

export async function initCommand(projectDir: string): Promise<void> {
  log.banner();

  const configPath = join(projectDir, 'devup.yaml');
  if (fileExists(configPath)) {
    log.warning('devup.yaml already exists');
    return;
  }

  const detections = await detectAll(projectDir);
  const primary = detections[0];

  let yaml = `name: ${basename(projectDir)}\nversion: 1\n`;

  if (primary) {
    yaml += `\nstack:\n  runtime: ${primary.stack}\n`;
    if (primary.packageManager) yaml += `  package_manager: ${primary.packageManager}\n`;
  }

  if (primary?.services.length) {
    yaml += '\nservices:\n';
    for (const svc of primary.services) {
      yaml += `  ${svc.name}:\n    port: ${svc.port}\n`;
      if (svc.env) {
        yaml += '    env:\n';
        for (const [k, v] of Object.entries(svc.env)) {
          yaml += `      ${k}: "${v}"\n`;
        }
      }
    }
  }

  yaml += `\nenv:\n  copy:\n    - from: .env.example\n      to: .env\n`;
  yaml += `\nhooks:\n  # pre_up: "echo starting"\n  # post_up: "npx prisma migrate dev"\n`;

  writeFile(configPath, yaml);
  log.success('Created devup.yaml');
  log.dim('  Edit it to customize your setup');
  log.blank();
}
