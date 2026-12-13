// `node:crypto`, `node:timers` and Web Crypto are shared by every `vm` realm in
// a process (e.g. each Jest test file), and every realm patches them again. Each
// patch remembers what it replaced so the next one replaces it instead of
// wrapping it, which would keep every earlier realm alive.
const UNPATCHED = Symbol.for('next.unpatched-function')

export function unpatched<T>(fn: T): T {
  // `Object()` because the edge runtime has no timers to look at.
  return Reflect.get(Object(fn), UNPATCHED) ?? fn
}

export function markPatched(patched: Function, original: Function): void {
  Object.defineProperty(patched, UNPATCHED, { value: original })
}
