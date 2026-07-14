export interface PageContext {
  title: string;
  url: string;
  selection: string;
  text: string;
}

export interface GetPageContextMessage {
  type: 'GET_PAGE_CONTEXT';
}

export type TaskStatus = 'idle' | 'running' | 'success' | 'error';

export interface TaskLog {
  id: number;
  text: string;
}

export interface MessageResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}
