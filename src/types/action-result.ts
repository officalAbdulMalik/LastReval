/** What every Server Action returns. `error` is safe to show; details go to the server log. */
export type ActionResult<T> =
  { ok: true; data: T } | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
