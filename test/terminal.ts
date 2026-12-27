// A program in a real pseudo-terminal, for what only a terminal does: what is typed ahead of a question, Ctrl-C, the
// window closed (SIGHUP). Python's pty (no dependency of ours); a computer without python3 skips such a test.

import { spawn, spawnSync } from "node:child_process";

export const hasTerminal = process.platform !== "win32" && spawnSync("python3", ["-I", "-c", "import pty"], { stdio: "ignore" }).status === 0;

/** What the terminal shows goes out, what comes in is typed; the input ended closes the window. */
const DRIVER = `
import os, pty, select, sys
pid, fd = pty.fork()
if pid == 0:
    os.execvp(sys.argv[1], sys.argv[1:])
closed = False
while True:
    r, _, _ = select.select([fd] if closed else [fd, 0], [], [], 60)
    if not r: break
    if fd in r:
        try: d = os.read(fd, 65536)
        except OSError: break
        if not d: break
        os.write(1, d)
    if 0 in r:
        d = os.read(0, 65536)
        if d: os.write(fd, d)
        else:
            closed = True
            os.close(fd)
            break
_, status = os.waitpid(pid, 0)
sys.exit(os.waitstatus_to_exitcode(status) & 255)
`;

export interface Terminal {
  type(keys: string): void;
  /** The window closed. */
  close(): void;
  /** Waits until the terminal shows it (after what was shown when the last one was found); all it showed. */
  shows(what: string | RegExp): Promise<string>;
  ended: Promise<{ code: number | null; text: string }>;
}

export function terminal(argv: string[], o: { cwd: string; env: Record<string, string> }): Terminal {
  const child = spawn("python3", ["-I", "-c", DRIVER, ...argv], { cwd: o.cwd, env: { ...o.env, TERM: "xterm" }, stdio: ["pipe", "pipe", "inherit"] });
  child.stdin.on("error", () => undefined);
  let text = "";
  let from = 0;
  const waiting = new Set<() => void>();
  child.stdout.setEncoding("utf8").on("data", (d: string) => {
    text += d;
    for (const f of [...waiting]) f();
  });
  const ended = new Promise<{ code: number | null; text: string }>((resolve) => child.on("close", (code) => resolve({ code, text })));
  return {
    type: (keys) => void child.stdin.write(keys),
    close: () => void child.stdin.end(),
    ended,
    shows: (what) =>
      new Promise((resolve, reject) => {
        const look = () => {
          const rest = text.slice(from);
          const at = typeof what === "string" ? rest.indexOf(what) : rest.search(what);
          if (at < 0) return;
          from += at + (typeof what === "string" ? what.length : 1);
          waiting.delete(look);
          resolve(text);
        };
        waiting.add(look);
        void ended.then(() => waiting.delete(look) && reject(new Error(`ended without showing ${String(what)}:\n${text}`)));
        look();
      }),
  };
}
