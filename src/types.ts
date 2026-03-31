export enum TaskStatus {
  IDLE = 'IDLE',
  QUEUED = 'QUEUED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface Agent {
  id: string;
  name: string;
  specialty: string;
  status: 'online' | 'busy' | 'offline';
  avatar: string;
}

export interface SchematicTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  agentId?: string;
  createdAt: number;
  output?: string; // This will store the generated LISP or instructions
  steps?: string[];
}
