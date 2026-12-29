import { ForbiddenException } from '@nestjs/common';
import { ActiveUserData, UserRole } from 'src/common/entities/user.entity';

export const isAdmin = (user: Pick<ActiveUserData, 'role'>): boolean =>
  user.role === String(UserRole.ADMIN);

/**
 * IDOR guard for user-owned resources: the owner may access it, an admin may
 * access anything. Call it after loading the resource (404 stays 404).
 */
export function assertOwnerOrAdmin(
  user: ActiveUserData,
  ownerId: string | null | undefined,
): void {
  if (isAdmin(user)) {
    return;
  }

  if (!ownerId || ownerId !== user.userId) {
    throw new ForbiddenException('Nemate pristup ovom resursu.');
  }
}
