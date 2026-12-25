import type { EvaluationDimension, GameItem, QuizQuestion, ScenarioStage } from "../types";

export function addDemoPractice(game: GameItem, questions: QuizQuestion[]): GameItem {
  const result = { ...game };
  if (game.scenario) {
    const original = game.scenario.stages;
    const extra = questions.slice(0, Math.max(0, 10 - original.length));
    const stages: ScenarioStage[] = extra.map((question, index) => {
      const primary: EvaluationDimension = question.competency ?? "Decision Quality";
      return {
        id: `practice_${index}`,
        title: `Tantangan ${index + 1}`,
        situation: question.prompt,
        choices: question.options.map((option, optionIndex) => {
          const isBest = optionIndex === question.correctIndex;
          const gradedImpact = question.optionImpacts?.[optionIndex];
          const fallbackImpacts: Partial<Record<EvaluationDimension, number>> = isBest
            ? { [primary]: 88, "Decision Quality": 82 }
            : optionIndex === (question.correctIndex + 1) % 4
            ? { [primary]: 52, "Decision Quality": 48 }
            : { [primary]: 32, "Decision Quality": 38 };

          return {
            id: `choice_${optionIndex}`,
            label: option,
            description: option,
            consequenceText: isBest
              ? question.explanation
              : `Pertimbangkan kembali pilihanmu. ${question.explanation}`,
            nextStageId: index + 1 < extra.length ? `practice_${index + 1}` : null,
            resourceDelta: {
              trust: isBest ? 4 : -3,
              morale: isBest ? 3 : -2,
              sustainability: isBest ? 2 : -1,
            },
            skillImpacts: gradedImpact ?? fallbackImpacts,
            requiresReasoning: false,
          };
        }),
      };
    });
    if (stages.length) {
      result.scenario = {
        ...game.scenario,
        stages: [
          ...original.map((stage) => ({
            ...stage,
            choices: stage.choices.map((choice) => ({
              ...choice,
              nextStageId: choice.nextStageId ?? stages[0].id,
            })),
          })),
          ...stages,
        ],
      };
    }
  }
  if (game.roleplay) {
    result.roleplay = {
      ...game.roleplay,
      practicePrompts: questions.map((q) => `${q.prompt} Jelaskan tindakan dan alasanmu dengan contoh.`),
    };
  }
  if (game.boardGame) {
    result.boardGame = {
      ...game.boardGame,
      cards: [
        ...game.boardGame.cards,
        ...questions.map((question, index) => {
          const skill: EvaluationDimension = question.competency ?? "Decision Quality";
          return {
            id: `practice_card_${index}`,
            type: "skill_challenge" as const,
            title: `Tantangan ${index + 1}`,
            prompt: question.prompt,
            requiresJustification: true,
            options: question.options.map((label, i) => ({
              id: `option_${i}`,
              label,
              outcome: question.explanation,
              points: i === question.correctIndex ? 26 : i === (question.correctIndex + 1) % 4 ? 14 : 8,
              skill,
            })),
          };
        }),
      ],
    };
  }
  return result;
}
