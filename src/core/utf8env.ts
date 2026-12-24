// The environment for a program of the system whose answer names a path. macOS's lsof writes a letter with an accent as
// \xc5\xbd unless its locale is UTF-8, and a strom started without LANG (a service, a session in the background) would
// then know no folder with an accent: a bridge taken for another research's, a git at work not seen.

/** This process's environment with a UTF-8 locale (macOS has en_US.UTF-8 always; asked only there). */
export function utf8Env(env: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  return { ...env, LC_ALL: "en_US.UTF-8" };
}
