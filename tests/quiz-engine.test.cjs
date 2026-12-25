const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  module._compile(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, filename);
};

const { quizWindow, validQuizAnswer, validQuizQuestions, isQuizCorrect, scoreQuiz } =
  require("../src/lib/quiz/engine.ts");
const base = { id: "q", prompt: "Pilih", options: ["A", "B", "C"], correctIndex: 1, seconds: 10, explanation: "Alasan" };

test("countdown advances at question boundaries", () => {
  const start = "2026-01-01T00:00:00Z";
  const time = Date.parse(start);
  const questions = [base, { ...base, id: "q2", seconds: 5 }];
  assert.deepEqual(quizWindow(questions, start, time + 9999), { index: 0, remaining: 1, finished: false });
  assert.deepEqual(quizWindow(questions, start, time + 10000), { index: 1, remaining: 5, finished: false });
  assert.deepEqual(quizWindow(questions, start, time + 15000), { index: 2, remaining: 0, finished: true });
});

test("answer formats and scoring cover all quiz types", () => {
  const questions = [
    base,
    { ...base, id: "tf", type: "true_false", options: ["Benar", "Salah"] },
    { ...base, id: "ms", type: "multiple_select", correctIndices: [0, 2] },
    { ...base, id: "match", type: "matching", matchPrompts: ["X", "Y", "Z"], correctOrder: [2, 0, 1] },
    { ...base, id: "order", type: "ordering", correctOrder: [1, 2, 0] },
    { ...base, id: "scenario", type: "scenario" },
  ];
  assert.equal(validQuizQuestions(questions), true);
  assert.equal(validQuizAnswer(questions[2], [0, 0]), false);
  assert.equal(validQuizAnswer(questions[3], [0]), false);
  assert.equal(isQuizCorrect(questions[2], [2, 0]), true);
  assert.equal(isQuizCorrect(questions[4], [0, 1, 2]), false);
  assert.deepEqual(scoreQuiz(questions, { q: 1, tf: 1, ms: [2, 0], match: [2, 0, 1], order: [1, 2, 0] }),
    { correct: 5, incorrect: 1, accuracy: 83, points: 500, xp: 100 });
});
