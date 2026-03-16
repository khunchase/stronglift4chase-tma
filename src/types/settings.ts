// Ported from AppSettings.swift

import { LiftType } from './workout';

export type WeightUnit = 'kg' | 'lb';

export interface PerLiftSettings {
  increment: number;
  deloadPercentage: number;
  failuresBeforeDeload: number;
  restTime: number; // seconds
  startWeight: number;
}

export interface AppSettings {
  id: string;
  weightUnit: WeightUnit;
  warmUpsEnabled: boolean;
  userName: string;
  userAge: number;
  lifts: Record<LiftType, PerLiftSettings>;
}

export function createDefaultSettings(): AppSettings {
  return {
    id: crypto.randomUUID(),
    weightUnit: 'kg',
    warmUpsEnabled: true,
    userName: '',
    userAge: 0,
    lifts: {
      [LiftType.Squat]: {
        increment: 5,
        deloadPercentage: 10,
        failuresBeforeDeload: 3,
        restTime: 180,
        startWeight: 20,
      },
      [LiftType.BenchPress]: {
        increment: 2.5,
        deloadPercentage: 10,
        failuresBeforeDeload: 3,
        restTime: 90,
        startWeight: 20,
      },
      [LiftType.BarbellRow]: {
        increment: 2.5,
        deloadPercentage: 10,
        failuresBeforeDeload: 3,
        restTime: 90,
        startWeight: 30,
      },
      [LiftType.OverheadPress]: {
        increment: 2.5,
        deloadPercentage: 10,
        failuresBeforeDeload: 3,
        restTime: 90,
        startWeight: 20,
      },
      [LiftType.Deadlift]: {
        increment: 5,
        deloadPercentage: 10,
        failuresBeforeDeload: 3,
        restTime: 180,
        startWeight: 40,
      },
    },
  };
}

// Weight conversion utilities

export function displayWeight(weightKg: number, unit: WeightUnit): number {
  return unit === 'lb' ? weightKg * 2.20462 : weightKg;
}

export function toKg(displayWeight: number, unit: WeightUnit): number {
  return unit === 'lb' ? displayWeight / 2.20462 : displayWeight;
}

export function formatWeight(weightKg: number, unit: WeightUnit): string {
  const value = displayWeight(weightKg, unit);
  if (value % 1 === 0) return `${Math.round(value)} ${unit}`;
  if ((value * 10) % 1 === 0) return `${value.toFixed(1)} ${unit}`;
  return `${value.toFixed(2)} ${unit}`;
}
