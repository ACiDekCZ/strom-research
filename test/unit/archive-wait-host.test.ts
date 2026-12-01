// The archive a book's address belongs to (core/archivewait.ts onHost): a subdomain or the same site — the Czech state's
// archives under gov.cz each a site of its own, so one archive's record never holds another's books (1201).

import { test } from "node:test";
import assert from "node:assert/strict";
import { onHost } from "../../src/core/archivewait.ts";

test("onHost: an archive under gov.cz holds its own books only, never another gov.cz archive's", () => {
  assert.ok(onHost("ebadatelna.soapraha.gov.cz", "soapraha.gov.cz"));
  assert.ok(onHost("images.soapraha.gov.cz", "ebadatelna.soapraha.gov.cz"), "the same site");
  assert.ok(!onHost("ebadatelna.soapraha.gov.cz", "soahradec.gov.cz"));
  assert.ok(!onHost("vademecum.soahradec.gov.cz", "mvcr.gov.cz"));
  assert.ok(onHost("a.archive.org", "b.archive.org"), "elsewhere as before");
});
