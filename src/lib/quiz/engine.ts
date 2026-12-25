import type { EvaluationDimension, QuizAnswer, QuizEvaluationMetrics, QuizQuestion, QuizTimingRecord } from "@/lib/types";

export function quizWindow(questions: QuizQuestion[], startedAt: string, now = Date.now()) {
  let elapsed = Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000));
  for (let index = 0; index < questions.length; index++) {
    const seconds = questions[index].seconds;
    if (elapsed < seconds) return { index, remaining: seconds - elapsed, finished: false };
    elapsed -= seconds;
  }
  return { index: questions.length, remaining: 0, finished: true };
}

export function validQuizAnswer(question: QuizQuestion, answer: QuizAnswer): boolean {
  if (question.type === "multiple_select" || question.type === "matching" || question.type === "ordering") {
    return Array.isArray(answer) && answer.length > 0 && answer.every((value) =>
      Number.isInteger(value) && value >= 0 && value < question.options.length) &&
      new Set(answer).size === answer.length &&
      (question.type === "multiple_select" || answer.length === question.options.length);
  }
  return typeof answer === "number" && Number.isInteger(answer) && answer >= 0 && answer < question.options.length;
}

export function validQuizQuestions(questions: QuizQuestion[]): boolean {
  if (!questions.length || new Set(questions.map((q) => q.id)).size !== questions.length) return false;
  return questions.every((question) => {
    const count = question.options.length;
    if (new Set(question.options.map((option) => option.trim().toLowerCase())).size !== count) return false;
    if (question.type === "true_false" && count !== 2) return false;
    if (question.type === "multiple_select") {
      const correct = question.correctIndices ?? [];
      return validQuizAnswer(question, correct) && correct.length <= count;
    }
    if (question.type === "matching" || question.type === "ordering") {
      const order = question.correctOrder ?? question.options.map((_, i) => i);
      return validQuizAnswer(question, order) &&
        (question.type !== "matching" || question.matchPrompts?.length === count);
    }
    return question.correctIndex >= 0 && question.correctIndex < count;
  });
}

export function isQuizCorrect(question: QuizQuestion, answer: QuizAnswer | undefined): boolean {
  if (question.type === "multiple_select") {
    return Array.isArray(answer) && [...answer].sort().join(",") === [...(question.correctIndices ?? [])].sort().join(",");
  }
  if (question.type === "matching" || question.type === "ordering") {
    const expected = question.correctOrder ?? question.options.map((_, index) => index);
    return Array.isArray(answer) && answer.join(",") === expected.join(",");
  }
  return answer === question.correctIndex;
}

/**
 * Backward-compatible base quiz scorer (keeps exact object shape for legacy tests).
 */
export function scoreQuiz(questions: QuizQuestion[], answers: Record<string, QuizAnswer>) {
  const correct = questions.filter((question) => isQuizCorrect(question, answers[question.id])).length;
  return {
    correct,
    incorrect: questions.length - correct,
    accuracy: questions.length ? Math.round(correct / questions.length * 100) : 0,
    points: correct * 100,
    xp: correct * 20,
  };
}

export interface DetailedQuizResult {
  metrics: QuizEvaluationMetrics;
  dimensionSignals: Partial<Record<EvaluationDimension, number[]>>;
  dimensionWeights: Partial<Record<EvaluationDimension, number>>;
  xp: number;
}

/**
 * Multi-dimensional timed quiz scorer with:
 * - Competency mapping per question (never uniform across all dimensions)
 * - Graded partial option impacts (when optionImpacts provided)
 * - Time bonus (faster correct responses earn extra points & small readiness boost)
 * - Streak / consistency bonus (consecutive correct answers)
 */
export function scoreQuizDetailed(
  questions: QuizQuestion[],
  answers: Record<string, QuizAnswer>,
  timings?: Record<string, QuizTimingRecord | number>,
  xpPerCorrect = 20
): DetailedQuizResult {
  let correct = 0;
  let currentStreak = 0;
  let maxStreak = 0;
  let timeBonus = 0;
  let streakBonus = 0;
  const elapsedSamples: number[] = [];

  const dimensionSignals: Partial<Record<EvaluationDimension, number[]>> = {};
  const dimensionWeights: Partial<Record<EvaluationDimension, number>> = {};

  for (const question of questions) {
    const answer = answers[question.id];
    const isCorrect = isQuizCorrect(question, answer);

    // Parse timing for this question (supports either raw elapsed seconds or QuizTimingRecord)
    const rawTiming = timings?.[question.id];
    const elapsed =
      typeof rawTiming === "number"
        ? Math.max(0, Math.min(question.seconds, rawTiming))
        : rawTiming && Number.isFinite(rawTiming.elapsedSeconds)
        ? Math.max(0, Math.min(rawTiming.limitSeconds || question.seconds, rawTiming.elapsedSeconds))
        : null;
    if (elapsed !== null) elapsedSamples.push(elapsed);

    const speedRatio =
      elapsed !== null && question.seconds > 0
        ? Math.max(0, Math.min(1, (question.seconds - elapsed) / question.seconds))
        : 0;

    if (isCorrect) {
      correct += 1;
      currentStreak += 1;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
      // Up to +50 points per fast correct answer
      timeBonus += elapsed !== null ? Math.round(speedRatio * 50) : 0;
      // Consistency bonus starting at 2nd consecutive correct answer
      if (currentStreak >= 2) {
        streakBonus += Math.min(60, (currentStreak - 1) * 15);
      }
    } else {
      currentStreak = 0;
    }

    // Determine competency weights for this question
    const weights: Partial<Record<EvaluationDimension, number>> =
      question.competencyWeights && Object.keys(question.competencyWeights).length > 0
        ? question.competencyWeights
        : { [question.competency ?? "Decision Quality"]: 1 };

    // Determine graded impact per option (when single numeric index answered)
    const gradedImpact =
      typeof answer === "number" && answer >= 0 && question.optionImpacts?.[answer]
        ? question.optionImpacts[answer]
        : null;

    const speedBoost = isCorrect && elapsed !== null ? Math.round(speedRatio * 6) : 0;
    const streakBoost = isCorrect && currentStreak >= 3 ? 3 : 0;

    for (const [dimKey, weightVal] of Object.entries(weights)) {
      const dim = dimKey as EvaluationDimension;
      const w = Number(weightVal ?? 1);
      if (w <= 0) continue;

      let questionDimScore: number;
      if (gradedImpact && typeof gradedImpact[dim] === "number") {
        questionDimScore = gradedImpact[dim]!;
      } else {
        // Differentiate between timeout (-1/undefined) vs attempted wrong answer
        questionDimScore = isCorrect ? 90 : answer === undefined || answer === -1 ? 22 : 38;
      }

      const adjusted = Math.max(15, Math.min(100, questionDimScore + speedBoost + streakBoost));
      dimensionSignals[dim] = [...(dimensionSignals[dim] ?? []), adjusted];
      dimensionWeights[dim] = (dimensionWeights[dim] ?? 0) + w;
    }
  }

  const incorrect = questions.length - correct;
  const accuracy = questions.length ? Math.round((correct / questions.length) * 100) : 0;
  const basePoints = correct * 100;
  const totalPoints = basePoints + timeBonus + streakBonus;
  const xp = Math.round(correct * xpPerCorrect + Math.floor(timeBonus / 10) + Math.floor(streakBonus / 15));
  const avgResponseSeconds = elapsedSamples.length
    ? Math.round((elapsedSamples.reduce((a, b) => a + b, 0) / elapsedSamples.length) * 10) / 10
    : undefined;

  return {
    metrics: {
      correct,
      incorrect,
      accuracy,
      basePoints,
      timeBonus,
      streakBonus,
      totalPoints,
      maxStreak,
      avgResponseSeconds,
    },
    dimensionSignals,
    dimensionWeights,
    xp,
  };
}
