import { log } from '../utils/logger.js';
import { runSilent, commandExists } from '../utils/shell.js';
import { isPortAvailable } from '../utils/port.js';
import type { ServiceRequirement } from '../types/detection.js';
import type { ServiceInfo } from '../types/service.js';

const CONTAINER_PREFIX = 'devup';

function containerName(service: string): string {
  return `${CONTAINER_PREFIX}-${service}`;
}

export async function startService(svc: ServiceRequirement): Promise<boolean> {
  const name = containerName(svc.name);
  const spinner = log.spinner(`Starting ${svc.name}...`);

  // Check if already running
  const running = await runSilent('docker', ['inspect', '--format', '{{.State.Running}}', name]);
  if (running.ok && running.stdout.trim() === 'true') {
    spinner.succeed(`${svc.name} already running on port ${svc.port}`);
    return true;
  }

  // Check port
  const portFree = await isPortAvailable(svc.port);
  if (!portFree) {
    // Maybe our container exists but is stopped
    const exists = await runSilent('docker', ['inspect', name]);
    if (exists.ok) {
      await runSilent('docker', ['start', name]);
      spinner.succeed(`${svc.name} restarted on port ${svc.port}`);
      return true;
    }
    spinner.fail(`Port ${svc.port} is in use. Cannot start ${svc.name}.`);
    return false;
  }

  // Remove old stopped container if exists
  await runSilent('docker', ['rm', '-f', name]);

  // Build docker run args
  const args = ['run', '-d', '--name', name, '-p', `${svc.port}:${svc.port}`];

  if (svc.env) {
    for (const [k, v] of Object.entries(svc.env)) {
      args.push('-e', `${k}=${v}`);
    }
  }

  if (svc.volumes) {
    for (const vol of svc.volumes) {
      args.push('-v', vol);
    }
  }

  args.push(svc.image);

  const result = await runSilent('docker', args);
  if (!result.ok) {
    spinner.fail(`Failed to start ${svc.name}: ${result.stderr}`);
    return false;
  }

  // Wait for health
  const healthy = await waitForPort(svc.port, 30);
  if (healthy) {
    spinner.succeed(`${svc.name} running on port ${svc.port}`);
  } else {
    spinner.warn(`${svc.name} started but port ${svc.port} not responding yet`);
  }

  return true;
}

export async function stopService(name: string): Promise<void> {
  const cname = containerName(name);
  const spinner = log.spinner(`Stopping ${name}...`);
  await runSilent('docker', ['stop', cname]);
  await runSilent('docker', ['rm', cname]);
  spinner.succeed(`${name} stopped`);
}

export async function stopAllServices(): Promise<void> {
  const result = await runSilent('docker', ['ps', '-a', '--filter', `name=${CONTAINER_PREFIX}-`, '--format', '{{.Names}}']);
  if (!result.ok || !result.stdout.trim()) return;

  const containers = result.stdout.trim().split('\n');
  for (const container of containers) {
    await runSilent('docker', ['stop', container]);
    await runSilent('docker', ['rm', container]);
  }
}

export async function getServiceStatus(): Promise<ServiceInfo[]> {
  const result = await runSilent('docker', [
    'ps', '-a', '--filter', `name=${CONTAINER_PREFIX}-`,
    '--format', '{{.Names}}\t{{.Status}}\t{{.Ports}}\t{{.ID}}',
  ]);

  if (!result.ok || !result.stdout.trim()) return [];

  return result.stdout.trim().split('\n').map(line => {
    const [name, status, ports, id] = line.split('\t');
    const isRunning = status?.startsWith('Up');
    const port = ports ? parseInt(ports.match(/\d+(?=->)/)?.[0] ?? '0') : 0;

    return {
      name: name?.replace(`${CONTAINER_PREFIX}-`, '') ?? '',
      status: isRunning ? 'running' : 'stopped',
      port,
      containerId: id,
      containerName: name ?? '',
      uptime: isRunning ? status : undefined,
    };
  });
}

async function waitForPort(port: number, timeoutSec: number): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutSec * 1000) {
    const available = await isPortAvailable(port);
    if (!available) return true; // Port is now occupied = service is listening
    await new Promise(r => setTimeout(r, 500));
  }
  return false;
}

export async function checkDockerAvailable(): Promise<boolean> {
  if (!await commandExists('docker')) return false;
  const result = await runSilent('docker', ['info']);
  return result.ok;
}
