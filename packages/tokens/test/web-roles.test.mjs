import assert from "node:assert/strict";
import { test } from "node:test";
import tokens, { motion, spacing } from "../index.mjs";

test("web roles are exported from the canonical token file", () => {
  assert.equal(spacing, tokens.spacing);
  assert.equal(motion, tokens.motion);
  assert.equal(spacing.gutter, "clamp(1rem, 4vw, 3rem)");
  assert.deepEqual(spacing.section, { sm: "3.5rem", lg: "5rem" });
  assert.deepEqual(motion.easing, {
    out: "cubic-bezier(0.2, 0.7, 0.3, 1)",
    standard: "ease",
  });
  assert.deepEqual(motion.duration, { fast: "0.25s", base: "0.38s" });
});

test("web roles leave existing document and label defaults intact", () => {
  assert.equal(spacing.sheetMaxWidth, "920px");
  assert.equal(spacing.sheetPadding, "0 2rem");
  assert.equal(spacing.ruleMargin, "3.2rem 0");
  assert.equal(tokens.cornerLabel.partFontSize, "h5");
  assert.equal(tokens.type.scale.caption, "0.75rem");
});
