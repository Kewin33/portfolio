import { api } from '@/lib/api';
import type { Question } from './types';

export const listSchemas = () => api<{ files?: string[] }>('/api/survey/schemas').then((d) => d.files ?? []);

export const loadSchema = (filename: string) =>
  api<Question[]>(`/api/survey/schema?filename=${encodeURIComponent(filename)}`);

export const saveSchema = (body: { filename: string; data: Question[]; oldFilename?: string }) =>
  api<{ file: string }>('/api/survey/schema', { method: 'POST', body });
