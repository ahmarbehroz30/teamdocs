export type Role = 'owner' | 'editor' | 'viewer';

export type ShareRole = 'editor' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Share {
  id: string;
  docId: string;
  userId: string;
  email: string;
  name: string;
  role: ShareRole;
  createdAt: string;
}

export interface Doc {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocSummary {
  id: string;
  title: string;
  preview: string;
  ownerId: string;
  owner: User;
  role: Role;
  shareCount: number;
  updatedAt: string;
  createdAt: string;
}

export interface DocDetail {
  doc: Doc;
  role: Role;
  owner: User;
  shares: Share[];
}

export interface DocumentListResult {
  owned: DocSummary[];
  shared: DocSummary[];
}

export interface ApiErrorShape {
  message: string;
  status: number;
}

export class ApiError extends Error implements ApiErrorShape {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export type SaveStatus = 'saved' | 'saving' | 'error' | 'idle';

export type ToastTone = 'default' | 'success' | 'danger';

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}
