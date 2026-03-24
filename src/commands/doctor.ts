import chalk from 'chalk';
import figures from 'figures';
import { log } from '../utils/logger.js';
import { commandExists } from '../utils/shell.js';
import { checkDockerAvailable } from '../services/service-manager.js';
import { detectAll } from '../detectors/detector-registry.js';

export async function doctorCommand(projectDir: string): Promise<void> {
  log.banner();
  log.header('System Check');

  let allOk = true;

  // Docker
  const dockerOk = await checkDockerAvailable();
  check('Docker', dockerOk, 'Install Docker Desktop: https://docker.com/products/docker-desktop');
  if (!dockerOk) allOk = false;

  // Runtimes
  const runtimes = [
    { name: 'Node.js', cmd: 'node' },
    { name: 'npm', cmd: 'npm' },
    { name: 'Python', cmd: 'python3' },
    { name: 'Go', cmd: 'go' },
    { name: 'Rust/Cargo', cmd: 'cargo' },
    { name: 'Git', cmd: 'git' },
  ];

  for (const rt of runtimes) {
    const exists = await commandExists(rt.cmd);
    check(rt.name, exists);
    if (!exists) allOk = false;
  }

  // Project detection
  log.blank();
  log.header('Project Detection');

  const detections = await detectAll(projectDir);
  if (detections.length === 0) {
    log.warning('No project stack detected in current directory');
  } else {
    for (const d of detections) {
      log.success(`${d.stack}${d.packageManager ? ` (${d.packageManager})` : ''}`);
      if (d.services.length > 0) {
        for (const svc of d.services) {
          log.step(`Needs: ${svc.name} on port ${svc.port}`);
        }
      }
    }
  }

  log.blank();
  if (allOk) {
    log.success(chalk.bold('Everything looks good!'));
  } else {
    log.warning('Some issues found — see above');
  }
  log.blank();
}

function check(name: string, ok: boolean, hint?: string): void {
  if (ok) {
    console.log(`  ${chalk.green(figures.tick)} ${name}`);
  } else {
    console.log(`  ${chalk.red(figures.cross)} ${name}${hint ? chalk.dim(` — ${hint}`) : ''}`);
  }
}
