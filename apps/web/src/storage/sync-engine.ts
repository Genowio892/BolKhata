import { API_REQUEST_TIMEOUT_MS, type OperationLogRepository } from '@bolkhata/core';

export async function runOperationSync(
  opLog: OperationLogRepository, apiBaseUrl: string, getToken: () => string | null, cloudSyncEnabled: boolean
): Promise<{ syncedCount: number; offline: boolean }> {
  if (!cloudSyncEnabled || (typeof navigator !== 'undefined' && !navigator.onLine)) return { syncedCount: 0, offline: true };
  const pending = await opLog.listUnsynced();
  if (pending.length === 0) return { syncedCount: 0, offline: false };
  const token = getToken();
  if (!token) return { syncedCount: 0, offline: true };
  try {
    const res = await fetch(`${apiBaseUrl}/v1/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ops: pending.map((op) => ({ op_id: op.opId, entity_type: op.entityType, entity_id: op.entityId, action: op.action, payload_json: op.payloadJson, timestamp_iso: op.timestampIso })) }),
      signal: AbortSignal.timeout(API_REQUEST_TIMEOUT_MS)
    });
    if (!res.ok) return { syncedCount: 0, offline: true };
    const data = (await res.json()) as { acked_op_ids: string[] };
    await opLog.markSynced(data.acked_op_ids);
    return { syncedCount: data.acked_op_ids.length, offline: false };
  } catch { return { syncedCount: 0, offline: true }; }
}
