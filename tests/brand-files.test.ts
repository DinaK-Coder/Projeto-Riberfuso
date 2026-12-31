import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { brands } from "../src/lib/brands";

test("todo logotipo de marca aponta para um arquivo que existe", () => {
  for (const { id, logoSrc } of brands) {
    if (logoSrc.startsWith("/")) assert.ok(existsSync(`public${logoSrc}`), `${id}: ${logoSrc}`);
  }
});
