export interface DevUpConfig {
  name?: string;
  version?: number;
  stack?: {
    runtime?: string;
    packageManager?: string;
  };
  services?: Record<string, {
    port?: number;
    version?: string;
    env?: Record<string, string>;
    volumes?: string[];
  }>;
  env?: {
    copy?: Array<{ from: string; to: string }>;
  };
  hooks?: {
    pre_up?: string;
    post_up?: string;
    pre_down?: string;
    post_down?: string;
  };
  projects?: Record<string, { path: string }>;
}

export interface ProjectEntry {
  name: string;
  path: string;
  services: string[];
  startedAt: string;
  containerIds: string[];
}

export interface ProjectRegistry {
  active: string | null;
  projects: Record<string, ProjectEntry>;
}
