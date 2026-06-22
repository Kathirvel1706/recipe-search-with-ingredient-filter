import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { CURATED_RECIPES } from "./src/curatedRecipes.js";
import { Recipe, SearchFilters } from "./src/types.js";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;
const HOST = "0.0.0.0";

// Helper: check if Gemini API key is configured
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// Local Ingredient Filtering fallback algorithm
function filterRecipesLocally(filters: SearchFilters): Recipe[] {
  let results = [...CURATED_RECIPES];

  // 1. Text Query Search (title, description, cuisine, ingredients)
  if (filters.query && filters.query.trim() !== "") {
    const q = filters.query.toLowerCase().trim();
    results = results.filter((recipe) => {
      const matchTitle = recipe.title.toLowerCase().includes(q);
      const matchDesc = recipe.description.toLowerCase().includes(q);
      const matchCuisine = recipe.cuisine.toLowerCase().includes(q);
      const matchIngredients = recipe.ingredients.some((ing) =>
        ing.name.toLowerCase().includes(q)
      );
      return matchTitle || matchDesc || matchCuisine || matchIngredients;
    });
  }

  // 2. Diet Filters
  if (filters.diet && filters.diet !== "all") {
    const diet = filters.diet.toLowerCase();
    results = results.filter((recipe) =>
      recipe.dietLabels.some((label) => label.toLowerCase() === diet)
    );
  }

  // 3. Prep Time Filter
  if (filters.prepTime && filters.prepTime !== "all") {
    results = results.filter((recipe) => {
      const totalTime = recipe.prepTime + recipe.cookTime;
      if (filters.prepTime === "quick") return totalTime <= 15;
      if (filters.prepTime === "medium") return totalTime <= 30;
      if (filters.prepTime === "standard") return totalTime <= 60;
      return true;
    });
  }

  // 4. Calculate matching score based on Pantry/Ingredients
  if (filters.ingredients && filters.ingredients.length > 0) {
    const pantryLower = filters.ingredients.map((i) => i.toLowerCase().trim());
    
    results = results.map((recipe) => {
      const recipeIngs = recipe.ingredients.map((ing) => ing.name.toLowerCase());
      
      // Calculate intersection
      const matching: string[] = [];
      const missing: string[] = [];
      
      recipe.ingredients.forEach((ing) => {
        const nameLower = ing.name.toLowerCase();
        // Check if any pantry item is included in the recipe ingredient name or vice-versa
        const isMatched = pantryLower.some(
          (p) => nameLower.includes(p) || p.includes(nameLower)
        );
        if (isMatched) {
          matching.push(ing.name);
        } else {
          missing.push(ing.name);
        }
      });

      const score = recipe.ingredients.length > 0 
        ? Math.round((matching.length / recipe.ingredients.length) * 100) 
        : 0;

      return {
        ...recipe,
        matchingScore: score,
        matchingIngredients: matching,
        missingIngredients: missing,
      };
    });

    // Sort by matching score descending
    results.sort((a, b) => (b.matchingScore || 0) - (a.matchingScore || 0));
  } else {
    // No pantry filters, set scores to 100 or undefined
    results = results.map((r) => ({
      ...r,
      matchingScore: undefined,
      matchingIngredients: [],
      missingIngredients: r.ingredients.map((ing) => ing.name),
    }));
  }

  return results;
}

// Defining Gemini JSON schema mapping for a single Recipe
const recipeJsonSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING, description: "A unique URL-friendly string/slug identifier. E.g., crisp-chicken-tacos" },
    title: { type: Type.STRING, description: "Elegant, premium, and delicious naming for the recipe" },
    description: { type: Type.STRING, description: "A 1-2 sentence appetizing description detailing flavor notes" },
    prepTime: { type: Type.INTEGER, description: "Preparation time in minutes" },
    cookTime: { type: Type.INTEGER, description: "Active cook time in minutes" },
    servings: { type: Type.INTEGER, description: "Suggested portion servings" },
    difficulty: { type: Type.STRING, description: "Must be Easy, Medium, or Hard" },
    cuisine: { type: Type.STRING, description: "E.g., Italian, Japanese, American, Mexican, Fusion" },
    calories: { type: Type.INTEGER, description: "Approximate calories per serving" },
    macros: {
      type: Type.OBJECT,
      properties: {
        protein: { type: Type.STRING, description: "Proteins in grams, e.g. 24g" },
        carbs: { type: Type.STRING, description: "Carbohydrates in grams, e.g. 15g" },
        fat: { type: Type.STRING, description: "Fats in grams, e.g. 10g" }
      },
      required: ["protein", "carbs", "fat"]
    },
    dietLabels: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Appraising flags, e.g. Gluten-Free, Vegan, Vegetarian, Keto, Low-Carb, Dairy-Free"
    },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Ingredient name" },
          amount: { type: Type.STRING, description: "Measurement, e.g. 2 tbsp, 1 cup, 400g" },
          primaryCategory: { type: Type.STRING, description: "Must be Produce, Meat, Dairy, Pantry, or Spices" }
        },
        required: ["name", "amount", "primaryCategory"]
      }
    },
    instructions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          step: { type: Type.INTEGER, description: "Step index starting from 1" },
          text: { type: Type.STRING, description: "Step guidance instruction" },
          durationMinutes: { type: Type.INTEGER, description: "Optional active timer countdown in minutes (omit if step has no specific timer)" }
        },
        required: ["step", "text"]
      }
    },
    substitutes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          original: { type: Type.STRING, description: "Ingredient being substituted" },
          safeAlternative: { type: Type.STRING, description: "The safe equivalent replacement pantry item" },
          note: { type: Type.STRING, description: "Why it works or proportional swap ratios" }
        },
        required: ["original", "safeAlternative", "note"]
      }
    },
    imageSearchQuery: { type: Type.STRING, description: "Simple descriptive keyphrase for food photography, e.g. pan seared lemon salmon asparagus" },
    smartPairings: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Suggested side dishes, greens, or beverages"
    }
  },
  required: [
    "id", "title", "description", "prepTime", "cookTime", "servings",
    "difficulty", "cuisine", "calories", "macros", "dietLabels",
    "ingredients", "instructions", "substitutes", "imageSearchQuery", "smartPairings"
  ]
};

// --- ENDPOINTS ---

// Check API configurations
app.get("/api/config", (req, res) => {
  const aiClient = getGeminiClient();
  res.json({
    apiKeyConfigured: !!aiClient,
    message: !!aiClient ? "Gemini engine is online!" : "Curated offline database active."
  });
});

// Search and Filter Recipes (Hybrid Local + AI)
app.post("/api/recipes/search", async (req, res) => {
  try {
    const filters: SearchFilters = req.body;
    const aiClient = getGeminiClient();

    // If no API Key or if they want immediate local search (or text search of curated database)
    if (!aiClient) {
      const localResults = filterRecipesLocally(filters);
      return res.json({
        apiKeyConfigured: false,
        recipes: localResults
      });
    }

    // Formulate intelligent Prompt for Gemini
    const hasPantry = filters.ingredients && filters.ingredients.length > 0;
    const pantryText = hasPantry ? filters.ingredients.join(", ") : "None";
    const dietText = filters.diet && filters.diet !== "all" ? filters.diet : "Any";
    const mealTypeText = filters.mealType && filters.mealType !== "all" ? filters.mealType : "Any";
    const prepTimeText = filters.prepTime && filters.prepTime !== "all" ? filters.prepTime : "Any";
    const searchText = filters.query && filters.query.trim() !== "" ? filters.query : "Any general delicious dishes";

    const prompt = `You are a professional chef. Suggest 3 to 4 recipe creations that match the user's culinary request.
User Search Query: "${searchText}"
User's Pantry (Available ingredients at home): "${pantryText}"
Dietary Restriction: "${dietText}"
Meal Type: "${mealTypeText}"
Preparation Time constraints: "${prepTimeText}"

Rules for recipe generation:
1. If "User's Pantry" contains ingredients, you MUST prioritize recipes that use as many of those available pantry items as possible!
2. Calculate score parameter 'matchingScore' (0 to 100) representing the percentage of ingredients in the recipe that are present in the User's Pantry.
3. Compute the lists: 'matchingIngredients' (which pantry items were matched) and 'missingIngredients' (which items are needed but absent in their pantry).
4. For all missing ingredients and other ingredients, suggest clever substitutes that the user can use!
5. Ensure all step-by-step cooking steps have durations with 'durationMinutes' where appropriate so we can display interactive timers.
6. Provide full macro distributions (protein, carbs, fat in grams).
7. Ensure cooking instructions are highly realistic and detailed.
8. Make ID strings clean and URL-friendly (e.g. "vegan-garlic-noodle-bowl").`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are PantryChef AI, an expert chef who excels at suggesting customized gourmet recipes based on limited ingredients and pantry supplies. Always return valid JSON arrays matching the requested schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: recipeJsonSchema
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response received from Gemini engine.");
    }

    const recipes: Recipe[] = JSON.parse(text.trim());
    
    // Supplement scoring if the model missed it
    const processedRecipes = recipes.map(recipe => {
      if (hasPantry) {
        const pantryLower = filters.ingredients.map(i => i.toLowerCase().trim());
        const matching: string[] = [];
        const missing: string[] = [];
        
        recipe.ingredients.forEach(ing => {
          const nameLower = ing.name.toLowerCase();
          const matched = pantryLower.some(p => nameLower.includes(p) || p.includes(nameLower));
          if (matched) {
            matching.push(ing.name);
          } else {
            missing.push(ing.name);
          }
        });

        const calculatedScore = recipe.ingredients.length > 0 
          ? Math.round((matching.length / recipe.ingredients.length) * 100)
          : 0;

        return {
          ...recipe,
          matchingScore: recipe.matchingScore || calculatedScore,
          matchingIngredients: recipe.matchingIngredients || matching,
          missingIngredients: recipe.missingIngredients || missing
        };
      }
      return {
        ...recipe,
        matchingScore: undefined,
        matchingIngredients: [],
        missingIngredients: recipe.ingredients.map(i => i.name)
      };
    });

    // If matches is empty, fallback to local search
    if (processedRecipes.length === 0) {
      const localResults = filterRecipesLocally(filters);
      return res.json({
        apiKeyConfigured: true,
        recipes: localResults
      });
    }

    res.json({
      apiKeyConfigured: true,
      recipes: processedRecipes
    });

  } catch (err: any) {
    console.error("Gemini Search Error:", err);
    // Propagate fallback data and indicate error state gracefully
    const fallbackResults = filterRecipesLocally(req.body);
    res.status(200).json({
      apiKeyConfigured: !!getGeminiClient(),
      error: err.message || "Failed to search recipes via AI.",
      recipes: fallbackResults
    });
  }
});

// Customize Recipe (Dynamically restructure a chosen recipe, e.g. "make vegan", "make spicy", "make keto")
app.post("/api/recipes/customize", async (req, res) => {
  try {
    const { recipe, action, customPrompt } = req.body;
    const aiClient = getGeminiClient();

    if (!aiClient) {
      return res.status(400).json({
        error: "Missing API Key. Personalizing recipes with AI requires a configured GEMINI_API_KEY. Please check your secrets."
      });
    }

    if (!recipe) {
      return res.status(400).json({ error: "No recipe payload provided for customization." });
    }

    const commandPrompt = `You are a professional chef. Modify the following recipe based on this request:
Action: "${action}"
Custom detail prompt: "${customPrompt || ''}"

Base Recipe:
${JSON.stringify(recipe, null, 2)}

Modify the ingredients, instructions, title, description, macronutrients, calorie counts, substitutes, and diet labels appropriately.
Return the complete modified recipe matching the original JSON schema. Ensure it is highly savory, practical, and delicious. Update the id parameter to represent the modification (e.g. spiced-sundried-tomato-pasta).`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: commandPrompt,
      config: {
        systemInstruction: "You are PantryChef AI. Modify and return a single customized recipe in JSON format strictly matching the provided schema.",
        responseMimeType: "application/json",
        responseSchema: recipeJsonSchema
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("AI returned empty content customization.");
    }

    const customizedRecipe: Recipe = JSON.parse(text.trim());
    res.json({ recipe: customizedRecipe });
  } catch (err: any) {
    console.error("Gemini Customize Error:", err);
    res.status(500).json({
      error: err.message || "Failed to customize recipe via Gemini AI."
    });
  }
});

// --- SET UP VITE OR STATIC SERVING ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Cooking up Vite Developer Server middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving build artifacts in Production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`🍳 Chef is cooking on http://localhost:${PORT}`);
  });
}

startServer();
