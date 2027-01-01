// A NUL (U+0000) in a text. The data may hold one (a file of another program, a send of the Strom app): it stays there
// as it came. No system takes it in an argument of a program or in the environment, and git in no message of a commit:
// what is said there says its picture instead (␀) — the value kept in the data is never changed by it.

/** A text as an argument of a program, a value of its environment or the message of a commit can say it. */
export function sayable(text: string): string {
  return text.includes("\0") ? text.replaceAll("\0", "\u2400") : text;
}
