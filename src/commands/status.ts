import chalk from 'chalk';
import Table from 'cli-table3';
import { log } from '../utils/logger.js';
import { getServiceStatus } from '../services/service-manager.js';
import { getActiveProject } from '../core/project-registry.js';

export async function statusCommand(): Promise<void> {
  log.banner();

  const active = getActiveProject();
  if (active) {
    log.info(`Active project: ${chalk.bold(active.name)} (${active.path})`);
  }

  const services = await getServiceStatus();

  if (services.length === 0) {
    log.dim('  No devup services running');
    log.blank();
    return;
  }

  const table = new Table({
    head: ['Service', 'Status', 'Port', 'Uptime'],
    style: { head: ['cyan'] },
  });

  for (const svc of services) {
    const statusIcon = svc.status === 'running'
      ? chalk.green('● running')
      : chalk.red('● stopped');

    table.push([svc.name, statusIcon, svc.port || '-', svc.uptime || '-']);
  }

  console.log(table.toString());
  log.blank();
}
