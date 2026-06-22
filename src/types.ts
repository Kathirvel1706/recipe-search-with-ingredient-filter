/**
 * Shared Type Definitions for the PantryChef Recipe Finder
 */

export interface RecipeIngredient {
  name: string;
  amount: string;
  primaryCategory: string; // e.g., "Produce", "Pantry", "Meat", "Dairy", "Spices"
}

export interface RecipeInstruction {
  step: number;
  text: string;
  durationMinutes?: number; // Optional step timer
}

export interface RecipeSubstitute {
  original: string;
  safeAlternative: string;
  note: string;
}

export interface RecipeMacros {
  protein: string; // e.g., "24g"
  carbs: string;   // e.g., "12g"
  fat: string;     // e.g., "8g"
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  servings: number;
  difficulty: "Easy" | "Medium" | "Hard";
  cuisine: string; // e.g. "Italian", "Mexican", "Japanese"
  calories: number;
  macros: RecipeMacros;
  dietLabels: string[]; // e.g., "Gluten-Free", "Vegan", "Keto", etc.
  ingredients: RecipeIngredient[];
  instructions: RecipeInstruction[];
  matchingScore?: number; // Calculated dynamically if searched by available ingredients
  matchingIngredients?: string[];
  missingIngredients?: string[];
  substitutes?: RecipeSubstitute[];
  imageSearchQuery: string;
  smartPairings: string[];
  createdAt?: number;
}

export interface SearchFilters {
  query: string;
  ingredients: string[];
  diet: string; // "all", "vegan", "vegetarian", "keto", "gluten-free", "low-carb", "dairy-free"
  mealType: string; // "all", "breakfast", "lunch", "dinner", "snack", "dessert"
  prepTime: string; // "all", "quick" (<15m), "medium" (<30m), "standard" (<60m)
}

export interface RecipeCustomizationRequest {
  recipeId: string;
  action: "make-spicy" | "make-vegan" | "make-gluten-free" | "make-healthy" | "add-ingredient" | "custom";
  customPrompt?: string;
}
