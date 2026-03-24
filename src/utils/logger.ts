import chalk from 'chalk';
import ora, { type Ora } from 'ora';
import figures from 'figures';

export const log = {
  info: (msg: string) => console.log(chalk.blue(figures.info) + ' ' + msg),
  success: (msg: string) => console.log(chalk.green(figures.tick) + ' ' + msg),
  warning: (msg: string) => console.log(chalk.yellow(figures.warning) + ' ' + msg),
  error: (msg: string) => console.log(chalk.red(figures.cross) + ' ' + msg),
  dim: (msg: string) => console.log(chalk.dim(msg)),

  header: (msg: string) => {
    console.log('');
    console.log(chalk.bold.cyan(`  ${msg}`));
    console.log(chalk.dim('  ' + '─'.repeat(msg.length + 2)));
  },

  step: (msg: string) => console.log(chalk.dim('  →') + ' ' + msg),
  blank: () => console.log(''),

  spinner: (msg: string): Ora => ora({ text: msg, indent: 2 }).start(),

  table: (rows: Array<[string, string]>) => {
    const maxKey = Math.max(...rows.map(r => r[0].length));
    for (const [key, value] of rows) {
      console.log(`  ${chalk.dim(key.padEnd(maxKey))}  ${value}`);
    }
  },

  banner: () => {
    console.log('');
    console.log(chalk.bold.cyan('  ⚡ DevUp'));
    console.log(chalk.dim('  One command to set up your dev environment'));
    console.log('');
  },
};
