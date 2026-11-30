// The page of each image in one address (strom media save --at, core/imageat.ts): the shapes the archives "through the
// browser" give an image's page (1130's inventory) — the number as it is, times 10 with zeros in front (MZA), one more
// times 10, counted from 0 (a Zoomify viewer's scanIndex) — and pages of their own ids, which no mark can give.

import { test } from "node:test";
import assert from "node:assert/strict";
import { atArgs, hasMark, markError, markOf, pageOf } from "../../src/core/imageat.ts";

const MZA = (v: string) => `https://archiv.example.org/actapublica/matrika/detail/4711?image=216000010-000253-003368-000000-000077-000000-00-B04711-${v}.jp2`;
const pad = (n: number) => String(n).padStart(5, "0");

test("a mark gives each image's page: as it is, times, plus or minus, with zeros in front", () => {
  assert.equal(pageOf("https://a.example/v?image={n}", 40), "https://a.example/v?image=40");
  assert.equal(pageOf(MZA("{n*10:5}"), 1), MZA("00010"));
  assert.equal(pageOf(MZA("{n*10:5}"), 62), MZA("00620"));
  assert.equal(pageOf(MZA("{n*10+10:5}"), 127), MZA("01280"));
  assert.equal(pageOf("https://a.example/z?scanIndex={n-1}&x=1", 145), "https://a.example/z?scanIndex=144&x=1");
  assert.equal(pageOf("https://a.example/z?i={n-1}", 0), undefined, "below 0: none");
  assert.equal(pageOf("https://a.example/{n}/{n:3}", 7), "https://a.example/7/007", "every mark");
  assert.ok(hasMark(MZA("{n*10:5}")) && !hasMark(MZA("00010")));
});

test("a mark strom does not know is said; text in braces that is no mark is left alone", () => {
  assert.match(markError("https://a.example/v?image={N}") ?? "", /"\{N\}" is no mark strom knows/u);
  assert.match(markError("https://a.example/v?image={n x 10}") ?? "", /no mark strom knows/u);
  assert.match(markError("https://a.example/v?image={n*10:5") ?? "", /no mark strom knows/u);
  assert.equal(markError("https://a.example/v?image={n*10:5}"), undefined);
  assert.equal(markError("https://a.example/{name}/x?n=4"), undefined, "a word in braces is not a mark");
  assert.equal(markError("https://a.example/Ně{ň}"), undefined);
});

test("the mark found on given pages: MZA's times 10 with zeros (the gap no matter), one more times 10, counted from 0; ids of their own: none", () => {
  const gap = [1, 2, 3, 4, 5, 62, 63, 64, 65, 66];
  assert.equal(markOf(gap.map((n) => ({ n, url: MZA(pad(n * 10)) }))), MZA("{n*10:5}"));
  assert.equal(markOf([127, 144, 290].map((n) => ({ n, url: MZA(pad((n + 1) * 10)) }))), MZA("{n*10+10:5}"));
  assert.equal(markOf([145, 146].map((n) => ({ n, url: `https://a.example/z?xid=9A7F&scanIndex=${n - 1}` }))), "https://a.example/z?xid=9A7F&scanIndex={n-1}");
  assert.equal(markOf([40, 41].map((n) => ({ n, url: `https://a.example/v?image=${n}` }))), "https://a.example/v?image={n}");
  assert.equal(markOf([{ n: 40, url: "https://a.example/v?image=40" }]), "https://a.example/v?image={n}", "one page: the number as it is");
  assert.equal(markOf([{ n: 1, url: MZA("00010") }]), undefined, "one page whose number is written its own way: no guess");
  // pages of their own ids (a file's uuid, a scan's hash): none
  assert.equal(markOf([{ n: 2, url: "https://a.example/apu/3f1c/file/9be2" }, { n: 3, url: "https://a.example/apu/3f1c/file/a07d" }]), undefined);
  assert.equal(markOf([{ n: 2, url: "https://a.example/skan/-/skan/4f0e1d" }, { n: 3, url: "https://a.example/skan/-/skan/77ab90" }]), undefined);
  // a number that goes against the images (back, or not even): none
  assert.equal(markOf([{ n: 2, url: "https://a.example/v?p=30" }, { n: 3, url: "https://a.example/v?p=20" }]), undefined);
  assert.equal(markOf([{ n: 2, url: "https://a.example/v?p=3" }, { n: 4, url: "https://a.example/v?p=6" }, { n: 5, url: "https://a.example/v?p=8" }]), undefined);
  assert.equal(atArgs([{ n: 2, url: MZA("00020") }, { n: 62, url: MZA("00620") }]), `--at "${MZA("{n*10:5}")}"`);
  assert.equal(atArgs([{ n: 2, url: "https://a.example/f/x1" }, { n: 3, url: "https://a.example/f/q7" }]), "--at https://a.example/f/x1 --at https://a.example/f/q7");
});

test("1130 V4b2: an address strom prints for the agent's shell is quoted when it has ? or & (zsh: no matches found)", () => {
  assert.equal(atArgs([{ n: 2, url: "https://a.example/v?id=x1&p=a" }, { n: 3, url: "https://a.example/v?id=q7&p=b" }]), `--at "https://a.example/v?id=x1&p=a" --at "https://a.example/v?id=q7&p=b"`);
  assert.equal(atArgs([{ n: 40, url: "https://a.example/v?image=40" }]), `--at "https://a.example/v?image=40"`);
});
