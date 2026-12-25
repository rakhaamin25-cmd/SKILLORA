"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { BoardSkill, ScenarioCard, TeamSubmission } from "@/lib/data/board-cards";
import type { TeamMemberInfo } from "@/lib/store/hybrid-sessions";

export interface CompletedChallengeEntry {
  cardId: string;
  cardCode: string;
  title: string;
  skill: BoardSkill;
  score: number;
  status: "menunggu" | "dinilai";
  submittedAt: string;
  durationSeconds: number;
  isAnomaly: boolean;
  feedback?: string;
}

interface HybridBoardStoreState {
  sessionCode: string;
  teamId: string;
  teamName: string;
  members: TeamMemberInfo[];
  activeMission: ScenarioCard | null;
  remainingBudget: number;
  points: number;
  adaptationBonus: number;
  activeSurpriseCode: string | null;
  activeSurpriseText: string | null;
  completedChallenges: CompletedChallengeEntry[];
  appliedSurprises: string[];
  skillScores: Record<BoardSkill, number>;
  skillCounts: Record<BoardSkill, number>;
  scannedTimestamps: Record<string, string>; // cardCode -> ISO timestamp
  submissions: TeamSubmission[];

  setTeamSetup: (payload: {
    sessionCode: string;
    teamId: string;
    teamName: string;
    members: TeamMemberInfo[];
  }) => void;
  setActiveMission: (mission: ScenarioCard) => void;
  recordScanTimestamp: (cardCode: string, timestamp?: string) => string;
  applySurpriseEffect: (payload: {
    code: string;
    renderedText: string;
    budgetDelta: number;
    budgetPercentDelta?: number;
    adaptationBonusPoints: number;
  }) => number;
  recordChallengeSubmission: (payload: {
    cardId: string;
    cardCode: string;
    title: string;
    skill: BoardSkill;
    rubricWeights: Record<BoardSkill, number>;
    estimatedScore: number;
    submission: TeamSubmission;
  }) => void;
  syncFromServerTeam: (payload: {
    points: number;
    remainingBudget: number;
    skillScores: Record<BoardSkill, number>;
    skillCounts: Record<BoardSkill, number>;
    submissions: TeamSubmission[];
  }) => void;
  resetBoardSession: () => void;
}

const EMPTY_SKILLS: Record<BoardSkill, number> = {
  communication: 0,
  collaboration: 0,
  leadership: 0,
  problem_solving: 0,
  creativity: 0,
};

const EMPTY_COUNTS: Record<BoardSkill, number> = {
  communication: 0,
  collaboration: 0,
  leadership: 0,
  problem_solving: 0,
  creativity: 0,
};

export const useHybridBoardStore = create<HybridBoardStoreState>()(
  persist(
    (set, get) => ({
      sessionCode: "SKL-402",
      teamId: "",
      teamName: "",
      members: [{ name: "", role: "Leader" }],
      activeMission: null,
      remainingBudget: 500_000,
      points: 0,
      adaptationBonus: 0,
      activeSurpriseCode: null,
      activeSurpriseText: null,
      completedChallenges: [],
      appliedSurprises: [],
      skillScores: { ...EMPTY_SKILLS },
      skillCounts: { ...EMPTY_COUNTS },
      scannedTimestamps: {},
      submissions: [],

      setTeamSetup: ({ sessionCode, teamId, teamName, members }) =>
        set({
          sessionCode: sessionCode.trim().toUpperCase(),
          teamId,
          teamName: teamName.trim(),
          members,
        }),

      setActiveMission: (mission) =>
        set((state) => ({
          activeMission: mission,
          remainingBudget:
            state.activeMission?.id === mission.id
              ? state.remainingBudget
              : mission.initialBudget,
        })),

      recordScanTimestamp: (cardCode, timestamp) => {
        const key = cardCode.toUpperCase();
        const existing = get().scannedTimestamps[key];
        const ts = existing ?? timestamp ?? new Date().toISOString();
        if (!existing) {
          set((state) => ({
            scannedTimestamps: { ...state.scannedTimestamps, [key]: ts },
          }));
        }
        return ts;
      },

      applySurpriseEffect: ({ code, renderedText, budgetDelta, budgetPercentDelta, adaptationBonusPoints }) => {
        const state = get();
        let nextBudget = state.remainingBudget;
        if (!state.appliedSurprises.includes(code)) {
          if (typeof budgetPercentDelta === "number") {
            nextBudget = Math.max(0, Math.round(nextBudget * (1 + budgetPercentDelta / 100)));
          }
          nextBudget = Math.max(0, nextBudget + budgetDelta);
          set({
            remainingBudget: nextBudget,
            adaptationBonus: state.adaptationBonus + adaptationBonusPoints,
            points: state.points + adaptationBonusPoints,
            activeSurpriseCode: code,
            activeSurpriseText: renderedText,
            appliedSurprises: [...state.appliedSurprises, code],
          });
        }
        return nextBudget;
      },

      recordChallengeSubmission: ({ cardId, cardCode, title, skill, rubricWeights, estimatedScore, submission }) => {
        set((state) => {
          const nextScores = { ...state.skillScores };
          const nextCounts = { ...state.skillCounts };

          // Update each competency INDEPENDENTLY weighted by the card's rubricWeights!
          (Object.keys(rubricWeights) as BoardSkill[]).forEach((s) => {
            const w = rubricWeights[s];
            if (w >= 15) {
              const influence = w / 100;
              // Primary skill tracks full estimatedScore; supporting skills adjust proportionally
              const weightedValue = Math.round(
                estimatedScore * (s === skill ? 1 : 0.72 + influence * 0.45)
              );
              const prevCount = nextCounts[s] ?? 0;
              const prevAvg = nextScores[s] ?? 0;
              nextScores[s] = Math.round((prevAvg * prevCount + weightedValue) / (prevCount + 1));
              nextCounts[s] = prevCount + 1;
            }
          });

          const earnedPts = Math.round(25 + estimatedScore * 0.35);
          return {
            skillScores: nextScores,
            skillCounts: nextCounts,
            points: state.points + earnedPts,
            completedChallenges: [
              {
                cardId,
                cardCode,
                title,
                skill,
                score: estimatedScore,
                status: "menunggu" as const,
                submittedAt: submission.submittedAt,
                durationSeconds: submission.durationSeconds,
                isAnomaly: submission.isAnomaly,
              },
              ...state.completedChallenges.filter((c) => c.cardCode !== cardCode),
            ],
            submissions: [submission, ...state.submissions],
          };
        });
      },

      syncFromServerTeam: ({ points, remainingBudget, skillScores, skillCounts, submissions }) =>
        set((state) => ({
          points,
          remainingBudget,
          skillScores,
          skillCounts,
          submissions,
          completedChallenges: state.completedChallenges.map((c) => {
            const matched = submissions.find((s) => s.cardCode === c.cardCode && s.grading);
            if (!matched?.grading) return c;
            const gScore = matched.grading.scores[c.skill] ?? 3;
            return {
              ...c,
              score: Math.round(gScore * 20),
              status: "dinilai",
              feedback: matched.grading.feedback,
            };
          }),
        })),

      resetBoardSession: () =>
        set({
          activeMission: null,
          remainingBudget: 500_000,
          points: 0,
          adaptationBonus: 0,
          activeSurpriseCode: null,
          activeSurpriseText: null,
          completedChallenges: [],
          appliedSurprises: [],
          skillScores: { ...EMPTY_SKILLS },
          skillCounts: { ...EMPTY_COUNTS },
          scannedTimestamps: {},
          submissions: [],
        }),
    }),
    {
      name: "skillora-hybrid-board-state-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
