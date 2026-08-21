/** Suggested workout split, Monday through Saturday (Sunday = rest). */
export interface PlanExercise {
  name: string
  sets: string
}

export interface PlanDay {
  /** 0 = Monday … 5 = Saturday */
  day: number
  focus: string
  duration: string
  exercises: PlanExercise[]
}

export const FITNESS_WEEK: PlanDay[] = [
  {
    day: 0,
    focus: 'Push — Chest, Shoulders & Triceps',
    duration: '40 min',
    exercises: [
      { name: 'Push-ups', sets: '3 × 12' },
      { name: 'Incline push-ups', sets: '3 × 10' },
      { name: 'Shoulder press (dumbbells)', sets: '3 × 10' },
      { name: 'Tricep dips (chair)', sets: '3 × 12' },
    ],
  },
  {
    day: 1,
    focus: 'Pull — Back & Biceps',
    duration: '40 min',
    exercises: [
      { name: 'Pull-ups or band rows', sets: '3 × 8' },
      { name: 'Bent-over dumbbell rows', sets: '3 × 10' },
      { name: 'Bicep curls', sets: '3 × 12' },
      { name: 'Superman hold', sets: '3 × 30 sec' },
    ],
  },
  {
    day: 2,
    focus: 'Legs — Quads, Hamstrings & Glutes',
    duration: '45 min',
    exercises: [
      { name: 'Bodyweight squats', sets: '3 × 15' },
      { name: 'Lunges', sets: '3 × 12 per leg' },
      { name: 'Glute bridge', sets: '3 × 15' },
      { name: 'Calf raises', sets: '3 × 20' },
    ],
  },
  {
    day: 3,
    focus: 'Core & Cardio',
    duration: '35 min',
    exercises: [
      { name: 'Plank', sets: '3 × 45 sec' },
      { name: 'Crunches', sets: '3 × 20' },
      { name: 'Russian twists', sets: '3 × 20' },
      { name: 'Brisk walk or jog', sets: '20 min' },
    ],
  },
  {
    day: 4,
    focus: 'Upper Body Strength',
    duration: '40 min',
    exercises: [
      { name: 'Diamond push-ups', sets: '3 × 10' },
      { name: 'Pike push-ups', sets: '3 × 10' },
      { name: 'Dumbbell rows', sets: '3 × 12' },
      { name: 'Hammer curls', sets: '3 × 12' },
    ],
  },
  {
    day: 5,
    focus: 'Full Body HIIT',
    duration: '30 min',
    exercises: [
      { name: 'Jumping jacks', sets: '3 × 40' },
      { name: 'Burpees', sets: '3 × 10' },
      { name: 'Mountain climbers', sets: '3 × 30 sec' },
      { name: 'High knees', sets: '3 × 40 sec' },
    ],
  },
]

export interface DietItem {
  name: string
  /** Approximate protein per serving, in grams. */
  protein: number
  veg?: boolean
  /** Raw ingredients and quantities used to hit the protein figure. */
  portion: string
}

export interface MealSection {
  id: 'breakfast' | 'lunch' | 'snacks' | 'dinner'
  label: string
  time: string
  items: DietItem[]
}

/** Healthy Indian meal suggestions, high in protein. */
export const INDIAN_DIET: MealSection[] = [
  {
    id: 'breakfast',
    label: 'Breakfast',
    time: '7 – 9 AM',
    items: [
      { name: 'Moong dal chilla with mint chutney', protein: 18, veg: true, portion: '100 g moong dal (dry, soaked & ground) + spices' },
      { name: 'Paneer bhurji with 2 multigrain rotis', protein: 22, veg: true, portion: '100 g paneer + 2 rotis (60 g atta)' },
      { name: 'Besan chilla with a bowl of curd', protein: 16, veg: true, portion: '80 g besan + 150 g curd' },
      { name: 'Vegetable poha with peanuts & sprouts', protein: 14, veg: true, portion: '60 g poha + 30 g peanuts + 50 g moong sprouts' },
      { name: 'Egg bhurji with 2 whole-wheat toasts', protein: 20, portion: '3 eggs + 2 slices whole-wheat bread' },
    ],
  },
  {
    id: 'lunch',
    label: 'Lunch',
    time: '1 – 2 PM',
    items: [
      { name: 'Dal tadka + brown rice + salad', protein: 20, veg: true, portion: '80 g toor/moong dal (dry) + 70 g brown rice (dry)' },
      { name: 'Rajma + rice with cucumber salad', protein: 18, veg: true, portion: '80 g rajma (dry) + 70 g rice (dry)' },
      { name: 'Grilled paneer tikka + roti + sabzi', protein: 24, veg: true, portion: '120 g paneer + 1 roti (30 g atta)' },
      { name: 'Chicken curry (low oil) + 2 rotis', protein: 28, portion: '120 g chicken breast + 2 rotis (60 g atta)' },
      { name: 'Fish curry + brown rice', protein: 26, portion: '150 g fish (rohu/katla) + 70 g brown rice (dry)' },
    ],
  },
  {
    id: 'snacks',
    label: 'Evening Snacks',
    time: '4 – 6 PM',
    items: [
      { name: 'Roasted chana', protein: 12, veg: true, portion: '60 g roasted chana' },
      { name: 'Sprouts chaat with lemon & onion', protein: 15, veg: true, portion: '150 g moong sprouts' },
      { name: 'Peanut butter on whole-wheat toast', protein: 12, veg: true, portion: '2 tbsp peanut butter (32 g) + 2 slices bread' },
      { name: 'Chaas / buttermilk with roasted cumin', protein: 7, veg: true, portion: '300 ml (whipped from 200 g curd)' },
      { name: 'Sattu drink with lemon', protein: 8, veg: true, portion: '35 g sattu powder + lemon + water' },
      { name: 'Boiled eggs (2) or paneer cubes', protein: 12, portion: '2 eggs (or 60 g paneer)' },
    ],
  },
  {
    id: 'dinner',
    label: 'Dinner',
    time: '8 – 9 PM',
    items: [
      { name: 'Paneer tikka with sautéed veggies', protein: 20, veg: true, portion: '110 g paneer + capsicum & onion' },
      { name: 'Dal palak + 2 rotis', protein: 17, veg: true, portion: '50 g dal (dry) + spinach + 2 rotis (60 g atta)' },
      { name: 'Soya chunk curry + roti', protein: 26, veg: true, portion: '45 g soya chunks (dry) + 1 roti' },
      { name: 'Dal khichdi with curd', protein: 15, veg: true, portion: '30 g moong dal + 30 g rice + 150 g curd' },
      { name: 'Tandoori chicken + salad', protein: 27, portion: '130 g chicken breast + mixed salad' },
    ],
  },
]

export const DIET_TIPS = [
  'Pair dal with rice or roti — together they form a complete protein.',
  'Aim for roughly 1.2–1.6 g of protein per kg of body weight daily.',
  'Steam, roast or grill instead of deep-frying to keep meals light.',
  'Curd and buttermilk aid digestion and add extra protein.',
  'Portions list dry/raw weights — dal, rice and chana roughly double once cooked.',
]

/** A single exercise row in a user-customized plan day. */
export interface CustomExercise {
  id: string
  name: string
  sets: string
}

/** One editable plan day (0 = Monday … 5 = Saturday, 6 = Sunday). */
export interface PlanDayCustom {
  focus: string
  duration: string
  exercises: CustomExercise[]
}

/** User-customized weekly plan, keyed by day index. Missing keys fall back to defaults. */
export type CustomPlan = Record<number, PlanDayCustom>

export const DEFAULT_SUNDAY: PlanDayCustom = {
  focus: 'Rest & recovery',
  duration: '—',
  exercises: [],
}

/** Materialize a full editable day from the built-in defaults. */
export function defaultDay(d: number): PlanDayCustom {
  if (d === 6) return { ...DEFAULT_SUNDAY, exercises: [] }
  const def = FITNESS_WEEK[d]
  return {
    focus: def.focus,
    duration: def.duration,
    exercises: def.exercises.map((e) => ({ id: `ex_${d}_${e.name.replace(/\W+/g, '').slice(0, 12)}`, name: e.name, sets: e.sets })),
  }
}

/** A single food item in a user-customized diet meal. */
export interface CustomDietItem {
  id: string
  name: string
  protein: number
  portion: string
  veg?: boolean
}

/** User-customized diet, keyed by meal id ('breakfast' | 'lunch' | 'snacks' | 'dinner'). */
export type CustomDiet = Record<string, CustomDietItem[]>

/** Materialize the built-in items of a meal as editable rows. */
export function defaultMealItems(mealId: string): CustomDietItem[] {
  const meal = INDIAN_DIET.find((m) => m.id === mealId)
  if (!meal) return []
  return meal.items.map((it) => ({
    id: `di_${mealId}_${it.name.replace(/\W+/g, '').slice(0, 12)}`,
    name: it.name,
    protein: it.protein,
    portion: it.portion,
    veg: it.veg,
  }))
}
