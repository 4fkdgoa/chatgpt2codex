import assert from "node:assert/strict";
import { test } from "node:test";
import {
  decodeReactRouterStreamPayload,
  extractReactRouterStreamPayloads,
} from "../src/decodeReactRouterStream.ts";

function streamTag(payload) {
  return "<script>window.__reactRouterContext.streamController.enqueue("
    + JSON.stringify(payload) + ");</script>";
}

test("keeps escaped message text across extraction and reference decoding", () => {
  const message = 'A "quoted" line\n다음 줄';
  const table = [{ _1: 2 }, "message", message];
  const html = "<p>unrelated page text</p>" + streamTag(JSON.stringify(table));
  const parts = extractReactRouterStreamPayloads(html);
  assert.deepEqual(parts.map(decodeReactRouterStreamPayload), [{ message }]);
});

test("distinguishes an ordinary page from a truncated stream", () => {
  assert.deepEqual(extractReactRouterStreamPayloads("<p>ordinary page</p>"), []);
  const truncated = '<script>window.__reactRouterContext.streamController.enqueue("unfinished';
  assert.throws(() => extractReactRouterStreamPayloads(truncated), /Unterminated/);
});
