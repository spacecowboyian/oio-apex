import assert from "node:assert/strict";
import test from "node:test";
import { fitStackedLines } from "../src/foundations/stackedFit.ts";

test("whichever line is narrower sets the larger type size", () => {
  const first = fitStackedLines([{ left: 2, width: 200 }, { left: 3, width: 300 }], 240, 300, 18, 120);
  const second = fitStackedLines([{ left: 3, width: 300 }, { left: 2, width: 200 }], 240, 300, 18, 120);
  assert.deepEqual(first.sizes, [120, 80]);
  assert.deepEqual(second.sizes, [80, 120]);
  assert.equal(first.sizes[0] * 200 / 100, first.sizes[1] * 300 / 100);
  assert.equal(second.sizes[0] * 300 / 100, second.sizes[1] * 200 / 100);
  assert.deepEqual(first.offsets, [2.4, 2.4]);
  assert.equal(first.fits, true);
});

test("similar lines and a long line report the available fit honestly", () => {
  const close = fitStackedLines([{ left: 0, width: 290 }, { left: 0, width: 300 }], 240, 300, 18, 120);
  assert.equal(close.fits, true);
  assert.ok(Math.abs(close.sizes[0] - close.sizes[1]) < 3);
  const long = fitStackedLines([{ left: 0, width: 80 }, { left: 0, width: 500 }], 240, 300, 18, 120);
  assert.equal(long.fits, false);
  assert.equal(long.targetWidth, 96);
});

test("a target outside the safe width is capped and marked unfit", () => {
  const result = fitStackedLines([{ left: 0, width: 200 }, { left: 0, width: 250 }], 400, 300, 18, 120);
  assert.equal(result.targetWidth, 240);
  assert.equal(result.fits, false);
});
