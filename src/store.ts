import { demo, type Base } from "./demo.js";
export type Issue = Record<string, string>;
export type State = { schema: 1; base: Base; issues: Issue[] };
export const initial = (): State => ({ schema: 1, base: demo(), issues: [] });
const db = new Promise<IDBDatabase>((resolve, reject) => {
  const req = indexedDB.open("quality-intelligence", 1);
  req.onupgradeneeded = () => req.result.createObjectStore("local");
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
export async function access(next?: State | null) {
  const database = await db;
  return new Promise<State | undefined>((resolve, reject) => {
    const tx = database.transaction(
      "local",
      next === undefined ? "readonly" : "readwrite",
    );
    const store = tx.objectStore("local");
    const request =
      next === undefined
        ? store.get("state")
        : next === null
          ? store.clear()
          : store.put(next, "state");
    tx.oncomplete = () =>
      resolve(next === undefined ? request.result : undefined);
    tx.onabort = () => reject(tx.error);
  });
}
