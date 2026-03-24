import { DEVUP_DIR, REGISTRY_PATH, readJSON, writeJSON, fileExists } from '../utils/fs.js';
import { mkdirSync } from 'node:fs';
import type { ProjectRegistry, ProjectEntry } from '../types/config.js';

function loadRegistry(): ProjectRegistry {
  if (!fileExists(REGISTRY_PATH)) {
    mkdirSync(DEVUP_DIR, { recursive: true });
    return { active: null, projects: {} };
  }
  return readJSON<ProjectRegistry>(REGISTRY_PATH) ?? { active: null, projects: {} };
}

function saveRegistry(reg: ProjectRegistry): void {
  mkdirSync(DEVUP_DIR, { recursive: true });
  writeJSON(REGISTRY_PATH, reg);
}

export function registerProject(entry: ProjectEntry): void {
  const reg = loadRegistry();
  reg.projects[entry.path] = entry;
  reg.active = entry.path;
  saveRegistry(reg);
}

export function unregisterProject(path: string): void {
  const reg = loadRegistry();
  delete reg.projects[path];
  if (reg.active === path) reg.active = null;
  saveRegistry(reg);
}

export function getActiveProject(): ProjectEntry | null {
  const reg = loadRegistry();
  if (!reg.active) return null;
  return reg.projects[reg.active] ?? null;
}

export function getAllProjects(): ProjectRegistry {
  return loadRegistry();
}
