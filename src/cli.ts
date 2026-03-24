import { Command } from 'commander';
import { upCommand } from './commands/up.js';
import { downCommand } from './commands/down.js';
import { statusCommand } from './commands/status.js';
import { doctorCommand } from './commands/doctor.js';
import { initCommand } from './commands/init.js';

export function createCLI(): Command {
  const program = new Command();

  program
    .name('devup')
    .version('1.0.0')
    .description('⚡ One command to set up your dev environment');

  program
    .command('up', { isDefault: true })
    .description('Detect stack, install deps, start services')
    .argument('[path]', 'Project directory', process.cwd())
    .action(async (path: string) => {
      await upCommand(path);
    });

  program
    .command('down')
    .description('Stop all services')
    .argument('[path]', 'Project directory', process.cwd())
    .action(async (path: string) => {
      await downCommand(path);
    });

  program
    .command('status')
    .description('Show running services')
    .action(async () => {
      await statusCommand();
    });

  program
    .command('doctor')
    .description('Check system requirements')
    .argument('[path]', 'Project directory', process.cwd())
    .action(async (path: string) => {
      await doctorCommand(path);
    });

  program
    .command('init')
    .description('Create devup.yaml config')
    .argument('[path]', 'Project directory', process.cwd())
    .action(async (path: string) => {
      await initCommand(path);
    });

  return program;
}
