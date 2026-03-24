import { orchestrateUp } from '../core/orchestrator.js';

export async function upCommand(projectDir: string): Promise<void> {
  await orchestrateUp(projectDir);
}
