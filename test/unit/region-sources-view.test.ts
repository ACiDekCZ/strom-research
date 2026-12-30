// The list of sources of a region as the Strom app reads and changes it (spec 210 K2.1–K2.5), apart from the bridge: the
// addresses, a source on the list already, what each op asks of strom. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { addressWrong, plainAddress, regionSourcesPart, sameAs, sourceAsk, validSources, type SourceAsk } from "../../src/core/regionsourcesview.ts";
import type { HouseRegionSource } from "../../src/core/model.ts";
import type { RegionList } from "../../src/core/regionsources.ts";

const src = (id: string, o: Partial<HouseRegionSource>): HouseRegionSource => ({ id, origin: "research", at: "2026-11-01", kind: "topography", by: "agent", ...o });
const list = (...sources: HouseRegionSource[]): RegionList => ({ id: "g1", origin: "research", at: "2026-11-01", key: "xx-lhotsko", name: "Lhotsko", sources, house: "A0001" }) as RegionList;
const LIST = list(
  src("s1", { what: "Kronika Lhotska", url: "https://kronika.example/lhotsko/", origin: "user", added: "2026-11-02T10:00:00.000Z" }),
  src("s2", { what: "Řád osídlení", url: "https://rad.example/a", opened: "2026-11-03" }),
  src("s3", { what: "Летопись Лхоты", url: "https://pryc.example/", gone: "2026-11-20", why: "neodpovídá" }),
  src("s4", { what: "Vyřazený soupis", by: "hand", off: { at: "2026-11-21", by: "user" } }),
  src("s5", { none: true, kind: "aerial", what: "nikde" }),
);
const part = regionSourcesPart("xx-lhotsko", LIST);
const ask = (body: Record<string, unknown>): SourceAsk => sourceAsk("xx-lhotsko", part, { region: "xx-lhotsko", rev: part.rev, ...body });
const why = (a: SourceAsk) => ("refused" in a ? [a.refused.code, a.refused.reasonCode ?? a.refused.is] : a);

test("an address: a whole http(s) one alone, no name or password, no control character, no other scheme", () => {
  for (const ok of ["https://archiv.example/x?y=1#z", "http://archiv.example", "https://пример.example/лхота", "https://archiv.example/a@b", "https://archiv.example/?mail=a@b"]) assert.equal(addressWrong(ok), undefined, ok);
  for (const no of ["", "archiv.example/x", "ftp://archiv.example", "javascript:alert(1)", "data:text/html,x", "https://", "https:///x", "https://a b.example/", "https://archiv.example/\u0007", "file:///etc/hosts"]) assert.equal(addressWrong(no), "url.scheme", no);
  for (const no of ["https://lhotak:tajne@archiv.example/", "https://lhotak@archiv.example/", "https://@archiv.example/", "https://:x@archiv.example/"]) assert.equal(addressWrong(no), "url.login", no);
  assert.equal(addressWrong(`https://archiv.example/${"a".repeat(2000)}`), "url.long");
  assert.equal(plainAddress("archiv.example/Lhota"), "https://archiv.example/Lhota");
  assert.equal(plainAddress("archive.org, digitised libraries"), undefined);
  assert.equal(plainAddress("https://lhotak:tajne@archiv.example/"), undefined);
});

test("the list: valid, invalid and left out, with what may be changed of each; its rev another with any change", () => {
  assert.deepEqual(part.sources.map((s) => [s.id, s.origin, s.who, !!s.invalid, !!s.dropped, s.can.delete, s.can.text]), [
    ["s1", "person", "research", false, false, true, true],
    ["s2", "found", "research", false, false, false, false],
    ["s3", "found", "research", true, false, false, false],
    ["s4", "found", "person", false, true, false, false],
  ]);
  assert.deepEqual([part.sources[0]!.addedAt, part.sources[1]!.addedAt, part.sources[1]!.openedAt], ["2026-11-02", "2026-11-01", "2026-11-03"]);
  assert.deepEqual(part.missing, [{ kind: "aerial", where: "nikde" }]);
  assert.equal(validSources(part.sources), 2);
  assert.equal(regionSourcesPart("xx-lhotsko", structuredClone(LIST)).rev, part.rev);
  const other = structuredClone(LIST);
  other.sources[1]!.years = "1850";
  assert.notEqual(regionSourcesPart("xx-lhotsko", other).rev, part.rev);
});

test("a source on the list already: at its address however written, or of its kind in its words (diacritics, NFD, Cyrillic)", () => {
  assert.equal(sameAs(part.sources, { url: "http://www.kronika.example/lhotsko" })?.id, "s1");
  assert.equal(sameAs(part.sources, { kind: "topography", text: "RAD  osidleni".normalize("NFD") })?.id, "s2");
  assert.equal(sameAs(part.sources, { kind: "topography", text: "летопись лхоты" })?.id, "s3");
  assert.equal(sameAs(part.sources, { kind: "aerial", text: "Řád osídlení" }), undefined);
});

test("each op of the app: the command, or why not", () => {
  const args = (a: SourceAsk) => ("args" in a ? a.args : a);
  assert.deepEqual(args(ask({ op: "add", kind: "aerial", text: " Letecké\nsnímky ", url: "https://nebe.example/" })), ["house", "sources", "add", "--region=xx-lhotsko", "--kind=aerial", "--what=Letecké snímky", "--url=https://nebe.example/"]);
  assert.deepEqual(args(ask({ op: "add", rev: "x", kind: "aerial", text: "--off", who: "person" })), ["house", "sources", "add", "--region=xx-lhotsko", "--kind=aerial", "--what=--off", "--by=hand"]);
  assert.deepEqual(args(ask({ op: "edit", id: "s1", url: "", years: "" })), ["house", "sources", "edit", "--region=xx-lhotsko", `--rev=${part.rev}`, "--no-url", "--no-years", "--", "s1"]);
  assert.deepEqual(args(ask({ op: "fix", id: "s3", url: "https://nova.example/", years: "1850" })), ["house", "sources", "edit", "--region=xx-lhotsko", `--rev=${part.rev}`, "--url=https://nova.example/", "--years=1850", "--", "s3"]);
  assert.deepEqual(args(ask({ op: "drop", id: "s2" })), ["house", "sources", "mark", "--region=xx-lhotsko", `--rev=${part.rev}`, "--off=", "--", "s2"]);
  assert.deepEqual(args(ask({ op: "restore", id: "s4" })), ["house", "sources", "mark", "--region=xx-lhotsko", `--rev=${part.rev}`, "--on", "--", "s4"]);
  assert.deepEqual(ask({ op: "restore", id: "s1" }), { same: "s1" });
  assert.deepEqual(args(ask({ op: "delete", id: "s1" })), ["house", "sources", "remove", "--region=xx-lhotsko", `--rev=${part.rev}`, "--", "s1"]);

  for (const [body, code, reason] of [
    [{ op: "add", text: "x" }, 400, "kind.missing"],
    [{ op: "add", kind: "jiný", text: "x" }, 400, "kind.missing"],
    [{ op: "add", kind: "aerial", text: " \n" }, 400, "text.empty"],
    [{ op: "add", kind: "aerial", text: "č".repeat(1001) }, 400, "text.long"],
    [{ op: "add", kind: "aerial", text: "x", url: "archiv.example" }, 400, "url.scheme"],
    [{ op: "add", kind: "aerial", text: "x", url: "https://a:b@archiv.example/" }, 400, "url.login"],
    [{ op: "add", kind: "aerial", text: "x", who: "research" }, 400, "url.missing"],
    [{ op: "add", kind: "aerial", text: "x", years: "1".repeat(101) }, 400, "years.long"],
    [{ op: "add", kind: "aerial", text: "x", who: "agent" }, 400, "house.body"],
    [{ op: "add", kind: "aerial", text: "x", extra: "y" }, 400, "house.body"],
    [{ op: "add", kind: "aerial", text: 7 }, 400, "house.body"],
    [{ op: "wipe", id: "s1" }, 400, "house.body"],
    [{ op: "drop", id: "s1", why: "x".repeat(501) }, 400, "why.long"],
    [{ op: "edit", id: "s1", who: "research", url: "" }, 400, "url.missing"],
    [{ op: "edit", id: "s2", text: "jinak" }, 400, "source.readonly"],
    [{ op: "fix", id: "s2", text: "jinak" }, 400, "house.body"],
    [{ op: "fix", id: "s2" }, 400, "house.body"],
    [{ op: "supplied-url", id: "s1" }, 400, "source.readonly"],
    [{ op: "delete", id: "s2" }, 400, "source.readonly"],
    [{ op: "drop", id: "s2", rev: "0000000000000000" }, 409, "source.changed"],
    [{ op: "drop", id: "s2", rev: undefined }, 400, "house.body"],
    [{ op: "drop", id: "s99" }, 404, "source.gone"],
    [{ op: "add", kind: "aerial", text: "x", url: "http://kronika.example/lhotsko" }, 409, "source.duplicate"],
    [{ op: "edit", id: "s1", text: "Vyřazený soupis" }, 409, "source.duplicate"],
    [{ op: "fix", id: "s2", url: "https://kronika.example/lhotsko" }, 409, "source.duplicate"],
  ] as const) assert.deepEqual(why(ask(body as Record<string, unknown>)), [code, reason], JSON.stringify(body).slice(0, 120));
  const twice = ask({ op: "add", kind: "topography", text: "vyřazený soupis" });
  assert.deepEqual("refused" in twice && twice.refused.more, { id: "s4", dropped: true });
  const gone = ask({ op: "add", kind: "map", text: "x", url: "https://pryc.example" });
  assert.deepEqual(why(gone), [400, "kind.missing"]);
  const back = ask({ op: "add", kind: "aerial", text: "x", url: "https://pryc.example" });
  assert.deepEqual("refused" in back && back.refused.more, { id: "s3", dropped: false, invalid: true });
});
