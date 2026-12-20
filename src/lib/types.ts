export type ShareRole = 'EDITOR' | 'VIEWER';

export type Access = 'OWNER' | ShareRole | null;

export type Role = 'OWNER' | ShareRole;

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Share {
  id: string;
  documentId: string;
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
  access: Role;
  owner: User;
  shares: Share[];
}

export interface DocumentListResult {
  owned: DocSummary[];
  shared: DocSummary[];
}

export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';

export type ToastTone = 'default' | 'success' | 'danger';

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}
