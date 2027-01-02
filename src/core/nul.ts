// A NUL (U+0000) in a text. The data may hold one (a file of another program, a send of the Strom app): it stays there
// as it came. No system takes it in an argument of a program or in the environment, and git in no message of a commit:
// what is said there says its picture instead (␀) — the value kept in the data is never changed by it.

/** A text as an argument of a program, a value of its environment or the message of a commit can say it. */
export function sayable(text: string): string {
  return text.includes("\0") ? text.replaceAll("\0", "\u2400") : text;
}

/** How deep a body sent to the bridge may be nested: far more than anything the Strom app sends (single digits). */
export const BODY_DEPTH_MAX = 100;

/** Whether a body is nested deeper than that: looked at without recursion (200 000 deep ran out of the stack: 500). */
export function tooDeep(body: unknown): boolean {
  let level: unknown[] = [body];
  for (let depth = 0; level.length; depth++) {
    const inside = level.filter((v): v is object => !!v && typeof v === "object");
    if (inside.length && depth >= BODY_DEPTH_MAX) return true;
    level = inside.flatMap((v): unknown[] => Object.values(v));
  }
  return false;
}

/** Whether any text of a value (its keys, whatever it holds inside) has a NUL. */
function hasNul(v: unknown): boolean {
  if (typeof v === "string") return v.includes("\0");
  if (Array.isArray(v)) return v.some(hasNul);
  return !!v && typeof v === "object" && Object.entries(v).some(([k, x]) => k.includes("\0") || hasNul(x));
}

/** Why a body, parsed, may not be taken whatever its route: nested too deep, or a NUL in a text of it; none: undefined. */
export function unfitBody(body: unknown): string | undefined {
  if (tooDeep(body)) return `the body: nested more than ${BODY_DEPTH_MAX} deep`;
  return hasNul(body) ? "the body: a text of it has a NUL character (U+0000) — send it without" : undefined;
}
