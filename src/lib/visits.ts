/**
 * Visit counting sees only which page was opened. Links carry a round's id
 * (`/play?id=…`), so the query and hash are cut off before anything is sent.
 */
export function pageOnly(url: string): string {
  const { origin, pathname } = new URL(url);
  return origin + pathname;
}
