import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';

export function fileExists(path: string): boolean {
  return existsSync(path);
}

export function readFile(path: string): string {
  return readFileSync(path, 'utf-8');
}

export function writeFile(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, 'utf-8');
}

export function readJSON<T>(path: string): T | null {
  if (!fileExists(path)) return null;
  return JSON.parse(readFile(path)) as T;
}

export function writeJSON(path: string, data: unknown): void {
  writeFile(path, JSON.stringify(data, null, 2));
}

export const DEVUP_DIR = join(homedir(), '.devup');
export const REGISTRY_PATH = join(DEVUP_DIR, 'projects.json');
