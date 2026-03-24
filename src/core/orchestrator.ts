import { copyFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import chalk from 'chalk';
import { log } from '../utils/logger.js';
import { run } from '../utils/shell.js';
import { detectAll } from '../detectors/detector-registry.js';
import { loadConfig } from './config-loader.js';
import { registerProject } from './project-registry.js';
import { startService, checkDockerAvailable } from '../services/service-manager.js';
import type { DetectionResult, ServiceRequirement } from '../types/detection.js';

export async function orchestrateUp(projectDir: string): Promise<void> {
  log.banner();
  log.header('Detecting project stack');

  // 1. Load config
  const config = loadConfig(projectDir);
  if (config) {
    log.success(`Found devup.yaml${config.name ? ` (${config.name})` : ''}`);
  }

  // 2. Detect stacks
  const detections = await detectAll(projectDir);
  if (detections.length === 0 && !config) {
    log.error('Could not detect project stack. Create a devup.yaml or make sure you have a package.json, Cargo.toml, go.mod, etc.');
    return;
  }

  for (const d of detections) {
    log.success(`Detected: ${chalk.bold(d.stack)}${d.packageManager ? ` (${d.packageManager})` : ''}`);
  }

  // 3. Collect all services
  const allServices: ServiceRequirement[] = [];
  for (const d of detections) {
    allServices.push(...d.services);
  }

  // Merge config services
  if (config?.services) {
    for (const [name, svc] of Object.entries(config.services)) {
      const existing = allServices.find(s => s.name === name);
      if (existing) {
        if (svc.port) existing.port = svc.port;
        if (svc.env) existing.env = { ...existing.env, ...svc.env };
      } else {
        allServices.push({
          name,
          image: name,
          port: svc.port ?? 0,
          env: svc.env,
        });
      }
    }
  }

  // 4. Start services
  if (allServices.length > 0) {
    log.header('Starting services');

    const dockerOk = await checkDockerAvailable();
    if (!dockerOk) {
      log.error('Docker is not running. Please start Docker Desktop and try again.');
      return;
    }

    for (const svc of allServices) {
      await startService(svc);
    }
  }

  // 5. Copy env files
  const envActions = detections.flatMap(d => d.envFiles);
  if (config?.env?.copy) {
    envActions.push(...config.env.copy);
  }

  if (envActions.length > 0) {
    log.header('Environment files');
    for (const action of envActions) {
      const from = join(projectDir, action.from);
      const to = join(projectDir, action.to);
      copyFileSync(from, to);
      log.success(`Copied ${action.from} → ${action.to}`);
    }
  }

  // 6. Run hooks
  if (config?.hooks?.pre_up) {
    log.header('Running pre-up hook');
    await run('sh', ['-c', config.hooks.pre_up], { cwd: projectDir, stdio: 'inherit' });
  }

  // 7. Install dependencies
  const primary = detections[0];
  if (primary) {
    log.header('Installing dependencies');
    const spinner = log.spinner(primary.installCommand);
    const [cmd, ...args] = primary.installCommand.split(' ');
    const result = await run(cmd, args, { cwd: projectDir });
    if (result.exitCode === 0) {
      spinner.succeed('Dependencies installed');
    } else {
      spinner.fail(`Install failed: ${result.stderr?.slice(0, 200)}`);
    }
  }

  // 8. Run hooks
  if (config?.hooks?.post_up) {
    log.header('Running post-up hook');
    await run('sh', ['-c', config.hooks.post_up], { cwd: projectDir, stdio: 'inherit' });
  }

  // 9. Register project
  registerProject({
    name: config?.name ?? basename(projectDir),
    path: projectDir,
    services: allServices.map(s => s.name),
    startedAt: new Date().toISOString(),
    containerIds: [],
  });

  // 10. Summary
  log.blank();
  log.header('Ready! 🚀');

  if (allServices.length > 0) {
    log.blank();
    log.table(allServices.map(s => [s.name, `localhost:${s.port}`]));
  }

  if (primary?.startCommand) {
    log.blank();
    log.info(`Run ${chalk.bold(primary.startCommand)} to start your app`);
  }

  log.blank();
}
