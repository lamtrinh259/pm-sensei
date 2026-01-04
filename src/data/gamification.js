export const POINTS = {
   LESSON_COMPLETE: 10,
   QUIZ_PERFECT_BONUS: 5,
   SCENARIO_BASE: 50,
   SCENARIO_MAX: 75
};

export const LEVELS = [
   { name: "Beginner PM", minPoints: 0, maxPoints: 100 },
   { name: "Associate PM", minPoints: 101, maxPoints: 250 },
   { name: "PM", minPoints: 251, maxPoints: 400 },
   { name: "Senior PM", minPoints: 401, maxPoints: 600 },
   { name: "PM Leader", minPoints: 601, maxPoints: Infinity }
];

export const BADGES = [
   {
      id: "quick_learner",
      name: "🎓 Quick Learner",
      description: "Complete the first module",
      condition: (state) => state.completedModules.includes(1)
   },
   {
      id: "on_fire",
      name: "🔥 On Fire",
      description: "Complete 3 lessons in one session",
      // Note: Session tracking will be handled in context
      condition: (state, sessionCount) => sessionCount >= 3
   },
   {
      id: "critical_thinker",
      name: "🧠 Critical Thinker",
      description: "Score 90%+ on a scenario challenge",
      condition: (state) => Object.values(state.scenarioScores).some(score => score >= 90)
   },
   {
      id: "pm_master",
      name: "💎 PM Master",
      description: "Complete all 5 modules",
      condition: (state) => state.completedModules.length === 5
   },
   {
      id: "perfectionist",
      name: "🎯 Perfectionist",
      description: "Get 100% on all quizzes in a module",
      // Complex logic handled in reducer/service
      condition: () => false
   }
];
