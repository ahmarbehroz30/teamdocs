export type Access = 'OWNER' | 'EDITOR' | 'VIEWER' | null;

export function canView(access: Access): boolean {
  return access === 'OWNER' || access === 'EDITOR' || access === 'VIEWER';
}

export function canEdit(access: Access): boolean {
  return access === 'OWNER' || access === 'EDITOR';
}

export function canShare(access: Access): boolean {
  return access === 'OWNER';
}

export function canDelete(access: Access): boolean {
  return access === 'OWNER';
}
