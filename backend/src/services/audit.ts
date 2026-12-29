import type { PrismaClient } from '@prisma/client';

export interface AuditService {
  log(userId: string, action: string, entity: string, entityId?: string): Promise<void>;
}

export function createAuditService(db: PrismaClient): AuditService {
  return {
    async log(userId, action, entity, entityId) {
      await db.auditLog.create({
        data: { userId, action, entity, entityId: entityId ?? null },
      }).catch((e: unknown) => {
        // Audit failures must never break the main operation
        console.error('[audit] failed to log:', e);
      });
    },
  };
}
