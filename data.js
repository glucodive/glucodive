/**
 * GLUCODIVE DATA STORE
 * Curated exercises, nutritional plans, and mindset quotes.
 */

const DATA = {
  // EXERCISES
  exercises: [
    { id: 'ex001', name: 'Barbell Back Squats', target: 'Quads / Glutes', bodyPart: 'Legs', level: 'beginner', reps: '8-12', sets: 3, svg: 'leg' },
    { id: 'ex002', name: 'Bulgarian Split Squats', target: 'Quads / Balance', bodyPart: 'Legs', level: 'intermediate', reps: '10 ea', sets: 3, svg: 'leg' },
    { id: 'ex003', name: 'Deadlifts', target: 'Posterior Chain', bodyPart: 'Back/Legs', level: 'advanced', reps: '5-8', sets: 4, svg: 'back' },
    { id: 'ex004', name: 'Push-ups', target: 'Chest / Triceps', bodyPart: 'Push', level: 'beginner', reps: '12-15', sets: 3, svg: 'chest' },
    { id: 'ex005', name: 'Dumbbell Bench Press', target: 'Chest', bodyPart: 'Push', level: 'beginner', reps: '10-12', sets: 3, svg: 'chest' },
    { id: 'ex006', name: 'Weighted Pull-ups', target: 'Lats / Biceps', bodyPart: 'Pull', level: 'advanced', reps: '6-10', sets: 4, svg: 'back' },
    { id: 'ex007', name: 'Lat Pulldowns', target: 'Lats', bodyPart: 'Pull', level: 'beginner', reps: '10-12', sets: 3, svg: 'back' },
    { id: 'ex008', name: 'Overhead Press', target: 'Shoulders', bodyPart: 'Push', level: 'beginner', reps: '8-12', sets: 3, svg: 'shoulder' },
    { id: 'ex009', name: 'Plank', target: 'Core Stability', bodyPart: 'Core', level: 'beginner', reps: '45s', sets: 3, svg: 'core' },
    { id: 'ex010', name: 'Hanging Leg Raises', target: 'Abs', bodyPart: 'Core', level: 'intermediate', reps: '12-15', sets: 3, svg: 'core' },
    { id: 'ex011', name: 'Dumbbell Rows', target: 'Back', bodyPart: 'Pull', level: 'beginner', reps: '10-12', sets: 3, svg: 'back' },
    { id: 'ex012', name: 'Face Pulls', target: 'Rear Delts', bodyPart: 'Shoulders', level: 'beginner', reps: '15-20', sets: 3, svg: 'shoulder' }
  ],

  // REGIONAL PLATES
  regionalPlates: {
    'India': {
      meals: [
        { name: 'Paneer / Tofu Scramble with Spinach', macros: 'High Protein', foods: 'Paneer, spinach, tomatoes, turmeric' },
        { name: 'Dal Tadka with Brown Rice & Salad', macros: 'Complex Carbs', foods: 'Lentils, cumin, garlic, greens' },
        { name: 'Grilled Chicken / Soya Tikka', macros: 'Lean Protein', foods: 'Chicken breast or soy, yogurt, spices' }
      ],
      staples: 'Lentils, Chickpeas, Basmati, Seasonal Greens'
    },
    'South Asia': {
      meals: [
        { name: 'Fish Curry with Steamed Greens', macros: 'Omega-3', foods: 'White fish, mustard seeds, coconut milk' },
        { name: 'Red Lentil Stew (Dal)', macros: 'Plant Protein', foods: 'Masoor dal, onion, ginger, chili' },
        { name: 'Chickpea Salad with Lime', macros: 'Fiber', foods: 'Boiled chana, cucumber, cilantro' }
      ],
      staples: 'Rice, Lentils, Tropical Fruits, Spices'
    },
    'East Asia': {
      meals: [
        { name: 'Miso Glazed Salmon & Bok Choy', macros: 'Lean Protein', foods: 'Salmon, miso, ginger, greens' },
        { name: 'Tofu & Vegetable Stir-fry', macros: 'High Volume', foods: 'Firm tofu, broccoli, peppers, soy' },
        { name: 'Egg Drop Soup with Chicken', macros: 'Satiety', foods: 'Eggs, broth, scallions, shredded chicken' }
      ],
      staples: 'Tofu, Soy, Mushrooms, Seaweed, Rice'
    },
    'Middle East': {
      meals: [
        { name: 'Grilled Lamb Kebabs & Hummus', macros: 'High Protein', foods: 'Lamb/Beef, chickpeas, tahini' },
        { name: 'Tabbouleh with Grilled Halloumi', macros: 'Micronutrients', foods: 'Parsley, bulgur, tomato, halloumi' },
        { name: 'Shakshuka with Whole Grain Bread', macros: 'Nutrient Dense', foods: 'Eggs, tomato sauce, peppers, feta' }
      ],
      staples: 'Chickpeas, Olive Oil, Lamb, Yogurt, Grains'
    },
    'Europe': {
      meals: [
        { name: 'Mediterranean Baked Fish', macros: 'Healthy Fats', foods: 'Cod/Sea bass, olives, olive oil, lemon' },
        { name: 'Greek Salad with Grilled Chicken', macros: 'Lean Protein', foods: 'Chicken, feta, cucumber, olives' },
        { name: 'Lean Steak with Asparagus', macros: 'Zinc / Iron', foods: 'Sirloin, roasted asparagus, small potato' }
      ],
      staples: 'Dairy, Lean Meats, Olive Oil, Whole Wheat'
    },
    'North America': {
      meals: [
        { name: 'Grilled Chicken & Sweet Potato', macros: 'Classic Build', foods: 'Chicken breast, roasted sweet potato, broccoli' },
        { name: 'Turkey Burger Wraps', macros: 'Lean / Low Carb', foods: 'Ground turkey, lettuce wrap, avocado' },
        { name: 'Egg White Omelet with Avocado', macros: 'High Protein', foods: 'Egg whites, spinach, peppers, avocado' }
      ],
      staples: 'Chicken, Turkey, Oats, Berries, Avocados'
    }
  },

  // QUOTES
  quotes: [
    { text: "Discipline is doing what needs to be done, even if you don't want to do it.", author: "Unknown", cat: "Discipline" },
    { text: "The version of you that you want exists on the other side of repetition.", author: "Glucodive", cat: "Growth" },
    { text: "Pain is temporary. Pride is forever.", author: "Unknown", cat: "Training" },
    { text: "Suffer the pain of discipline or suffer the pain of regret.", author: "Jim Rohn", cat: "Discipline" },
    { text: "Your body is a temple, but only if you treat it like one.", author: "Unknown", cat: "Body" },
    { text: "The mind is the limit. As long as the mind can envision the fact that you can do something, you can do it.", author: "Arnold Schwarzenegger", cat: "Mindset" },
    { text: "Eat clean, stay strong.", author: "Glucodive", cat: "Fuel" },
    { text: "Discipline builds freedom.", author: "Glucodive", cat: "Training" },
    { text: "How you do anything is how you do everything.", author: "Zen Proverb", cat: "Mindset" },
    { text: "Win the morning, win the day.", author: "Unknown", cat: "Discipline" },
    { text: "A smooth sea never made a skilled sailor.", author: "Franklin D. Roosevelt", cat: "Mindset" },
    { text: "Amateurs wait for inspiration. Professionals get to work.", author: "Chuck Close", cat: "Discipline" }
  ]
};

// SVG Assets for Exercises
const SVG_ICONS = {
  leg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3v12c0 3 3 6 6 6s6-3 6-6V3"/><path d="M6 10h12"/><path d="M12 3v18"/></svg>`,
  back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 2c0 2 2 4 5 4s5-2 5-4"/><path d="M2 10c2 1 4 1 6 1s4 0 6-1 4-1 6-1"/><path d="M12 6v15"/><path d="M8 21h8"/></svg>`,
  chest: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4c-4 0-6 3-6 6s2 6 6 6 6-3 6-6-2-6-6-6z"/><path d="M2 10h4"/><path d="M18 10h4"/><path d="M12 16v4"/></svg>`,
  shoulder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 10s2-4 8-4 8 4 8 4"/><path d="M4 10c0 4 3 7 8 7s8-3 8-7"/><path d="M12 6v11"/></svg>`,
  core: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>`
};
