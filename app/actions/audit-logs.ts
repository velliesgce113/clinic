import db from '@/lib/db';

export async function createAuditLog({
  userId,
  recordId,
  action,
  model,
  details,
}: {
  userId: string;
  recordId: string;
  action: string;
  model: string;
  details?: string;
}) {
  return db.auditLog.create({
    data: {
      user_id: String(userId),
      record_id: String(recordId),
      action,
      model,
      details,
    },
  });
}
