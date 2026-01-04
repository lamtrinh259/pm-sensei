import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { storage } from '../services/storage';
import { POINTS, LEVELS, BADGES } from '../data/gamification';
import { MODULES } from '../data/modules';

const UserProgressContext = createContext();

const initialState = {
   points: 0,
   completedLessons: [], // Array of lesson IDs "1.1"
   completedModules: [], // Array of module IDs 1
   earnedBadges: [], // Array of badge IDs
   scenarioScores: {}, // Map of lessonId -> score
   currentSessionLessons: 0, // Track for "On Fire" badge
};

const ACTION_TYPES = {
   LOAD_STATE: 'LOAD_STATE',
   COMPLETE_LESSON: 'COMPLETE_LESSON',
   COMPLETE_MODULE: 'COMPLETE_MODULE',
   UNLOCK_BADGE: 'UNLOCK_BADGE',
   SUBMIT_SCENARIO: 'SUBMIT_SCENARIO',
   RESET_SESSION: 'RESET_SESSION'
};

function progressReducer(state, action) {
   switch (action.type) {
      case ACTION_TYPES.LOAD_STATE:
         return { ...state, ...action.payload };

      case ACTION_TYPES.COMPLETE_LESSON: {
         const { lessonId, quizScore } = action.payload;
         if (state.completedLessons.includes(lessonId)) return state;

         let pointsToAdd = POINTS.LESSON_COMPLETE;
         if (quizScore === 100) pointsToAdd += POINTS.QUIZ_PERFECT_BONUS;

         return {
            ...state,
            points: state.points + pointsToAdd,
            completedLessons: [...state.completedLessons, lessonId],
            currentSessionLessons: state.currentSessionLessons + 1
         };
      }

      case ACTION_TYPES.COMPLETE_MODULE: {
         const { moduleId } = action.payload;
         if (state.completedModules.includes(moduleId)) return state;

         return {
            ...state,
            completedModules: [...state.completedModules, moduleId]
         };
      }

      case ACTION_TYPES.UNLOCK_BADGE: {
         const { badgeId } = action.payload;
         if (state.earnedBadges.includes(badgeId)) return state;

         return {
            ...state,
            earnedBadges: [...state.earnedBadges, badgeId]
         };
      }

      case ACTION_TYPES.SUBMIT_SCENARIO: {
         const { lessonId, score } = action.payload;
         // Only award points if first time or improved score?
         // For simplicity: add difference if improved, or just add once.
         // Let's simplified: Scenario points added only once.

         const previousScore = state.scenarioScores[lessonId] || 0;
         let pointsToAdd = 0;

         if (!state.scenarioScores[lessonId]) {
            pointsToAdd = score;
         }

         return {
            ...state,
            points: state.points + pointsToAdd,
            scenarioScores: { ...state.scenarioScores, [lessonId]: score }
         };
      }

      default:
         return state;
   }
}

export function UserProgressProvider({ children }) {
   const [state, dispatch] = useReducer(progressReducer, initialState);

   // Load from storage on mount
   useEffect(() => {
      const saved = storage.load();
      if (saved) {
         dispatch({ type: ACTION_TYPES.LOAD_STATE, payload: saved });
      }
   }, []);

   // Save to storage on change
   useEffect(() => {
      storage.save(state);
   }, [state]);

   // Check for Badges & Module Completion
   useEffect(() => {
      // Check Module Completion
      MODULES.forEach(module => {
         if (state.completedModules.includes(module.id)) return;

         const allLessonsComplete = module.lessons
            .filter(l => l.type === 'lesson')
            .every(l => state.completedLessons.includes(l.id));

         const scenarioComplete = module.lessons
            .find(l => l.type === 'challenge')
            ? !!state.scenarioScores[module.lessons.find(l => l.type === 'challenge').id]
            : true;

         // Unlock module if all lessons and scenario done
         if (allLessonsComplete && scenarioComplete) {
            dispatch({ type: ACTION_TYPES.COMPLETE_MODULE, payload: { moduleId: module.id } });
         }
      });

      // Check Badges
      BADGES.forEach(badge => {
         if (state.earnedBadges.includes(badge.id)) return;

         if (badge.condition(state, state.currentSessionLessons)) {
            dispatch({ type: ACTION_TYPES.UNLOCK_BADGE, payload: { badgeId: badge.id } });
            // Could trigger a toast notification here
            alert(`🏆 New Badge Unlocked: ${badge.name}!`);
         }
      });

   }, [state.completedLessons, state.scenarioScores, state.currentSessionLessons]);

   const value = {
      state,
      level: LEVELS.find(l => state.points >= l.minPoints && state.points <= l.maxPoints) || LEVELS[0],
      completeLesson: (lessonId, quizScore) => dispatch({ type: ACTION_TYPES.COMPLETE_LESSON, payload: { lessonId, quizScore } }),
      submitScenario: (lessonId, score) => dispatch({ type: ACTION_TYPES.SUBMIT_SCENARIO, payload: { lessonId, score } })
   };

   return (
      <UserProgressContext.Provider value={value}>
         {children}
      </UserProgressContext.Provider>
   );
}

export const useUserProgress = () => useContext(UserProgressContext);
