import test from "node:test";
import assert from "node:assert/strict";
import { parseOrigins } from "../src/config.js";

test("supports both company domains and normalizes configured domains", () => {
  assert.deepEqual(parseOrigins(" https://akshsystems.com/, https://example.org ", true),
    ["https://akshsystems.com", "https://example.org", "https://www.akshsystems.com"]);
});
test("defaults to company domains in production only", () => {
  assert.deepEqual(parseOrigins("", true), ["https://akshsystems.com", "https://www.akshsystems.com"]);
  assert.deepEqual(parseOrigins("", false), ["http://localhost:5173"]);
});
test("does not allow arbitrary origins", () => {
  assert.deepEqual(parseOrigins("https://example.org", false), ["https://example.org"]);
});
