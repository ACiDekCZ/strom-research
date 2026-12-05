// The Strom app's own code, where its sources are beside this repository (../strom-beta/src, or STROM_APP_SRC): a
// test of what the app reads of a file the research writes runs the app's reader itself, not a copy of it. None
// elsewhere (CI): the test that needs it is skipped.
//
// The app's sources are TypeScript for its bundler: imports end in .js, and types are imported without "type"
// (its bundler drops them). Read here with the types stripped (node:module), a .js import found as its .ts, and
// each name imported that its module has no value of left out.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { registerHooks, stripTypeScriptTypes } from "node:module";

const here = path.dirname(fileURLToPath(import.meta.url));

/** The folder of the app's sources, if they are here. */
export function appSrc(): string | undefined {
  const dir = process.env.STROM_APP_SRC ?? path.resolve(here, "..", "..", "strom-beta", "src");
  return fs.existsSync(path.join(dir, "ged-houses.ts")) ? dir : undefined;
}

const valuesOf = new Map<string, Set<string>>();

/** The names a module of the app exports as values (a const, a function, a class, a re-export). */
function values(file: string): Set<string> {
  const had = valuesOf.get(file);
  if (had) return had;
  const out = new Set<string>();
  valuesOf.set(file, out);
  const src = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  for (const m of src.matchAll(/^export\s+(?:async\s+)?(?:const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/gmu)) out.add(m[1]!);
  for (const m of src.matchAll(/^export\s+\{([^}]*)\}/gmu))
    for (const n of m[1]!.split(",")) {
      const t = n.trim();
      if (t && !t.startsWith("type ")) out.add(t.split(/\s+as\s+/u).pop()!.trim());
    }
  for (const m of src.matchAll(/^export\s+\*\s+from\s+'([^']+)'/gmu)) for (const v of values(path.resolve(path.dirname(file), m[1]!.replace(/\.js$/u, ".ts")))) out.add(v);
  return out;
}

let hooked = false;

/** A module of the app's sources ("ged-houses.ts"), or undefined where they are not here. */
export async function appModule<T>(file: string): Promise<T | undefined> {
  const dir = appSrc();
  if (!dir) return undefined;
  if (!hooked) {
    hooked = true;
    const root = pathToFileURL(dir).href;
    registerHooks({
      resolve(spec, ctx, next) {
        try {
          return next(spec, ctx);
        } catch (e) {
          if (spec.endsWith(".js") && ctx.parentURL?.startsWith(root)) return next(`${spec.slice(0, -3)}.ts`, ctx);
          throw e;
        }
      },
      load(url, ctx, next) {
        if (!url.startsWith(root) || !url.endsWith(".ts")) return next(url, ctx);
        const f = fileURLToPath(url);
        const src = fs.readFileSync(f, "utf8").replace(/import\s+\{([^}]*)\}\s+from\s+'(\.[^']+)'/gu, (_all, names: string, from: string) => {
          const have = values(path.resolve(path.dirname(f), from.replace(/\.js$/u, ".ts")));
          const keep = names
            .split(",")
            .map((n) => n.trim())
            .filter((n) => n && !n.startsWith("type ") && have.has(n.split(/\s+as\s+/u)[0]!.trim()));
          return keep.length ? `import { ${keep.join(", ")} } from '${from}'` : `import '${from}'`;
        });
        return { format: "module", source: stripTypeScriptTypes(src), shortCircuit: true };
      },
    });
  }
  return (await import(pathToFileURL(path.join(dir, file)).href)) as T;
}
