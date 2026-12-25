const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  module._compile(
    ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    }).outputText,
    filename
  );
};

const {
  SCENARIO_CARDS,
  CHALLENGE_CARDS,
  SURPRISE_CARDS,
  renderCardTemplate,
  validateChallengeRubricWeights,
  findBoardCardByCode,
  buildCardScanUrl,
} = require("../src/lib/data/board-cards.ts");

test("hybrid board card decks have unique codes and valid 100% rubrics", () => {
  assert.ok(SCENARIO_CARDS.length >= 2);
  assert.ok(CHALLENGE_CARDS.length >= 5);
  assert.ok(SURPRISE_CARDS.length >= 2);

  const allCodes = [
    ...SCENARIO_CARDS.map((c) => c.code),
    ...CHALLENGE_CARDS.map((c) => c.code),
    ...SURPRISE_CARDS.map((c) => c.code),
  ];
  assert.equal(new Set(allCodes).size, allCodes.length, "All card codes must be unique");

  for (const card of CHALLENGE_CARDS) {
    const res = validateChallengeRubricWeights(card);
    assert.equal(res.valid, true, `${card.code} rubric must total 100% (got ${res.total}%)`);
  }
});

test("templates substitute {{missionTitle}} cleanly and scan URLs resolve properly", () => {
  const ch = findBoardCardByCode("CHG-COMM-01");
  assert.equal(ch?.type, "challenge");
  const rendered = renderCardTemplate(ch.card.instructionTemplate, "Sustainable Campus");
  assert.ok(rendered.includes("Sustainable Campus"));
  assert.ok(!rendered.includes("{{missionTitle}}"));

  const url = buildCardScanUrl("https://skillora.app", ch);
  assert.equal(url, "https://skillora.app/board/scan?type=challenge&skill=communication&id=chg-comm-01");

  const sc = findBoardCardByCode("scn-01");
  assert.equal(buildCardScanUrl("https://skillora.app/", sc), "https://skillora.app/board/scan?type=scenario&id=mission-01");

  const su = findBoardCardByCode("SUR-01");
  assert.equal(buildCardScanUrl("https://skillora.app", su), "https://skillora.app/board/scan?type=surprise&id=sur-01");
});
