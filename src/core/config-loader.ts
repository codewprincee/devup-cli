import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { fileExists, readFile } from '../utils/fs.js';
import type { DevUpConfig } from '../types/config.js';

const CONFIG_FILES = ['devup.yaml', 'devup.yml', '.devup.yaml', '.devup.yml'];

export function loadConfig(projectDir: string): DevUpConfig | null {
  for (const file of CONFIG_FILES) {
    const path = join(projectDir, file);
    if (fileExists(path)) {
      const content = readFile(path);
      return parseYaml(content) as DevUpConfig;
    }
  }
  return null;
}

export function getConfigPath(projectDir: string): string | null {
  for (const file of CONFIG_FILES) {
    if (fileExists(join(projectDir, file))) return join(projectDir, file);
  }
  return null;
}
