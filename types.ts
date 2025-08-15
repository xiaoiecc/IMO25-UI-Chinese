
export enum AgentStatus {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  SELF_IMPROVING = 'SELF-IMPROVING',
  VERIFYING = 'VERIFYING',
  CORRECTING = 'CORRECTING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  TIMED_OUT = 'TIMED_OUT',
}

export interface AgentState {
  id: number;
  status: AgentStatus;
  log: string[];
  iteration: number;
  consecutiveSuccesses: number;
  consecutiveFails: number;
  solution: string | null;
}

export type UpdateStateCallback = (id: number, newState: Partial<AgentState>) => void;

export interface AppConfig {
  numAgents: number;
  timeout: number;
  maxIterations: number;
  requiredSuccesses: number;
  maxErrors: number;
  otherPrompts: string;
}

export interface SummaryReportData {
  totalTime: number;
  successfulAgents: number;
  failedAgents: number;
  timedOutAgents: number;
  successRate: number;
}

export interface Part {
  text: string;
}

export interface Content {
  role: 'user' | 'model';
  parts: Part[];
}
