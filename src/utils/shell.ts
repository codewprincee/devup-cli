import { execa, type Options } from 'execa';

export async function run(cmd: string, args: string[] = [], options?: Options) {
  return execa(cmd, args, {
    stdio: 'pipe',
    reject: false,
    ...options,
  });
}

export async function runSilent(cmd: string, args: string[] = []) {
  const result = await execa(cmd, args, { stdio: 'pipe', reject: false });
  return {
    ok: result.exitCode === 0,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

export async function commandExists(cmd: string): Promise<boolean> {
  const result = await execa('which', [cmd], { stdio: 'pipe', reject: false });
  return result.exitCode === 0;
}
