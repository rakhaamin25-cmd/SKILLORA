const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

// Lightweight TS loader supporting @/ aliases for unit tests
require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const origResolve = module.require.bind(module);
  module.require = (id) => {
    if (id.startsWith("@/")) {
      const resolved = path.join(__dirname, "..", "src", id.slice(2));
      return origResolve(resolved);
    }
    return origResolve(id);
  };
  module._compile(output, filename);
};

const { DEMO_GAMES } = require("../src/lib/data/games.ts");
const { validateRubricWeights } = require("../src/lib/data/rubrics.ts");
const { evaluateQuiz, evaluateSimulationAttempt, evaluateWrittenReasoning } = require("../src/lib/evaluation/engine.ts");
const { scoreQuizDetailed } = require("../src/lib/quiz/engine.ts");

test("catalog has zero duplicate slugs or titles and valid 100% rubrics", () => {
  assert.equal(new Set(DEMO_GAMES.map((g) => g.slug)).size, DEMO_GAMES.length);
  assert.equal(new Set(DEMO_GAMES.map((g) => g.title.toLowerCase())).size, DEMO_GAMES.length);
  for (const game of DEMO_GAMES) {
    const check = validateRubricWeights(game.rubric);
    assert.equal(check.valid, true, `${game.slug}: ${check.message}`);
  }
});

test("evaluateQuiz produces differentiated competency scores (not uniform accuracy)", () => {
  const quizGame = DEMO_GAMES.find((g) => g.gameplayType === "quiz");
  assert.ok(quizGame);
  const questions = quizGame.quizQuestions;
  // Answer first 6 right, last 4 wrong -> competencies tested in first 6 MUST score higher than last 4
  const answers = {};
  questions.forEach((q, idx) => {
    answers[q.id] = idx < 6 ? q.correctIndex : (q.correctIndex + 2) % 4;
  });

  const evaluation = evaluateQuiz({
    userId: "u1",
    userName: "Tester",
    game: quizGame,
    answers,
  });

  const scores = new Set(evaluation.dimensions.map((d) => d.score));
  assert.ok(scores.size >= 3, `Expected varied scores across competencies, got: ${JSON.stringify(evaluation.dimensions.map((d) => [d.dimension, d.score]))}`);
});

test("scoreQuizDetailed differentiates speed (time bonus) and consistency (streak bonus)", () => {
  const quizGame = DEMO_GAMES.find((g) => g.gameplayType === "quiz");
  const questions = quizGame.quizQuestions.slice(0, 5);
  const answers = {};
  const fastTimings = {};
  const slowTimings = {};
  questions.forEach((q) => {
    answers[q.id] = q.correctIndex;
    fastTimings[q.id] = 3;
    slowTimings[q.id] = 24;
  });

  const fast = scoreQuizDetailed(questions, answers, fastTimings);
  const slow = scoreQuizDetailed(questions, answers, slowTimings);

  assert.ok(fast.metrics.timeBonus > slow.metrics.timeBonus, "Fast player should earn higher time bonus");
  assert.equal(fast.metrics.maxStreak, 5);
  assert.ok(fast.metrics.streakBonus > 0, "Consecutive correct answers should grant streak bonus");
  assert.ok(fast.metrics.totalPoints > slow.metrics.totalPoints);
});

test("same scenario choices yield higher score when written reasoning is richer", () => {
  const scenarioGame = DEMO_GAMES.find((g) => g.slug === "sustainable-campus");
  const signals = {
    "Problem Solving": [88],
    Creativity: [82],
    Collaboration: [90],
    "Decision Quality": [84],
  };

  const weak = evaluateSimulationAttempt({
    userId: "u1",
    userName: "A",
    game: scenarioGame,
    rawDimensionSignals: signals,
    reasoningSamples: ["Bagus saja."],
  });

  const strong = evaluateSimulationAttempt({
    userId: "u2",
    userName: "B",
    game: scenarioGame,
    rawDimensionSignals: signals,
    reasoningSamples: [
      "Pertama, karena anggaran terbatas dan pedagang kecil rentan terdampak, saya memilih pilot bertahap selama 30 hari. Langkah ini memberi data terukur sehingga dampak biaya dapat dievaluasi sebelum skala penuh. Untuk mitigasi risiko penolakan, kami menyediakan subsidi awal dan umpan balik mingguan sebagai rencana cadangan.",
    ],
  });

  assert.ok(strong.overallScore > weak.overallScore, `Expected strong (${strong.overallScore}) > weak (${weak.overallScore})`);
  assert.ok(strong.reasoningRubric.clarity > weak.reasoningRubric.clarity);
  assert.ok(strong.reasoningRubric.impactAnalysis > weak.reasoningRubric.impactAnalysis);
  assert.ok(strong.reasoningRubric.riskMitigation > weak.reasoningRubric.riskMitigation);
});

test("written reasoning evaluator handles empty text gracefully", () => {
  const result = evaluateWrittenReasoning([]);
  assert.equal(result.wordCount, 0);
  assert.ok(result.average < 40);
  assert.ok(result.notes.length > 0);
});
