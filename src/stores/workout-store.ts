import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { WorkoutSession } from '../types/workout';

interface WorkoutStore {
  // Active workout
  activeWorkout: WorkoutSession | null;
  // Completed history (loaded from Supabase, cached locally)
  history: WorkoutSession[];

  // Actions
  startWorkout: (session: WorkoutSession) => void;
  completeSet: (exerciseId: string, setId: string, reps?: number) => void;
  resetSet: (exerciseId: string, setId: string) => void;
  updateSetReps: (exerciseId: string, setId: string, reps: number) => void;
  finishWorkout: () => void;
  cancelWorkout: () => void;
  setHistory: (sessions: WorkoutSession[]) => void;
  addToHistory: (session: WorkoutSession) => void;
}

export const useWorkoutStore = create<WorkoutStore>()(
  persist(
    (set) => ({
      activeWorkout: null,
      history: [],

      startWorkout: (session) => set({ activeWorkout: session }),

      completeSet: (exerciseId, setId, reps) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          const workout = structuredClone(state.activeWorkout);
          const exercise = workout.exercises.find((e) => e.id === exerciseId);
          if (!exercise) return state;
          const setEntry = exercise.sets.find((s) => s.id === setId);
          if (!setEntry) return state;

          setEntry.reps = reps ?? setEntry.targetReps;
          setEntry.isCompleted = true;
          setEntry.completedAt = new Date().toISOString();

          workout.updatedAt = new Date().toISOString();
          return { activeWorkout: workout };
        }),

      resetSet: (exerciseId, setId) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          const workout = structuredClone(state.activeWorkout);
          const exercise = workout.exercises.find((e) => e.id === exerciseId);
          if (!exercise) return state;
          const setEntry = exercise.sets.find((s) => s.id === setId);
          if (!setEntry) return state;

          setEntry.reps = 0;
          setEntry.isCompleted = false;
          setEntry.completedAt = null;

          workout.updatedAt = new Date().toISOString();
          return { activeWorkout: workout };
        }),

      updateSetReps: (exerciseId, setId, reps) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          const workout = structuredClone(state.activeWorkout);
          const exercise = workout.exercises.find((e) => e.id === exerciseId);
          if (!exercise) return state;
          const setEntry = exercise.sets.find((s) => s.id === setId);
          if (!setEntry) return state;

          setEntry.reps = reps;
          workout.updatedAt = new Date().toISOString();
          return { activeWorkout: workout };
        }),

      finishWorkout: () =>
        set((state) => {
          if (!state.activeWorkout) return state;
          const workout = structuredClone(state.activeWorkout);
          workout.isCompleted = true;
          workout.updatedAt = new Date().toISOString();
          return {
            activeWorkout: null,
            history: [workout, ...state.history],
          };
        }),

      cancelWorkout: () => set({ activeWorkout: null }),

      setHistory: (sessions) => set({ history: sessions }),

      addToHistory: (session) =>
        set((state) => ({
          history: [session, ...state.history],
        })),
    }),
    {
      name: 'stronglift-workout',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        activeWorkout: state.activeWorkout,
        history: state.history,
      }),
    }
  )
);
