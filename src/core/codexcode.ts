// What a call of Codex's browser does, read from its code alone (core/codexhook.ts; spec 213 P1): the pages it opens by an
// address written out, one it goes to by an address strom cannot read (made up from parts, kept from an earlier call),
// the steps that may lead on from the page shown (a click, a key, a value set …), a loop around them. The code is only
// read, never run. What strom does not know is never taken as harmless: a method of the browser no list here names, a
// raw connection to it (cdp), a function kept from an earlier call count as a step to an unknown page.
//
// The names are those of Codex's own description of cua_repl (Target, Tab, cua — the ChatGPT app 26.1218) and of the
// Playwright-like objects of node_repl.

/** What acts on a page and may lead on from it: one a call at an archive, the page unknown after it. */
const STEP_NAMES =
  "click|double_click|dblclick|tap|press|keypress|pressKey|typeText|setValue|paste|performSecondaryAction|check|uncheck|setChecked|selectOption|reload|goBack|goForward|back|forward|drag\\w*|dispatchEvent|submit|requestSubmit";
/** The browser's own download of what a page shows: never strom's save of an image. */
const FETCH_NAMES = "downloadMedia";
/** A request of the code's own, a page's script or the REPL's: one a call at an archive, as a step — the page stays. */
const REQUEST = /(?<![\p{L}\p{M}\p{N}_$])(?:fetch|sendBeacon)\s*\(|(?<![\p{L}\p{M}\p{N}_$])(?:XMLHttpRequest|WebSocket|EventSource)(?![\p{L}\p{M}\p{N}_$])/gu;
/** Written into a page without leading on from it: nothing for a page strom does not know. */
const WRITES = /\.\s*(?:type|fill|clear|pressSequentially|typeText|paste)\s*\(/gu;
/** Before a name: no other name goes on into it (never `\b`: any script). */
const NOT_NAME = "(?<![\\p{L}\\p{M}\\p{N}_$])";
/** After a name: it is called — at once, or through call, apply, bind. */
const CALLED = "\\s*(?:\\(|\\.\\s*(?:call|apply|bind)\\s*\\()";
const ID = "[\\p{L}_$][\\p{L}\\p{M}\\p{N}_$]*";

const STEP = new RegExp(`${NOT_NAME}(?:${STEP_NAMES}|${FETCH_NAMES})${CALLED}`, "gu");
/** Text written into a field, given as it is and with no line sent (no backslash in it): the page stays. */
const STILL_WRITING = new RegExp(`${NOT_NAME}(?:typeText|paste)\\s*\\(\\s*(?:(?:null|\\d+)\\s*,\\s*)?(?:"[^"\\\\\\n]*"|'[^'\\\\\\n]*')\\s*(?:,\\s*\\{[^{}]*\\}\\s*)?\\)`, "gu");
/** A raw connection to the browser: anything at all may go through it. */
const RAW = /(?<![\p{L}\p{M}\p{N}_$])(?:(?:cdp|CDPSession|newCDPSession|capabilities)(?![\p{L}\p{M}\p{N}_$])|(?:goto|createBrowserTab)(?![\p{L}\p{M}\p{N}_$])(?!\s*\())/u;
/** Code made of a text. */
const HIDDEN = /(?<![\p{L}\p{M}\p{N}_$.])(eval)\s*\(|(?<![\p{L}\p{M}\p{N}_$.])new\s+Function\s*\(/gu;
/** What asks of the computer and its windows, of no page. */
const NO_PAGE = new Set(["getApp", "listApps", "listWindows", "getState", "getBrowser", "listBrowsers", "listTabs", "documentation"]);

/** What goes to a page: the call, and which of its arguments is the address. */
const OPENS: readonly { re: RegExp; at: number; /** With no such argument it goes nowhere. */ blank?: true; /** …it shows another tab. */ tab?: true }[] = [
  { re: new RegExp(`${NOT_NAME}(?:goto|navigate|getForUrl)\\s*\\(`, "gu"), at: 0 },
  { re: new RegExp(`${NOT_NAME}createBrowserTab\\s*\\(`, "gu"), at: 1, blank: true },
  { re: new RegExp(`${NOT_NAME}window\\s*\\.\\s*open\\s*\\(`, "gu"), at: 0, blank: true },
  { re: new RegExp(`${NOT_NAME}location\\s*\\.\\s*(?:assign|replace)\\s*\\(`, "gu"), at: 0 },
  { re: new RegExp(`\\.\\s*tabs\\s*\\.\\s*(?:new|open|create)\\s*\\(`, "gu"), at: 0, blank: true },
  { re: new RegExp(`\\.\\s*tabs\\s*\\.\\s*content\\s*\\(`, "gu"), at: 0, blank: true },
  { re: new RegExp(`${NOT_NAME}getTab\\s*\\(`, "gu"), at: 0, tab: true },
];
const LOCATION_SET = new RegExp(`${NOT_NAME}location(?:\\s*\\.\\s*(?:href|pathname|search))?\\s*=(?![=>])`, "gu");

/** The browser's methods that only read, wait, look or move the pointer. */
const READS = new Set(
  (
    "getAXState getScreenshot getAXStateAndScreenshot getState getApp getBrowser getTab createBrowserTab listApps listWindows listBrowsers listTabs documentation " +
    "move scroll selectText hover focus blur close markDeliverable markHandoff highlight bringToFront " +
    "getByRole getByText getByLabel getByPlaceholder getByAltText getByTitle getByTestId locator frameLocator contentFrame frames mainFrame owner first last nth filter and or all count " +
    "innerText innerHTML textContent allInnerTexts allTextContents getAttribute inputValue isVisible isHidden isEnabled isDisabled isChecked isEditable boundingBox ariaSnapshot elementHandle " +
    "screenshot domSnapshot snapshot content title url viewportSize setViewportSize scrollIntoViewIfNeeded wheel mouse keyboard " +
    "waitFor waitForSelector waitForTimeout waitForLoadState waitForURL waitForEvent waitForFunction waitForResponse waitForRequest suggestedFilename path " +
    "evaluate evaluateAll evaluateHandle goto navigate getForUrl selected list get new open create current user openTabs type fill clear pressSequentially " +
    "get_visible_dom get_visible_screenshot consoleLogs logs on once off"
  ).split(" "),
);
/** The language's own methods (a text, a list, a promise …): never the browser's. */
const BUILT_IN = new Set(
  [String, Array, Number, Boolean, Object, Promise, Map, Set, RegExp, Date, JSON, Math, Function, Uint8Array, Symbol]
    .flatMap((o) => [...Object.getOwnPropertyNames(o), ...("prototype" in o && o.prototype ? Object.getOwnPropertyNames(o.prototype) : [])])
    .concat(Object.getOwnPropertyNames(Object.getPrototypeOf(Uint8Array.prototype)), "next", "return"),
);
const STEP_NAME = new RegExp(`^(?:${STEP_NAMES}|${FETCH_NAMES})$`, "u");

/** Code with a name in brackets or behind `?.` written plainly, and no comment within a call: read alone, never run. */
export function plainCode(code: string): string {
  return code
    .replace(/\\u(?:\{([0-9a-f]{1,6})\}|([0-9a-f]{4}))/giu, (all, a?: string, b?: string) => {
      const n = parseInt(a ?? b!, 16);
      return n <= 0x10ffff && /[\p{L}\p{N}_$]/u.test(String.fromCodePoint(n)) ? String.fromCodePoint(n) : all;
    })
    .replace(/\/\*[\s\S]*?\*\//gu, " ")
    .replace(/\?\.\s*(?=[([])/gu, "")
    .replace(/\?\./gu, ".")
    .replace(new RegExp(`\\[\\s*(["'\`])(${ID})\\1\\s*\\]`, "gu"), ".$2");
}

/** Where the bracket opened at `from` closes (the texts in it skipped), else the end of the code. */
function closes(code: string, from: number): number {
  let depth = 0;
  for (let i = from; i < code.length; i++) {
    const c = code[i]!;
    if (c === '"' || c === "'" || c === "`") {
      for (i++; i < code.length && code[i] !== c; i++) if (code[i] === "\\") i++;
    } else if (c === "(" || c === "[" || c === "{") depth++;
    else if ((c === ")" || c === "]" || c === "}") && --depth === 0) return i;
  }
  return code.length;
}

/** The arguments of the call whose bracket opens at `from`. */
function argsOf(code: string, from: number): string[] {
  const end = closes(code, from);
  const out: string[] = [];
  let last = from + 1;
  for (let i = from + 1; i < end; i++) {
    const c = code[i]!;
    if (c === "(" || c === "[" || c === "{") i = closes(code, i);
    else if (c === '"' || c === "'" || c === "`") {
      for (i++; i < end && code[i] !== c; i++) if (code[i] === "\\") i++;
    } else if (c === ",") {
      out.push(code.slice(last, i));
      last = i + 1;
    }
  }
  const rest = code.slice(last, end);
  if (rest.trim() || out.length) out.push(rest);
  return out.map((a) => a.trim());
}

/** An address's start with its whole host written out: `https://host/…`, or the whole text with no path. */
const HOST_WRITTEN = /^https?:\/\/[^\s/?#'"`$\\{}@+]+(?:[/?#]|$)/iu;

/**
 * Whether an address given to a call can be read there: a text with its whole host written out (what goes on after the
 * host may be put together), or a name this same code gives such a text, once.
 */
function written(arg: string, code: string, names = true): boolean {
  const text = /^(["'`])((?:\\.|(?!\1)[^\\])*)\1\s*([\s\S]*)$/u.exec(arg);
  if (text) {
    // nothing more after it, or something put after a host already ended by its slash
    const rest = text[3]!.trim();
    return HOST_WRITTEN.test(text[2]!) && (!rest || (rest.startsWith("+") && /^https?:\/\/[^/?#]+[/?#]/iu.test(text[2]!)));
  }
  // a list of addresses, or an object with one: each of its texts
  if (/^[[{]/u.test(arg)) {
    const parts = argsOf(arg, 0).map((p) => p.replace(new RegExp(`^(?:${ID}|"[^"]*"|'[^']*')\\s*:\\s*`, "u"), ""));
    const given = parts.filter((p) => /^["'`[{]/u.test(p) || new RegExp(`^${ID}$`, "u").test(p));
    return given.length > 0 && given.every((p) => (/^["'`]/u.test(p) && !/^["'`]https?:/iu.test(p) ? false : written(p, code, names)));
  }
  if (!names || !new RegExp(`^${ID}$`, "u").test(arg)) return false;
  const sets = [...code.matchAll(new RegExp(`${NOT_NAME}${arg.replace(/\$/gu, "\\$")}\\s*=(?![=>])\\s*([^;\\n]*)`, "gu"))];
  return sets.length === 1 && written(sets[0]![1]!.trim().replace(/,\s*(?:const|let|var)?\s*[\s\S]*$/u, (m) => (/^,\s*\p{L}/u.test(m) ? "" : m)), code, false);
}

/** The parts of the code that run more than once: the bodies of loops, of what goes over a list, and of functions given a name. */
function repeated(code: string): { from: number; to: number }[] {
  const out: { from: number; to: number }[] = [];
  /** The body that begins at the first sign from `at`: in brackets, else to the end of the statement. */
  const body = (at: number): number => {
    let i = at;
    while (i < code.length && /\s/u.test(code[i]!)) i++;
    if (code[i] === "{") return closes(code, i);
    for (; i < code.length; i++) {
      if ("([{".includes(code[i]!)) i = closes(code, i);
      else if (code[i] === ";" || code[i] === "\n") return i;
    }
    return code.length;
  };
  for (const m of code.matchAll(/(?<![\p{L}\p{M}\p{N}_$.])(for|while|do)(?![\p{L}\p{M}\p{N}_$])(?:\s*await)?/gu)) {
    const at = m.index + m[0].length;
    const head = code.indexOf("(", at);
    out.push({ from: m.index, to: m[1] === "do" || head < 0 ? body(at) : body(closes(code, head) + 1) });
  }
  for (const m of code.matchAll(/(?:\.\s*(?:forEach|map|flatMap|reduce|reduceRight|filter|some|every|from)|(?<![\p{L}\p{M}\p{N}_$])set(?:Interval|Timeout))\s*\(/gu)) {
    // (a locator's filter({ hasText }) goes over nothing)
    if (/filter\s*\($/u.test(m[0]) && code[m.index + m[0].length] === "{") continue;
    out.push({ from: m.index, to: closes(code, m.index + m[0].length - 1) });
  }
  for (const f of named(code)) out.push(f);
  return out;
}

/** The functions the code gives a name: the name and where the body is. */
function named(code: string): { name: string; from: number; to: number }[] {
  const out: { name: string; from: number; to: number }[] = [];
  const arrow = new RegExp(`${NOT_NAME}(${ID})\\s*[=:]\\s*(?:async\\s*)?(?:function\\s*\\*?\\s*(?:${ID})?\\s*\\([^()]*\\)|\\([^()]*\\)\\s*=>|${ID}\\s*=>)\\s*`, "gu");
  const plain = new RegExp(`${NOT_NAME}function\\s*\\*?\\s*(${ID})\\s*\\([^()]*\\)\\s*`, "gu");
  for (const re of [arrow, plain])
    for (const m of code.matchAll(re)) {
      const at = m.index + m[0].length;
      let to = code[at] === "{" ? closes(code, at) : at;
      if (code[at] !== "{") for (; to < code.length && !";\n,)}]".includes(code[to]!); to++) if ("([{".includes(code[to]!)) to = closes(code, to);
      out.push({ name: m[1]!, from: m.index, to });
    }
  return out;
}

/** What strom keeps of the names an agent's session gave things in Codex's lasting JavaScript session. */
export interface CodexNames {
  /** Tabs of the browser. */
  tabs?: string[];
  /** Apps of the computer (computer use: neither watched nor recorded). */
  apps?: string[];
  /** Functions that go on from a page. */
  steps?: string[];
}

export interface CodexDoes {
  /** Works with the browser at all. */
  browser: boolean;
  /** Calls that open a page (or a list of them), each by an address written out or not. */
  opens: number;
  /** …the last thing done is one whose address is written out: the page after the call is known. */
  opensWritten: boolean;
  /** That address, as the code gives it to the call. */
  page?: string;
  /** Goes to a page whose address strom cannot read. */
  unnamed: boolean;
  /** Turns to another tab of the browser: whose page, only its answer says. */
  turns: boolean;
  /** Steps from the page shown, downloads among them (letters written with no line sent are none). */
  steps: number;
  /** Requests of the code's own. */
  requests: number;
  /** Something that opens or steps runs more than once (a loop, a list, a function with a name). */
  loop: boolean;
  /** What strom does not know of the browser: its method's name, or the raw connection. */
  unknown?: string;
  /** The page after the call is not known: a step, an address not readable, something unknown. */
  leads: boolean;
  /** …something of it comes before the first page opened by an address written out: at the page shown now. */
  leadsFirst: boolean;
  /** The same of anything done there, letters written and requests too. */
  actsFirst: boolean;
  /** Anything at all of the page shown now, a look too. */
  worksFirst: boolean;
  /** The code read plainly, without what drives other apps. */
  code: string;
  /** The names the code gives, with those known before. */
  names: CodexNames;
}

const union = (a: string[] | undefined, b: string[]): string[] => [...new Set([...b, ...(a ?? [])])].slice(0, 20);

/** The code of a call without what drives other apps (`sky.…`, an app of cua.getApp): computer use strom leaves alone. */
function withoutApps(code: string, known: CodexNames): { code: string; apps: string[] } {
  const bound = [...code.matchAll(new RegExp(`${NOT_NAME}(${ID})\\s*=\\s*(?:await\\s+)?cua\\s*\\.\\s*getApp\\s*\\(`, "gu"))].map((m) => m[1]!);
  const apps = union(known.apps, bound);
  const out = code.replace(new RegExp(`${NOT_NAME}(?<!\\.\\s*)(${ID})(\\s*\\.\\s*${ID}\\s*\\()`, "gu"), (all, root: string, rest: string) =>
    root === "sky" || apps.includes(root) ? `${" ".repeat(root.length)}${rest.replace(/[^\s(]/gu, " ")}` : all,
  );
  return { code: out, apps };
}

/** What a call's code does in the browser (strom's own script taken out of it before: signedsave.ts withoutGiven). */
export function codexDoes(given: string, known: CodexNames = {}): CodexDoes {
  const { code, apps } = withoutApps(plainCode(given), known);
  const tabs = union(known.tabs, [...code.matchAll(new RegExp(`${NOT_NAME}(${ID})\\s*=\\s*(?:await\\s+)?[^;=\\n]{0,80}?\\.\\s*(?:createBrowserTab|getTab|tabs\\s*\\.\\s*(?:new|selected|open|create|get))\\s*\\(`, "gu"))].map((m) => m[1]!));
  const spans = repeated(code);
  const again = (at: number) => spans.some((s) => at > s.from && at < s.to);

  const lead: number[] = [];
  const open: number[] = [];
  let opens = 0;
  let page: { at: number; url: string } | undefined;
  let unnamed = false;
  let turns = false;
  let loop = false;
  for (const o of OPENS)
    for (const m of code.matchAll(o.re)) {
      const from = m.index + m[0].length - 1;
      const arg = argsOf(code, from)[o.at];
      if (o.blank && !arg) continue;
      // (a tab strom's agent already has, by its id: nothing opened)
      if (o.tab && !(arg && /https?:/iu.test(arg))) {
        turns = true;
        continue;
      }
      if (!o.tab) opens++;
      if (again(m.index) && !o.tab) loop = true;
      if (arg && written(arg, code)) {
        open.push(m.index);
        const url = /https?:\/\/[^\s"'`<>\\]+/iu.exec(arg)?.[0];
        if (url && (!page || m.index > page.at)) page = { at: m.index, url };
      } else {
        unnamed = true;
        lead.push(m.index);
      }
    }
  for (const m of code.matchAll(LOCATION_SET)) {
    opens++;
    if (again(m.index)) loop = true;
    if (/href\s*=$|location\s*=$/u.test(m[0]) && written((/^[^;\n]*/u.exec(code.slice(m.index + m[0].length))?.[0] ?? "").replace(/[)}\s]+$/u, "").trim(), code)) open.push(m.index);
    else {
      unnamed = true;
      lead.push(m.index);
    }
  }

  let steps = 0;
  const still = [...code.matchAll(STILL_WRITING)].map((m) => m.index);
  for (const m of code.matchAll(STEP)) {
    if (still.includes(m.index)) continue;
    steps++;
    if (again(m.index)) loop = true;
    lead.push(m.index);
  }
  const asks = [...code.matchAll(REQUEST)].map((m) => m.index);
  if (asks.some(again)) loop = true;
  const writes = [...code.matchAll(WRITES)].map((m) => m.index);
  // a function of an earlier call (or of this one) that goes on from a page
  const mine = named(code).filter((f) => [...lead, ...open].some((at) => at > f.from && at < f.to)).map((f) => f.name);
  const stepping = union(known.steps, mine);
  for (const name of stepping)
    for (const m of code.matchAll(new RegExp(`${NOT_NAME}${name.replace(/\$/gu, "\\$")}\\s*\\(`, "gu"))) {
      steps++;
      loop = true;
      lead.push(m.index);
    }

  let unknown: string | undefined;
  const raw = RAW.exec(code);
  if (raw) {
    unknown = raw[0];
    lead.push(raw.index);
  }
  // a name or a script the code puts together, or keeps from an earlier call: what it does cannot be read
  const hide = (what: string, at: number) => {
    unknown ??= what;
    lead.push(at);
  };
  for (const m of code.matchAll(HIDDEN)) hide(m[1] ?? "Function", m.index);
  const kept = ["cua", "tab", "page", "browser", ...tabs].map((t) => t.replace(/\$/gu, "\\$")).join("|");
  for (const m of code.matchAll(new RegExp(`${NOT_NAME}(${kept})(?:\\s*\\.\\s*playwright)?\\s*\\[(?!\\s*\\d+\\s*\\])`, "gu"))) hide(`${m[1]}[…]`, m.index);
  for (const m of code.matchAll(new RegExp(`${NOT_NAME}evaluate\\w*\\s*\\(`, "gu"))) {
    // (strom's own script taken out leaves its await alone: core/signedsave.ts withoutGiven)
    const arg = (argsOf(code, m.index + m[0].length - 1)[0] ?? "").replace(/^await(?![\p{L}\p{M}\p{N}_$])\s*/u, "");
    const text = /^(["'`])((?:\\.|(?!\1)[^\\])*)\1\s*([\s\S]*)$/u.exec(arg);
    if (text ? !!text[3]!.trim() || (text[1] === "`" && text[2]!.includes("${")) : new RegExp(`^${ID}$`, "u").test(arg) && !new RegExp(`${NOT_NAME}(?:${arg.replace(/\$/gu, "\\$")}\\s*=|function\\s+${arg.replace(/\$/gu, "\\$")})`, "u").test(code)) hide("evaluate", m.index);
  }
  // a method of the browser's own objects no list names (what a script of the page itself calls left aside)
  const own = code.replace(new RegExp(`${NOT_NAME}evaluate\\w*\\s*\\(`, "gu"), (m) => m).split("");
  for (const m of code.matchAll(new RegExp(`${NOT_NAME}evaluate\\w*\\s*\\(`, "gu"))) {
    const from = m.index + m[0].length;
    own.fill(" ", from, closes(code, from - 1));
  }
  const outer = own.join("");
  const roots = new RegExp(`${NOT_NAME}(?<!\\.\\s*)(cua|browser|browsers|tab|tabs|page|agent|${ID}(?:Tab|Page|Browser)${tabs.length ? `|${tabs.map((t) => t.replace(/\$/gu, "\\$")).join("|")}` : ""})((?:\\s*\\.\\s*${ID})+)\\s*\\(`, "gu");
  const chain = [...outer.matchAll(roots)];
  const called = (name: string, at: number) => {
    if (unknown || READS.has(name) || BUILT_IN.has(name) || STEP_NAME.test(name) || (name === "assign" || name === "replace")) return;
    unknown = name;
    lead.push(at);
  };
  const pages = chain.filter((m) => !NO_PAGE.has(m[2]!.split(".").at(-1)!.trim()));
  for (const m of chain) called(m[2]!.split(".").at(-1)!.trim(), m.index);
  if (chain.length) for (const m of outer.matchAll(new RegExp(`\\)\\s*\\.\\s*(${ID})\\s*\\(`, "gu"))) called(m[1]!, m.index);

  const first = open.length ? Math.min(...open) : undefined;
  const lastOpen = open.length ? Math.max(...open) : -1;
  const before = (at: number) => first === undefined || at < first;
  return {
    code,
    browser: pages.length > 0 || opens > 0 || turns || steps > 0 || !!unknown,
    opens,
    opensWritten: open.length > 0 && lead.every((at) => at < lastOpen),
    ...(page ? { page: page.url } : {}),
    unnamed,
    turns,
    steps,
    requests: asks.length,
    loop,
    ...(unknown ? { unknown } : {}),
    leads: lead.length > 0,
    leadsFirst: lead.some(before),
    actsFirst: [...lead, ...writes, ...asks].some(before),
    // (a call that opens a page begins where its own name does: cua.createBrowserTab, tab.goto)
    worksFirst: [...lead, ...writes].some(before) || pages.some((m) => first === undefined || m.index + m[0].length < first),
    names: { ...(tabs.length ? { tabs } : {}), ...(apps.length ? { apps } : {}), ...(stepping.length ? { steps: stepping } : {}) },
  };
}
