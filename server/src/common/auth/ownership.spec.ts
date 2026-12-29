import { ForbiddenException } from '@nestjs/common';
import { assertOwnerOrAdmin, isAdmin } from './ownership';

const owner = {
  userId: 'u-1',
  email: 'a@test.rs',
  role: 'individual',
  sessionId: 's1',
};
const other = {
  userId: 'u-2',
  email: 'b@test.rs',
  role: 'business',
  sessionId: 's1',
};
const admin = {
  userId: 'adm',
  email: 'admin@test.rs',
  role: 'admin',
  sessionId: 's1',
};

describe('assertOwnerOrAdmin', () => {
  it('allows the owner', () => {
    expect(() => assertOwnerOrAdmin(owner, 'u-1')).not.toThrow();
  });

  it('rejects another user with 403', () => {
    expect(() => assertOwnerOrAdmin(other, 'u-1')).toThrow(ForbiddenException);
  });

  it('allows an admin for any owner', () => {
    expect(() => assertOwnerOrAdmin(admin, 'u-1')).not.toThrow();
  });

  it('rejects when the resource has no owner', () => {
    expect(() => assertOwnerOrAdmin(owner, undefined)).toThrow(
      ForbiddenException,
    );
    expect(() => assertOwnerOrAdmin(owner, null)).toThrow(ForbiddenException);
  });

  it('isAdmin only for the admin role', () => {
    expect(isAdmin(admin)).toBe(true);
    expect(isAdmin(owner)).toBe(false);
  });
});
