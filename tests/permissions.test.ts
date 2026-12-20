import { describe, expect, it } from 'vitest';
import { canDelete, canEdit, canShare, canView, type Access } from '@/lib/permission-rules';

const matrix: Array<[Access, { view: boolean; edit: boolean; share: boolean; del: boolean }]> = [
  ['OWNER', { view: true, edit: true, share: true, del: true }],
  ['EDITOR', { view: true, edit: true, share: false, del: false }],
  ['VIEWER', { view: true, edit: false, share: false, del: false }],
  [null, { view: false, edit: false, share: false, del: false }],
];

describe('permission rules', () => {
  it.each(matrix)('%s gets exactly the expected abilities', (access, expected) => {
    expect({
      view: canView(access),
      edit: canEdit(access),
      share: canShare(access),
      del: canDelete(access),
    }).toEqual(expected);
  });
});
