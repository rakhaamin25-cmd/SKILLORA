const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

// Load the catalog without adding a separate TypeScript test runner.
require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  module._compile(output, filename);
};
const { DEMO_GAMES } = require("../src/lib/data/games.ts");

test("catalog includes six distinct playable simulations", () => {
  assert.ok(DEMO_GAMES.length >= 6);
  assert.equal(new Set(DEMO_GAMES.map((game) => game.slug)).size, DEMO_GAMES.length);
  assert.deepEqual(new Set(DEMO_GAMES.map((game) => game.gameplayType)),
    new Set(["scenario", "roleplay", "board_game", "quiz"]));
  for (const game of DEMO_GAMES) {
    assert.ok(game.instructions.length && game.learningObjectives.length, game.slug);
    assert.equal(game.rubric.reduce((sum, criterion) => sum + criterion.weight, 0), 100, game.slug);
  }
});

for (const game of DEMO_GAMES) {
  test(`${game.slug}: gameplay content is complete`, () => {
    if (game.gameplayType === "scenario") {
      const stages = game.scenario?.stages;
      assert.ok(stages?.length);
      const ids = new Set(stages.map((stage) => stage.id));
      assert.equal(ids.size, stages.length);
      for (const stage of stages) {
        assert.ok(stage.choices.length >= 2, stage.id);
        for (const choice of stage.choices) {
          assert.ok(choice.nextStageId === null || ids.has(choice.nextStageId), choice.id);
          assert.ok(choice.consequenceText, choice.id);
        }
      }
    } else if (game.gameplayType === "roleplay") {
      assert.ok(game.roleplay?.openingMessage);
      assert.ok(game.roleplay.fallbackQuestions.length);
    } else if (game.gameplayType === "board_game") {
      assert.ok(game.boardGame?.spaces.length);
      assert.ok(game.boardGame.cards.length);
      assert.ok(game.boardGame.maxTurns > 0);
    } else if (game.gameplayType === "quiz") {
      assert.ok(game.quizQuestions.length >= 10);
      for (const question of game.quizQuestions) {
        assert.equal(question.options.length, 4);
        assert.ok(question.correctIndex >= 0 && question.correctIndex < 4);
        assert.ok(question.explanation && question.seconds > 0);
      }
    }
  });
}
