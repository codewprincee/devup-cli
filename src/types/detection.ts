export interface DetectionResult {
  stack: string;
  packageManager?: string;
  version?: string;
  installCommand: string;
  startCommand?: string;
  buildCommand?: string;
  services: ServiceRequirement[];
  envFiles: EnvFileAction[];
}

export interface ServiceRequirement {
  name: string;
  image: string;
  port: number;
  env?: Record<string, string>;
  volumes?: string[];
  healthCheck?: string;
}

export interface EnvFileAction {
  from: string;
  to: string;
}
