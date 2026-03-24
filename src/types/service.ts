export interface ServiceConfig {
  name: string;
  image: string;
  tag?: string;
  port: number;
  containerName: string;
  env?: Record<string, string>;
  volumes?: string[];
  healthCheckCmd?: string;
}

export type ServiceStatus = 'running' | 'stopped' | 'starting' | 'error' | 'not_found';

export interface ServiceInfo {
  name: string;
  status: ServiceStatus;
  port: number;
  containerId?: string;
  containerName: string;
  uptime?: string;
}
