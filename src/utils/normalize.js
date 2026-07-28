/**
 * Normalizes a Supabase row object so that both `id` and `_id` are available,
 * and field names remain compatible with the frontend expectations.
 */
export function normalizeRecord(row) {
  if (!row) return row;
  if (Array.isArray(row)) {
    return row.map(normalizeRecord);
  }
  return {
    ...row,
    _id: row.id,
    createdAt: row.created_at || row.createdAt,
    updatedAt: row.updated_at || row.updatedAt,
  };
}
