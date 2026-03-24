import { log } from '../utils/logger.js';
import { stopAllServices } from '../services/service-manager.js';
import { getActiveProject, unregisterProject } from '../core/project-registry.js';
import { loadConfig } from '../core/config-loader.js';
import { run } from '../utils/shell.js';

export async function downCommand(projectDir: string): Promise<void> {
  log.banner();
  log.header('Stopping services');

  const config = loadConfig(projectDir);

  if (config?.hooks?.pre_down) {
    await run('sh', ['-c', config.hooks.pre_down], { cwd: projectDir, stdio: 'inherit' });
  }

  await stopAllServices();

  const active = getActiveProject();
  if (active) unregisterProject(active.path);

  if (config?.hooks?.post_down) {
    await run('sh', ['-c', config.hooks.post_down], { cwd: projectDir, stdio: 'inherit' });
  }

  log.blank();
  log.success('All services stopped');
  log.blank();
}
