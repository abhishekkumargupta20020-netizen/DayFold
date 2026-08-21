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
      { name: 'Moong dal chilla with mint chutney', protein: 18, veg: true },
      { name: 'Paneer bhurji with 2 multigrain rotis', protein: 22, veg: true },
      { name: 'Besan chilla with a bowl of curd', protein: 16, veg: true },
      { name: 'Vegetable poha with peanuts & sprouts', protein: 14, veg: true },
      { name: 'Egg bhurji with 2 whole-wheat toasts', protein: 20 },
    ],
  },
  {
    id: 'lunch',
    label: 'Lunch',
    time: '1 – 2 PM',
    items: [
      { name: 'Dal tadka + brown rice + salad', protein: 20, veg: true },
      { name: 'Rajma + rice with cucumber salad', protein: 18, veg: true },
      { name: 'Grilled paneer tikka + roti + sabzi', protein: 24, veg: true },
      { name: 'Chicken curry (low oil) + 2 rotis', protein: 28 },
      { name: 'Fish curry + brown rice', protein: 26 },
    ],
  },
  {
    id: 'snacks',
    label: 'Evening Snacks',
    time: '4 – 6 PM',
    items: [
      { name: 'Roasted chana', protein: 13, veg: true },
      { name: 'Sprouts chaat with lemon & onion', protein: 15, veg: true },
      { name: 'Peanut butter on whole-wheat toast', protein: 12, veg: true },
      { name: 'Chaas / buttermilk with roasted cumin', protein: 8, veg: true },
      { name: 'Sattu drink with lemon', protein: 10, veg: true },
      { name: 'Boiled eggs (2) or paneer cubes', protein: 12 },
    ],
  },
  {
    id: 'dinner',
    label: 'Dinner',
    time: '8 – 9 PM',
    items: [
      { name: 'Paneer tikka with sautéed veggies', protein: 20, veg: true },
      { name: 'Dal palak + 2 rotis', protein: 17, veg: true },
      { name: 'Soya chunk curry + roti', protein: 26, veg: true },
      { name: 'Dal khichdi with curd', protein: 16, veg: true },
      { name: 'Tandoori chicken + salad', protein: 27 },
    ],
  },
]

export const DIET_TIPS = [
  'Pair dal with rice or roti — together they form a complete protein.',
  'Aim for roughly 1.2–1.6 g of protein per kg of body weight daily.',
  'Steam, roast or grill instead of deep-frying to keep meals light.',
  'Curd and buttermilk aid digestion and add extra protein.',
]
