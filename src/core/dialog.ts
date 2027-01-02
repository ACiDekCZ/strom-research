// A yes/no question in a window of the operating system. Consents are the
// user's: from inside an agent's session strom cannot tell whether the user or
// the agent typed a command, but a window on the screen is answered by the
// person in front of it — the agent neither sees it nor clicks it. So the user
// never has to leave the conversation for a terminal of their own.

import { spawnSync } from "node:child_process";
import { sayable } from "./nul.ts";
import type { Env } from "./paths.ts";
import { which } from "./which.ts";

export interface DialogText {
  title: string;
  question: string;
  yes: string;
  no: string;
}

/** How long the window waits for an answer before it counts as a no. */
export const WAIT_SECONDS = 300;

/**
 * Windows: the window's owner — an invisible form in the middle of the main screen, on top of all and active — so the
 * question comes up in front and in sight (found on Windows: with no owner it came up off the screen, answered blind).
 */
const WIN_OWNER =
  "Add-Type -AssemblyName System.Windows.Forms, System.Drawing; " +
  "$f = New-Object System.Windows.Forms.Form; $f.TopMost = $true; $f.ShowInTaskbar = $false; $f.StartPosition = 'Manual'; " +
  "$a = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea; $f.Size = New-Object System.Drawing.Size(1, 1); " +
  "$f.Location = New-Object System.Drawing.Point([int]($a.X + $a.Width / 2), [int]($a.Y + $a.Height / 2)); $f.Opacity = 0; " +
  "$f.Show(); $f.Activate(); ";

/** AppleScript string literal. */
function appleString(s: string): string {
  return `"${sayable(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

/**
 * A PowerShell string as an expression on one line: single-quoted pieces, each line end said as [char]10 (CR too as
 * [char]13) — never a literal over several lines: Windows PowerShell 5.1 reading its script from stdin (-Command -)
 * reads it line by line and drops a statement left open at the end without a word, exit 0 (W142-N1, the window to pair
 * the Strom app here never shown); its empty lines kept as they are. Plain ASCII only: every other character (each
 * UTF-16 unit, a control one too) said as [char]0x… — PowerShell 5.1 decodes its stdin by the console's OEM code page
 * (852 on a Czech Windows), so a UTF-8 word came out as "po─Ź├şta─Źi" (W142-N3); ASCII reads the same in every one.
 */
export function psString(s: string): string {
  const quoted = (run: string) => `'${run.replace(/'/gu, "''")}'`;
  const chars = (run: string) => Array.from({ length: run.length }, (_, i) => `[char]0x${run.charCodeAt(i).toString(16).toUpperCase().padStart(4, "0")}`);
  const said = (part: string) => part.split(/([^\x20-\x7E]+)/u).flatMap((run, i) => (i % 2 === 1 ? chars(run) : [quoted(run)]));
  const pieces = s.split(/(\r\n|\n|\r)/u).flatMap((part) => (part === "\r\n" ? ["[char]13", "[char]10"] : part === "\n" ? ["[char]10"] : part === "\r" ? ["[char]13"] : said(part)));
  const used = pieces.filter((p) => p !== "''");
  // a string from the first piece on: [char]10 + [char]10 alone would be a number
  if (!used[0]?.startsWith("'")) used.unshift("''");
  return used.length === 1 ? used[0]! : `(${used.join(" + ")})`;
}

/** The same for a window: it would end its text at a NUL, so the words behind would not be seen. */
const psSaid = (s: string) => psString(sayable(s));

/**
 * Can this computer show a window of the system to ask in? Not with dialogs off (STROM_NO_DIALOG: a test run, a user who
 * wants their consents in a terminal only), nor on Linux without a desktop or a dialog tool — then nothing is said to
 * wait in one (found: strom update --json said a question waited in a window with none shown).
 */
export function canShowDialog(env: Env, platform: NodeJS.Platform = process.platform): boolean {
  if (env.STROM_NO_DIALOG === "1") return false;
  if (platform === "darwin" || platform === "win32") return true;
  return Boolean((env.DISPLAY || env.WAYLAND_DISPLAY) && (which("zenity", env) || which("kdialog", env)));
}

/**
 * The program and arguments of a yes/no window, and how its answer is read: true (yes), false (no, closed, no answer in
 * time). Undefined when this computer has none (Linux without a desktop or a dialog tool). No (Cancel) is the default
 * button and Esc's on every system.
 */
export function yesNoCommand(text: DialogText, platform: NodeJS.Platform, env: Env = {}): { cmd: string; args: string[]; answer: (status: number | null, stdout: string) => boolean | undefined } | undefined {
  if (platform === "darwin") {
    const script =
      `display dialog ${appleString(text.question)} with title ${appleString(text.title)} ` +
      `buttons {${appleString(text.no)}, ${appleString(text.yes)}} default button ${appleString(text.no)} ` +
      `cancel button ${appleString(text.no)} with icon caution giving up after ${WAIT_SECONDS}`;
    return { cmd: "osascript", args: ["-e", script], answer: (status, stdout) => status === 0 && stdout.includes(`button returned:${text.yes}`) && !stdout.includes("gave up:true") };
  }
  if (platform === "win32") {
    const ps = `${WIN_OWNER}$r = [System.Windows.Forms.MessageBox]::Show($f, ${psSaid(text.question)}, ${psSaid(text.title)}, 'YesNo', 'Warning', 'Button2'); $f.Dispose(); Write-Output $r`;
    return { cmd: "powershell.exe", args: ["-NoProfile", "-NonInteractive", "-Command", ps], answer: (status, stdout) => (status !== 0 ? undefined : stdout.trim() === "Yes") };
  }
  // Linux and others: only with a desktop and a dialog tool.
  if (!env.DISPLAY && !env.WAYLAND_DISPLAY) return undefined;
  if (which("zenity", env))
    return { cmd: "zenity", args: ["--question", "--no-markup", "--title", text.title, "--text", text.question, "--ok-label", text.yes, "--cancel-label", text.no, "--timeout", String(WAIT_SECONDS)].map(sayable), answer: (status) => status === 0 };
  if (which("kdialog", env)) return { cmd: "kdialog", args: ["--title", text.title, "--yesno", text.question, "--yes-label", text.yes, "--no-label", text.no].map(sayable), answer: (status) => status === 0 };
  return undefined;
}

/**
 * Ask in a window: true (yes), false (no, closed or no answer in time), or
 * undefined when this computer cannot show one (no desktop, no dialog tool).
 */
export function systemDialog(text: DialogText, env: Env, platform: NodeJS.Platform = process.platform): boolean | undefined {
  // A test run, or a user who wants their consents in a terminal only.
  if (env.STROM_NO_DIALOG === "1") return undefined;
  const command = yesNoCommand(text, platform, env);
  if (!command) return undefined;
  const r = spawnSync(command.cmd, command.args, { encoding: "utf8", timeout: (WAIT_SECONDS + 10) * 1000, windowsHide: false, env: env as NodeJS.ProcessEnv });
  if (r.error) return undefined;
  return command.answer(r.status, r.stdout);
}

/** A question with choices: the main one first, at most two, besides `later` (nothing decided). */
export interface ChoiceText {
  title: string;
  question: string;
  choices: { key: string; label: string }[];
  /** The button that decides nothing (Esc, closing the window and no answer in time do the same). */
  later: string;
  /** Windows (its buttons are Yes, No, Cancel): the line that says which is which. */
  keys?: string;
}

/**
 * The program and arguments of a window with choices: the first choice — the recommended one — is the button Enter
 * presses; Esc (and closing the window) presses `later`. macOS: three buttons, the recommended one the default, `later`
 * the cancel button; Windows: Yes / No / Cancel (Yes the default, Cancel Esc's), said in the text which is which;
 * Linux: zenity's OK (the default) with the second choice an extra button and `later` its cancel, kdialog's Yes / No /
 * Cancel with their labels (Yes the default).
 */
export function choiceCommand(text: ChoiceText, platform: NodeJS.Platform, env: Env = {}): { cmd: string; args: string[] } | undefined {
  const [first, second] = text.choices;
  if (!first) return undefined;
  if (platform === "darwin") {
    const buttons = [text.later, ...(second ? [second.label] : []), first.label].map(appleString).join(", ");
    const script =
      `display dialog ${appleString(text.question)} with title ${appleString(text.title)} buttons {${buttons}} ` +
      `default button ${appleString(first.label)} cancel button ${appleString(text.later)} with icon caution giving up after ${WAIT_SECONDS}`;
    return { cmd: "osascript", args: ["-e", script] };
  }
  if (platform === "win32") {
    const q = text.keys ? `${text.question}\n\n${text.keys}` : text.question;
    const ps = `${WIN_OWNER}$r = [System.Windows.Forms.MessageBox]::Show($f, ${psSaid(q)}, ${psSaid(text.title)}, '${second ? "YesNoCancel" : "OKCancel"}', 'Warning', 'Button1'); $f.Dispose(); Write-Output $r`;
    return { cmd: "powershell.exe", args: ["-NoProfile", "-NonInteractive", "-Command", ps] };
  }
  if (which("zenity", env)) return { cmd: "zenity", args: ["--question", "--no-markup", "--title", text.title, "--text", text.question, "--ok-label", first.label, "--cancel-label", text.later, ...(second ? ["--extra-button", second.label] : []), "--timeout", String(WAIT_SECONDS)].map(sayable) };
  if (which("kdialog", env))
    return second
      ? { cmd: "kdialog", args: ["--title", text.title, "--yesnocancel", text.question, "--yes-label", first.label, "--no-label", second.label, "--cancel-label", text.later].map(sayable) }
      : { cmd: "kdialog", args: ["--title", text.title, "--yesno", text.question, "--yes-label", first.label, "--no-label", text.later].map(sayable) };
  return undefined;
}

/**
 * Ask in a window with choices: the key of the choice made; null when none was — later, Esc, the window closed, no
 * answer in time (none of them is an answer: nothing is decided); undefined when this computer cannot show one.
 * Enter takes the first choice, the recommended one (choiceCommand).
 */
export function systemChoice(text: ChoiceText, env: Env, platform: NodeJS.Platform = process.platform): string | null | undefined {
  if (env.STROM_NO_DIALOG === "1") return undefined;
  const [first, second] = text.choices;
  if (!first) return undefined;
  const run = (cmd: string, args: string[]) =>
    spawnSync(cmd, args, { encoding: "utf8", timeout: (WAIT_SECONDS + 10) * 1000, windowsHide: false, env: env as NodeJS.ProcessEnv });
  const timedOut = (e: Error | undefined) => (e as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT";
  const byLabel = (label: string) => text.choices.find((c) => c.label === label)?.key ?? null;
  if (platform !== "darwin" && platform !== "win32" && !env.DISPLAY && !env.WAYLAND_DISPLAY) return undefined;
  const command = choiceCommand(text, platform, env);
  if (!command) return undefined;
  if (platform === "darwin") {
    const r = run(command.cmd, command.args);
    if (r.error) return timedOut(r.error) ? null : undefined;
    // the cancel button (Esc) ends with an error (-128): nothing chosen
    if (r.status !== 0 || r.stdout.includes("gave up:true")) return null;
    const m = /button returned:(.*?)(?:, gave up:\w+)?\s*$/su.exec(r.stdout);
    return m ? byLabel(m[1]!) : null;
  }
  const r = run(command.cmd, command.args);
  if (r.error) return timedOut(r.error) ? null : undefined;
  if (platform === "win32") {
    if (r.status !== 0) return undefined;
    const a = r.stdout.trim();
    return a === "Yes" || a === "OK" ? first.key : a === "No" && second ? second.key : null;
  }
  if (command.cmd === "zenity") {
    if (r.status === 0) return first.key;
    // the extra button: its label on stdout; later, Esc or no answer in time (5): nothing
    return second && r.stdout.trim() === second.label ? second.key : null;
  }
  return r.status === 0 ? first.key : r.status === 1 && second ? second.key : null;
}

/**
 * Say something in a window (one button): what a link from the Strom app could not do, with no terminal to say it
 * in. False when this computer cannot show one.
 */
export function systemNotice(title: string, message: string, ok: string, env: Env, platform: NodeJS.Platform = process.platform): boolean {
  const c = noticeCommand(title, message, ok, env, platform);
  if (!c) return false;
  const r = spawnSync(c.cmd, c.args, { encoding: "utf8", timeout: (WAIT_SECONDS + 10) * 1000, windowsHide: false, env: env as NodeJS.ProcessEnv });
  return !r.error && (platform !== "win32" || r.status === 0);
}

/**
 * The command that shows a notice with one button (the system's own window: osascript, PowerShell, zenity or kdialog),
 * gone by itself after `seconds` where the system can say so — none where no window can be shown (STROM_NO_DIALOG, a
 * Linux without a display or a tool). Spawned without waiting by a server that must go on answering (the bridge's
 * code to pair the Strom app here), killed when what it says no longer holds.
 */
export function noticeCommand(title: string, message: string, ok: string, env: Env, platform: NodeJS.Platform = process.platform, seconds: number = WAIT_SECONDS): { cmd: string; args: string[] } | undefined {
  if (env.STROM_NO_DIALOG === "1") return undefined;
  if (platform === "darwin") return { cmd: "osascript", args: ["-e", `display dialog ${appleString(message)} with title ${appleString(title)} buttons {${appleString(ok)}} default button ${appleString(ok)} with icon note giving up after ${seconds}`] };
  if (platform === "win32") return { cmd: "powershell.exe", args: ["-NoProfile", "-NonInteractive", "-Command", `${WIN_OWNER}[void][System.Windows.Forms.MessageBox]::Show($f, ${psSaid(message)}, ${psSaid(title)}, 'OK', 'Information'); $f.Dispose()`] };
  if (!env.DISPLAY && !env.WAYLAND_DISPLAY) return undefined;
  if (which("zenity", env)) return { cmd: "zenity", args: ["--info", "--title", title, "--text", message, "--timeout", String(seconds)].map(sayable) };
  if (which("kdialog", env)) return { cmd: "kdialog", args: ["--title", title, "--msgbox", message].map(sayable) };
  return undefined;
}

/** What the window's PowerShell says once its window was shown and closed (never said: no window was shown). */
export const NOTICE_CLOSED = "strom:notice-closed";

/**
 * The script of a notice for PowerShell's stdin (-Command -): one line — its words on it as expressions (psString) —
 * ended by an empty line (what makes PowerShell 5.1 run what it read); NOTICE_CLOSED said only after the window was
 * closed, nothing after an error (exit 1). Windows' MessageBox has one button of its own, OK in the system's language
 * (it takes no other words): the button's word is never said in the message. `dry` (a test of the script itself):
 * the codes of the message's characters written out where the window would be (what PowerShell read, whatever the
 * console's code pages).
 */
export function winNoticeScript(title: string, message: string, dry = false): string {
  const show = dry ? "Write-Output ((@($m.ToCharArray()) | ForEach-Object { [int]$_ }) -join ',')" : `${WIN_OWNER}[void][System.Windows.Forms.MessageBox]::Show($f, $m, $t, 'OK', 'Information'); $f.Dispose()`;
  return `try { $m = ${psSaid(message)}; $t = ${psSaid(title)}; ${show}; Write-Output '${NOTICE_CLOSED}' } catch { exit 1 }\n\n`;
}

/**
 * A notice whose words reach the window by its standard input, never its arguments (anything running as the person
 * may read a process's arguments: the code to pair the Strom app here is the window's alone) — osascript and
 * PowerShell read their script there, zenity its text; none elsewhere (STROM_NO_DIALOG, no display, kdialog only).
 * `closed`: what its output says once the window was shown and closed (Windows) — its end without it: none was shown.
 * `closedAt0`: its end with status 0 says the window was shown and closed by its button (osascript after its button or
 * at the end of its time; zenity after its OK) — any other end says nothing (zenity's window closed by Esc or its X ends
 * 1, as zenity does when it cannot show one).
 */
export function noticeByInput(title: string, message: string, ok: string, env: Env, platform: NodeJS.Platform = process.platform, seconds: number = WAIT_SECONDS): { cmd: string; args: string[]; input: string; closed?: string; closedAt0?: true } | undefined {
  if (env.STROM_NO_DIALOG === "1") return undefined;
  if (platform === "darwin") return { cmd: "osascript", args: [], input: `display dialog ${appleString(message)} with title ${appleString(title)} buttons {${appleString(ok)}} default button ${appleString(ok)} with icon note giving up after ${seconds}\n`, closedAt0: true };
  if (platform === "win32") return { cmd: "powershell.exe", args: ["-NoProfile", "-NonInteractive", "-Command", "-"], input: winNoticeScript(title, message), closed: NOTICE_CLOSED };
  if (!env.DISPLAY && !env.WAYLAND_DISPLAY) return undefined;
  if (which("zenity", env)) return { cmd: "zenity", args: ["--text-info", "--title", title, "--ok-label", ok, "--timeout", String(seconds)].map(sayable), input: `${message}\n`, closedAt0: true };
  return undefined;
}
