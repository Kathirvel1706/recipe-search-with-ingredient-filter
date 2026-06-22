import { Recipe } from "./types.js";

export const CURATED_RECIPES: Recipe[] = [
  {
    id: "sundried-tomato-pasta",
    title: "Sun-Dried Tomato & Basil Garlic Pasta",
    description: "A fast, aromatic Mediterranean pasta tossed with sun-dried tomatoes, toasted garlic slices, fresh basil, and finished with a pinch of red pepper flakes and grated Parmesan.",
    prepTime: 10,
    cookTime: 12,
    servings: 2,
    difficulty: "Easy",
    cuisine: "Italian",
    calories: 450,
    macros: {
      protein: "14g",
      carbs: "62g",
      fat: "16g"
    },
    dietLabels: ["Vegetarian"],
    ingredients: [
      { name: "Pasta (Spaghetti or Penne)", amount: "200g", primaryCategory: "Pantry" },
      { name: "Sun-dried tomatoes in oil", amount: "1/2 cup (sliced)", primaryCategory: "Pantry" },
      { name: "Olive oil", amount: "2 tbsp", primaryCategory: "Pantry" },
      { name: "Garlic", amount: "4 cloves (sliced thin)", primaryCategory: "Produce" },
      { name: "Fresh Basil", amount: "1/2 cup (torn)", primaryCategory: "Produce" },
      { name: "Red Pepper Flakes", amount: "1/2 tsp", primaryCategory: "Spices" },
      { name: "Parmesan Cheese", amount: "1/4 cup (grated)", primaryCategory: "Dairy" },
      { name: "Salt and Black Pepper", amount: "to taste", primaryCategory: "Spices" }
    ],
    instructions: [
      { step: 1, text: "Bring a large pot of salted water to a boil. Cook the pasta according to package instructions until al dente.", durationMinutes: 9 },
      { step: 2, text: "While pasta cooks, heat olive oil in a wide skillet over medium-low heat. Add the sliced garlic and red pepper flakes. Cook slowly until the garlic is golden and fragrant, about 2 minutes.", durationMinutes: 2 },
      { step: 3, text: "Stir in the sliced sun-dried tomatoes and cook for another minute to heat through.", durationMinutes: 1 },
      { step: 4, text: "Drain pasta, reserving 1/4 cup of pasta water. Toss the pasta directly into the skillet with the garlic and tomatoes.", durationMinutes: 1 },
      { step: 5, text: "Add half of the fresh basil, grated Parmesan, and a splash of reserved pasta water. Toss vigorously on low heat to form a glossy sauce.", durationMinutes: 2 },
      { step: 6, text: "Garnish with the remaining fresh basil, extra Parmesan, and cracked black pepper. Serve warm." }
    ],
    substitutes: [
      { original: "Parmesan Cheese", safeAlternative: "Nutritional Yeast", note: "Adds a similar savory, cheesy bite for a completely vegan version." },
      { original: "Fresh Basil", safeAlternative: "Baby Spinach or Dried Oregano", note: "Spinach will wilt nicely into the hot pasta, adding robust greens." }
    ],
    imageSearchQuery: "sun-dried tomato olive oil pasta basil",
    smartPairings: ["Garlic bread", "Arugula & lemon salad", "Chilled Pinot Grigio"]
  },
  {
    id: "avocado-chickpea-salad",
    title: "Zesty Avocado Chickpea Medley",
    description: "A super refreshing, cold, high-fiber salad loaded with buttery avocado, crunchy cucumbers, savory feta, and protein-packed chickpeas with a lively lemon-herb dressing.",
    prepTime: 10,
    cookTime: 0,
    servings: 3,
    difficulty: "Easy",
    cuisine: "Mediterranean",
    calories: 320,
    macros: {
      protein: "11g",
      carbs: "28g",
      fat: "19g"
    },
    dietLabels: ["Vegetarian", "Gluten-Free", "Low-Carb"],
    ingredients: [
      { name: "Canned Chickpeas (Garbanzo Beans)", amount: "1 can (400g), drained & rinsed", primaryCategory: "Pantry" },
      { name: "Ripe Avocado", amount: "1 large (cubed)", primaryCategory: "Produce" },
      { name: "English Cucumber", amount: "1/2 (diced)", primaryCategory: "Produce" },
      { name: "Cherry Tomatoes", amount: "1 cup (halved)", primaryCategory: "Produce" },
      { name: "Feta Cheese", amount: "1/2 cup (crumbled)", primaryCategory: "Dairy" },
      { name: "Lemon", amount: "1 juice & zest", primaryCategory: "Produce" },
      { name: "Extra Virgin Olive Oil", amount: "2 tbsp", primaryCategory: "Pantry" },
      { name: "Fresh Parsley or Cilantro", amount: "1/4 cup (finely chopped)", primaryCategory: "Produce" },
      { name: "Dried Oregano", amount: "1/2 tsp", primaryCategory: "Spices" }
    ],
    instructions: [
      { step: 1, text: "Drain and thoroughly rinse the canned chickpeas. Shake off excess moisture to ensure the dressing adheres well.", durationMinutes: 2 },
      { step: 2, text: "In a small bowl, whisk together the olive oil, freshly squeezed lemon juice, lemon zest, dried oregano, salt, and pepper to draft the dressing.", durationMinutes: 3 },
      { step: 3, text: "In a large mixing bowl, combine chickpeas, diced cucumber, and halved cherry tomatoes.", durationMinutes: 2 },
      { step: 4, text: "Drizzle dressing over the vegetable mixture and toss to combine evenly. This can sit for 10 minutes to let flavors fuse.", durationMinutes: 10 },
      { step: 5, text: "Just before serving, gently fold in the cubed avocado, crumbled feta cheese, and chopped fresh parsley to avoid bruising the avocado.", durationMinutes: 2 }
    ],
    substitutes: [
      { original: "Feta Cheese", safeAlternative: "Kalamata Olives", note: "Provides a salty, briny depth suitable for vegan diets." },
      { original: "Canned Chickpeas", safeAlternative: "Canned Cannellini or Black Beans", note: "Smooth texture that pairs perfectly with avocado and citrus." }
    ],
    imageSearchQuery: "avocado chickpea cucumber tomatoes feta salad",
    smartPairings: ["Warm pita wedges", "Grilled skewers", "Sparkling water with lime"]
  },
  {
    id: "creamy-garlic-chicken",
    title: "Tuscan Skillet Garlic Herb Chicken",
    description: "Succulent pan-seared chicken breast simmered in a luscious garlic, spinach, cream, and cherry tomato reduction sauce. An outstanding high-protein comfort dinner.",
    prepTime: 12,
    cookTime: 18,
    servings: 2,
    difficulty: "Medium",
    cuisine: "Italian",
    calories: 540,
    macros: {
      protein: "42g",
      carbs: "8g",
      fat: "38g"
    },
    dietLabels: ["Gluten-Free", "Keto", "Low-Carb"],
    ingredients: [
      { name: "Chicken Breasts", amount: "2 whole (cutlets)", primaryCategory: "Meat" },
      { name: "Heavy Cream", amount: "1/2 cup", primaryCategory: "Dairy" },
      { name: "Garlic", amount: "5 cloves (minced)", primaryCategory: "Produce" },
      { name: "Baby Spinach", amount: "2 cups (fresh)", primaryCategory: "Produce" },
      { name: "Cherry Tomatoes", amount: "1/2 cup (halved)", primaryCategory: "Produce" },
      { name: "Olive oil", amount: "1 tbsp", primaryCategory: "Pantry" },
      { name: "Butter", amount: "1 tbsp", primaryCategory: "Dairy" },
      { name: "Italian Seasoning", amount: "1 tsp", primaryCategory: "Spices" },
      { name: "Parmesan Cheese", amount: "3 tbsp (grated)", primaryCategory: "Dairy" }
    ],
    instructions: [
      { step: 1, text: "Pat chicken breasts dry and season both sides generously with Italian seasoning, salt, and pepper.", durationMinutes: 3 },
      { step: 2, text: "Heat olive oil and butter in a large skillet over medium-high heat. Sear chicken breasts for 5-6 minutes on each side until gorgeous golden brown and cooked through (165°F inner temp). Remove chicken and cover with foil.", durationMinutes: 12 },
      { step: 3, text: "In the same skillet, lower heat to medium. Add minced garlic and cook for 1 minute until highly aromatic. Add halved cherry tomatoes and cook until they begin to soften.", durationMinutes: 2 },
      { step: 4, text: "Pour in the heavy cream and let simmer gently for 2 minutes.", durationMinutes: 2 },
      { step: 5, text: "Stir in baby spinach and grated Parmesan. Let the spinach wilt and the sauce thicken, stirring frequently for about 2 minutes.", durationMinutes: 2 },
      { step: 6, text: "Return chicken breasts and resting juices back into the skillet. Spoon the rich Tuscan garlic sauce over the chicken and simmer for 1 final minute. Garnish with a bit more cheese and serve.", durationMinutes: 1 }
    ],
    substitutes: [
      { original: "Heavy Cream", safeAlternative: "Full-Fat Coconut Cream", note: "Yields a rich body with a very subtle sweet aroma." },
      { original: "Chicken Breasts", safeAlternative: "Firm Tofu blocks or Turkey Cutlets", note: "Tofu should be pressed dry and seared crisp prior to boiling in the sauce." }
    ],
    imageSearchQuery: "tuscan creamy garlic chicken breast skillet spinach tomatoes",
    smartPairings: ["Cauliflower rice", "Roasted asparagus", "Crusty french bread"]
  },
  {
    id: "coconut-tofu-curry",
    title: "Golden Coconut Red Curry Tofu Bowl",
    description: "An authentic, warming vegan curry loaded with pan-crisped tofu triangles, bell peppers, carrots, and sweet green peas suspended in a mildly spicy coconut broth.",
    prepTime: 15,
    cookTime: 15,
    servings: 3,
    difficulty: "Medium",
    cuisine: "Thai",
    calories: 380,
    macros: {
      protein: "15g",
      carbs: "22g",
      fat: "26g"
    },
    dietLabels: ["Vegan", "Vegetarian", "Gluten-Free"],
    ingredients: [
      { name: "Extra Firm Tofu", amount: "1 block (400g), pressed", primaryCategory: "Pantry" },
      { name: "Canned Coconut Milk", amount: "1 can (400ml)", primaryCategory: "Pantry" },
      { name: "Thai Red Curry Paste", amount: "2 tbsp", primaryCategory: "Pantry" },
      { name: "Red Bell Pepper", amount: "1 (sliced thin)", primaryCategory: "Produce" },
      { name: "Carrot", amount: "1 large (sliced on bias)", primaryCategory: "Produce" },
      { name: "Soy Sauce or Tamari", amount: "2 tbsp", primaryCategory: "Pantry" },
      { name: "Maple Syrup", amount: "1 tbsp", primaryCategory: "Pantry" },
      { name: "Coconut Oil", amount: "1 tbsp", primaryCategory: "Pantry" },
      { name: "Lime", amount: "1/2 (cut into wedges)", primaryCategory: "Produce" }
    ],
    instructions: [
      { step: 1, text: "Press tofu under a heavy plate wrapped in paper towels for 10 minutes to drain water. Cut into 1-inch cubes or triangles.", durationMinutes: 10 },
      { step: 2, text: "Heat half of the coconut oil in a non-stick frying pan or wok. Pan-fry the tofu cubes, tossing occasionally, until they are beautifully golden and crispy on multiple sides. Set aside.", durationMinutes: 8 },
      { step: 3, text: "Heat remaining oil in the same pan over medium-high heat. Add curry paste and whisk/stir for 1 minute to release aromatic oils.", durationMinutes: 1 },
      { step: 4, text: "Slowly pour in coconut milk while stirring to dissolve the paste. Add soy sauce and maple syrup. Bring to a gentle boil.", durationMinutes: 2 },
      { step: 5, text: "Add the sliced red bell peppers and carrots. Simmer on medium-low for 5-6 minutes until vegetables are tender-crisp.", durationMinutes: 6 },
      { step: 6, text: "Fold in the crisped tofu and simmer for 2 minutes to soak up flavors. Squeeze fresh lime juice over the pot. Serve atop jasmine or brown rice.", durationMinutes: 2 }
    ],
    substitutes: [
      { original: "Tofu", safeAlternative: "Cubed Chicken Breast or Shrimp", note: "Cook meat entirely in the skillet before setting aside, and add at the final step." },
      { original: "Red Curry Paste", safeAlternative: "Yellow Curry Paste or Madras Curry Powder", note: "Adjust amounts to taste; yellow paste is milder, powder is more earthy." }
    ],
    imageSearchQuery: "thai tofu red coconut curry bell peppers bowl jasmine rice",
    smartPairings: ["Jasmine Rice", "Steamed Edamame", "Chilled Thai iced tea"]
  },
  {
    id: "crispy-blackbean-tacos",
    title: "Crispy Black Bean & Corn Tacos",
    description: "Sizzling corn tortillas folded over a smoky, spiced blend of black beans, sweet golden corn, melted Cheddar, and finished with refreshing cilantro lime crema.",
    prepTime: 10,
    cookTime: 10,
    servings: 2,
    difficulty: "Easy",
    cuisine: "Mexican",
    calories: 410,
    macros: {
      protein: "16g",
      carbs: "48g",
      fat: "18g"
    },
    dietLabels: ["Vegetarian", "Gluten-Free"],
    ingredients: [
      { name: "Canned Black Beans", amount: "1 can (400g), drained", primaryCategory: "Pantry" },
      { name: "Sweet Corn", amount: "1/2 cup (canned or frozen)", primaryCategory: "Pantry" },
      { name: "Tortillas (Corn or Flour)", amount: "4 small", primaryCategory: "Pantry" },
      { name: "Cheddar Cheese", amount: "1/2 cup (shredded)", primaryCategory: "Dairy" },
      { name: "Cumin and Chili Powder", amount: "1 tsp each", primaryCategory: "Spices" },
      { name: "Greek Yogurt or Sour Cream", amount: "3 tbsp", primaryCategory: "Dairy" },
      { name: "Cilantro", amount: "1/4 cup (chopped)", primaryCategory: "Produce" },
      { name: "Lime", amount: "1/2 (juiced)", primaryCategory: "Produce" },
      { name: "Olive oil", amount: "1 tbsp", primaryCategory: "Pantry" }
    ],
    instructions: [
      { step: 1, text: "In a small bowl, prepare the crema by combining sour cream/Greek yogurt, chopped cilantro, a squeeze of lime juice, and a pinch of salt. Set aside in fridge.", durationMinutes: 4 },
      { step: 2, text: "Heat 1 tsp olive oil in a skillet over medium heat. Add drained black beans, corn, cumin, chili powder, and a splash of water to moisten. Mash a small portion of the beans with a fork to form a chunky bind. Cook for 4 minutes until hot.", durationMinutes: 4 },
      { step: 3, text: "Wipe the skillet clean. Heat a drizzle of olive oil, place tortillas flat in the skillet and toast on one side for 30 seconds.", durationMinutes: 1 },
      { step: 4, text: "Spoon the seasoned bean and corn mixture onto one half of each tortilla. Top with shredded Cheddar.", durationMinutes: 1 },
      { step: 5, text: "Fold the tortilla over, pressing lightly with a spatula to sandwich the cheese. Fry for 2 minutes on each side until tortillas are incredibly crispy and cheese is completely melted.", durationMinutes: 4 },
      { step: 6, text: "Open carefully, drizzle with the cold cilantro crema, add sliced avocado or salsa if desired, and enjoy instantly." }
    ],
    substitutes: [
      { original: "Cheddar Cheese", safeAlternative: "Vegan Cheddar shreds", note: "Melts identically to classical cheddar cheese." },
      { original: "Tortillas", safeAlternative: "Lettuce Wraps", note: "Outstanding low-carb keto crunch adaptation." }
    ],
    imageSearchQuery: "crispy black bean corn tacos skillet cheese cilantro",
    smartPairings: ["Tortilla chips with salsa", "Chilled Mexican lager", "Fresh mango slices"]
  },
  {
    id: "sesame-beef-fry",
    title: "Spicy Sesame Ginger Beef Stir-Fry",
    description: "Tender strips of flank steak flash-seared and tossed with snappy broccoli florets in a rich, shiny, garlic-ginger sweet soy glaze. Fast and better than takeout.",
    prepTime: 15,
    cookTime: 8,
    servings: 2,
    difficulty: "Medium",
    cuisine: "Chinese",
    calories: 490,
    macros: {
      protein: "38g",
      carbs: "18g",
      fat: "28g"
    },
    dietLabels: ["Dairy-Free"],
    ingredients: [
      { name: "Flank Steak or Sirloin", amount: "300g (sliced thinly)", primaryCategory: "Meat" },
      { name: "Broccoli", amount: "1 head (cut into small florets)", primaryCategory: "Produce" },
      { name: "Soy Sauce", amount: "3 tbsp", primaryCategory: "Pantry" },
      { name: "Toasted Sesame Oil", amount: "1 tbsp", primaryCategory: "Pantry" },
      { name: "Brown Sugar or Honey", amount: "1 tbsp", primaryCategory: "Pantry" },
      { name: "Fresh Ginger", amount: "1 tbsp (grated)", primaryCategory: "Produce" },
      { name: "Garlic", amount: "3 cloves (minced)", primaryCategory: "Produce" },
      { name: "Toasted Sesame Seeds", amount: "1 tsp", primaryCategory: "Spices" },
      { name: "Cornstarch", amount: "1 tsp", primaryCategory: "Pantry" },
      { name: "Sriracha or Chili Flakes", amount: "1 tsp", primaryCategory: "Spices" }
    ],
    instructions: [
      { step: 1, text: "In a medium bowl, whisk together the soy sauce, brown sugar, grated ginger, minced garlic, sesame oil, cornstarch, and Sriracha to craft the glaze.", durationMinutes: 4 },
      { step: 2, text: "Toss the thinly sliced beef in half of this soy glaze, letting it marinate for 10 minutes at room temperature.", durationMinutes: 10 },
      { step: 3, text: "Heat a large skillet or wok on high heat until smoking. Add 1 tbsp cooking oil. Flash-fry beef slices in a single layer for 1-2 minutes until caramelized. Remove beef instantly from skillet.", durationMinutes: 2 },
      { step: 4, text: "Into the same hot skillet, add broccoli florets and 2 tbsp water. Toss and cover to let broccoli steam for 2 minutes until vibrant green yet crispy.", durationMinutes: 2 },
      { step: 5, text: "Pour in the remaining glaze sauce and bring to a simmer to let it thicken, about 1 minute.", durationMinutes: 1 },
      { step: 6, text: "Add beef back into skillet, folding everything together for 1 final minute to envelope in the glossy glaze. Sprinkle sesame seeds and serve loaded on grain bowls.", durationMinutes: 1 }
    ],
    substitutes: [
      { original: "Flank Steak", safeAlternative: "Sliced Chicken Breasts or Pork Tenderloin", note: "Cook times should be increased slightly to ensure white meats cook fully." },
      { original: "Soy Sauce", safeAlternative: "Tamari or Coconut Aminos", note: "Keeps the dish perfectly gluten-free or soy-free respectively." }
    ],
    imageSearchQuery: "sesame beef beef stir fry broccoli skillet ginger garlic",
    smartPairings: ["Steamed brown rice", "Stir-fried cabbage", "Hot green tea"]
  }
];

export const COMMON_INGREDIENTS = {
  Produce: ["Garlic", "Onion", "Avocado", "Lemon", "Lime", "Broccoli", "Tomato", "Baby Spinach", "Fresh Basil", "Fresh Parsley", "Ginger", "Bell Pepper", "Carrot", "Potato", "Cucumber"],
  Meat: ["Chicken Breast", "Beef Steak", "Pork Loin", "Ground Turkey", "Bacon", "Shrimp", "Salmon Salmon"],
  Dairy: ["Heavy Cream", "Parmesan Cheese", "Cheddar Cheese", "Butter", "Greek Yogurt", "Feta Cheese", "Eggs", "Milk"],
  Pantry: ["Pasta", "Chickpeas", "Canned Black Beans", "Coconut Milk", "Red Curry Paste", "Soy Sauce", "Tamari", "Honey", "Maple Syrup", "Olive Oil", "Sesame Oil", "Rice", "Quinoa", "Oatmeal", "Tortillas", "Flour"]
};
