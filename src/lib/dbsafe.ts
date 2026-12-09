/**
 * Read-only helpers that never take a page down. If the database is missing or
 * unreachable the page still renders, with an honest empty state instead of a 500.
 */
export async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<{ data: T; ok: boolean }> {
  try {
    return { data: await fn(), ok: true };
  } catch (e) {
    console.error('[db] read failed:', String((e as any)?.message || e).slice(0, 160));
    return { data: fallback, ok: false };
  }
}
