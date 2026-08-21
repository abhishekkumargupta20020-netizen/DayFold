export type Sex = 'male' | 'female'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete'
export type GoalKind = 'cut' | 'maintain' | 'bulk'

/** User body stats used by the BMI / calorie / protein calculators. */
export interface FitnessProfile {
  heightCm: number
  weightKg: number
  age: number
  sex: Sex
  activity: ActivityLevel
  goal: GoalKind
}

export const DEFAULT_PROFILE: FitnessProfile = {
  heightCm: 170,
  weightKg: 65,
  age: 25,
  sex: 'male',
  activity: 'moderate',
  goal: 'maintain',
}

export const ACTIVITY_OPTIONS: { id: ActivityLevel; label: string; factor: number }[] = [
  { id: 'sedentary', label: 'Sedentary — little exercise', factor: 1.2 },
  { id: 'light', label: 'Light — 1–2 workouts / week', factor: 1.375 },
  { id: 'moderate', label: 'Moderate — 3–4 workouts / week', factor: 1.55 },
  { id: 'active', label: 'Active — 5–6 workouts / week', factor: 1.725 },
  { id: 'athlete', label: 'Athlete — daily training', factor: 1.9 },
]

export const GOAL_OPTIONS: { id: GoalKind; label: string; kcalDelta: number; proteinPerKg: number }[] = [
  { id: 'cut', label: 'Lose fat', kcalDelta: -400, proteinPerKg: 2 },
  { id: 'maintain', label: 'Maintain', kcalDelta: 0, proteinPerKg: 1.6 },
  { id: 'bulk', label: 'Build muscle', kcalDelta: 300, proteinPerKg: 1.8 },
]

export interface BmiCategory {
  label: string
  tone: 'info' | 'success' | 'warning' | 'danger'
}

/** WHO adult BMI bands. */
export function bmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return { label: 'Underweight', tone: 'info' }
  if (bmi < 25) return { label: 'Healthy', tone: 'success' }
  if (bmi < 30) return { label: 'Overweight', tone: 'warning' }
  return { label: 'Obese', tone: 'danger' }
}

/** Position of a BMI value on the 14–36 display scale, as 0–100 %. */
export function bmiScalePct(bmi: number): number {
  return Math.min(100, Math.max(0, ((bmi - 14) / (36 - 14)) * 100))
}

export function bmiOf(weightKg: number, heightCm: number): number {
  const m = heightCm / 100
  return weightKg / (m * m)
}

/** Mifflin-St Jeor basal metabolic rate. */
export function bmrOf(p: FitnessProfile): number {
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age
  return p.sex === 'male' ? base + 5 : base - 161
}

export function activityFactor(level: ActivityLevel): number {
  return ACTIVITY_OPTIONS.find((a) => a.id === level)?.factor ?? 1.55
}

/** Daily calories to eat: BMR × activity, shifted by the goal. */
export function calorieTargetOf(p: FitnessProfile): number {
  const delta = GOAL_OPTIONS.find((g) => g.id === p.goal)?.kcalDelta ?? 0
  return Math.round(bmrOf(p) * activityFactor(p.activity)) + delta
}

/** Daily protein in grams for the chosen goal. */
export function proteinTargetOf(p: FitnessProfile): number {
  const perKg = GOAL_OPTIONS.find((g) => g.id === p.goal)?.proteinPerKg ?? 1.6
  return Math.round(p.weightKg * perKg)
}

export function profileIsValid(p: FitnessProfile): boolean {
  return (
    p.heightCm >= 90 && p.heightCm <= 250 &&
    p.weightKg >= 25 && p.weightKg <= 300 &&
    p.age >= 10 && p.age <= 100
  )
}
