// What lies in a task's folder of the inbox and is not taken yet, in the person's words (spec 141): files named
// otherwise than by the image numbers, taken in the folder's order once nothing more is saved; files whose name gives
// no image number. The menu's What waits and the status say it alike.

import type { InboxState } from "./inboxwait.ts";
import { quietMinutes } from "./inboxsettle.ts";

export function laterWords(t: (key: "ui.wait.later" | "ui.wait.left", params?: Record<string, string | number>) => string, st: InboxState, env?: Record<string, string | undefined>): string {
  const at = st.waitsUntil ? new Date(st.waitsUntil) : undefined;
  const time = at ? `${String(at.getHours()).padStart(2, "0")}:${String(at.getMinutes()).padStart(2, "0")}` : "";
  return [st.waitsUntil ? t("ui.wait.later", { minutes: quietMinutes(env), time }) : "", st.left?.length ? t("ui.wait.left", { files: st.left.join(", ") }) : ""].filter(Boolean).join(" · ");
}

/** Why the files saved for a task are not taken, in the person's words. */
export function problemWords(t: (key: "ui.wait.inbox.ambiguous" | "ui.wait.inbox.unnamed" | "ui.wait.inbox.count", params?: Record<string, string | number>) => string, st: InboxState): string {
  if (st.ambiguous) return t("ui.wait.inbox.ambiguous", { file: st.ambiguous, n: st.ambiguousNumber ?? st.missing[0] ?? "40" });
  const first = st.missing[0] ?? 40;
  // the number padded as a viewer's file names it (__0009.jpg — never __09.jpg)
  return st.problemCode === "inbox.unnamed" ? t("ui.wait.inbox.unnamed") : t("ui.wait.inbox.count", { files: st.lying, n: st.missing.length || st.want, first, padded: String(first).padStart(4, "0") });
}
