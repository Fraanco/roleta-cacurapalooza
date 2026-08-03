import { z } from 'zod';

import {
  partyStateSchema,
  type PartyState,
} from '../model/partyState';

export const backupEnvelopeSchema = z
  .object({
    backupVersion: z.literal(1),
    exportedAt: z.string().datetime({ offset: true }),
    state: partyStateSchema,
  })
  .strict();

export type BackupEnvelope = z.infer<typeof backupEnvelopeSchema>;

export const BACKUP_URL_REVOKE_DELAY_MS = 1_000;

export function serializeBackup(
  state: PartyState,
  exportedAt = new Date().toISOString(),
): string {
  const envelope = backupEnvelopeSchema.parse({
    backupVersion: 1,
    exportedAt,
    state,
  });
  return JSON.stringify(envelope, null, 2);
}

export function parseBackup(serialized: string): BackupEnvelope {
  return backupEnvelopeSchema.parse(JSON.parse(serialized));
}

export function markBackupConfirmed(
  state: PartyState,
  confirmedAt = new Date().toISOString(),
): PartyState {
  const validated = partyStateSchema.parse(state);
  return partyStateSchema.parse({
    ...validated,
    exportStatus: {
      confirmedAt,
      completedCount: validated.completedParticipationCount,
    },
  });
}

export function downloadBackupFile(
  state: PartyState,
  exportedAt = new Date().toISOString(),
): void {
  const contents = serializeBackup(state, exportedAt);
  const blobUrl = URL.createObjectURL(
    new Blob([contents], { type: 'application/json;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `cacurapalooza-backup-${exportedAt.slice(0, 10)}.json`;
  link.hidden = true;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), BACKUP_URL_REVOKE_DELAY_MS);
  }
}
