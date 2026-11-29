// What a task returned for the agent's browser says (1129): the browser need not be connected, nor ever have been, so
// no language claims it is "connected again" — each says it goes on once connected, as cs and pl do.

import { test } from "node:test";
import assert from "node:assert/strict";
import { phrase } from "../../src/core/phrases.ts";

test("retry.browser claims no connection in any language: en without \"again\", de without \"wieder\"", () => {
  const en = phrase("en", "retry.browser");
  const de = phrase("de", "retry.browser");
  assert.doesNotMatch(en, /again/iu, en);
  assert.match(en, /once connected/u, en);
  assert.doesNotMatch(de, /wieder/iu, de);
  assert.match(de, /nach dem Verbinden/u, de);
  assert.match(phrase("cs", "retry.browser"), /po připojení/u);
  assert.match(phrase("pl", "retry.browser"), /po połączeniu/u);
});
