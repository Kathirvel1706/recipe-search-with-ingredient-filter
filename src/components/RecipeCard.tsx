import { Clock, BookOpen, Flame, Heart, Sparkles } from "lucide-react";
import { Recipe } from "../types.js";

interface RecipeCardProps {
  recipe: Recipe;
  onSelect: (recipe: Recipe) => void;
  pantryCount: number;
  key?: string;
}

export default function RecipeCard({ recipe, onSelect, pantryCount }: RecipeCardProps) {
  const isMatchSearch = recipe.matchingScore !== undefined;
  
  // Calculate display parameters for matching scores
  const getScoreTheme = (score: number) => {
    if (score >= 75) return { bg: "bg-emerald-500", text: "text-white animate-pulse" };
    if (score >= 40) return { bg: "bg-amber-500", text: "text-white" };
    return { bg: "bg-gray-400", text: "text-white" };
  };

  // Determine cuisine color or custom graphic decoration
  const getCuisineStyle = (cuisine: string) => {
    switch (cuisine.toLowerCase()) {
      case "italian":
        return "from-emerald-50 to-emerald-100 hover:from-emerald-100 hover:to-emerald-200 border-emerald-100 text-emerald-950";
      case "mexican":
        return "from-amber-50 to-orange-100/80 hover:from-orange-100 hover:to-orange-200 border-orange-100 text-amber-950";
      case "thai":
      case "chinese":
      case "japanese":
        return "from-rose-50 to-red-100/80 hover:from-red-100 hover:to-red-200 border-red-100 text-rose-950";
      default:
        return "from-amber-50/40 to-amber-100/50 hover:from-amber-100 hover:to-amber-100/80 border-amber-100 text-amber-950";
    }
  };

  const difficultyColors = {
    Easy: "text-emerald-700 bg-emerald-50 border-emerald-100",
    Medium: "text-amber-700 bg-amber-50 border-amber-200",
    Hard: "text-rose-700 bg-rose-50 border-rose-100"
  };

  return (
    <div
      id={`recipe-card-${recipe.id}`}
      onClick={() => onSelect(recipe)}
      className="group relative bg-white rounded-3xl border border-gray-150 overflow-hidden hover:shadow-lg hover:border-gray-200 transition-all duration-300 cursor-pointer flex flex-col h-full hover:-translate-y-1"
    >
      {/* Visual illustration top bar */}
      <div className={`h-24 bg-gradient-to-br ${getCuisineStyle(recipe.cuisine)} p-4 flex flex-col justify-between relative`}>
        <div className="flex justify-between items-start gap-2">
          {/* Difficulty and Cuisine */}
          <div className="flex gap-1.5 flex-wrap">
            <span className={`text-[10px] uppercase tracking-wider font-extrabold font-sans px-2.5 py-0.5 rounded-md border ${difficultyColors[recipe.difficulty]}`}>
              {recipe.difficulty}
            </span>
            <span className="text-[10px] uppercase tracking-wider font-extrabold font-sans bg-white/80 backdrop-blur-sm px-2.5 py-0.5 rounded-md text-gray-700 border border-gray-150">
              {recipe.cuisine}
            </span>
          </div>

          {/* Core Matching Badge */}
          {isMatchSearch && pantryCount > 0 && (
            <div className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${getScoreTheme(recipe.id.startsWith("custom") ? 100 : (recipe.matchingScore || 0))} shadow-sm`}>
              {recipe.id.startsWith("custom") ? 100 : recipe.matchingScore}% Match
            </div>
          )}
        </div>

        {/* Floating food category logo accent */}
        <div className="absolute right-4 bottom-2 text-xl font-black opacity-10 select-none uppercase font-display tracking-tight pointer-events-none">
          {recipe.cuisine}
        </div>
      </div>

      {/* Main Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          <h3 className="font-display font-bold text-base text-gray-901 leading-snug group-hover:text-amber-600 transition-colors">
            {recipe.title}
          </h3>
          <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed font-sans">
            {recipe.description}
          </p>
        </div>

        {/* Ingredient Breakdown Panel */}
        {recipe.ingredients && recipe.ingredients.length > 0 && (
          <div className="my-4 pt-3 border-t border-gray-100 space-y-1.5">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block font-sans">
              Ingredient Matching
            </span>
            <div className="flex flex-wrap gap-1 max-h-[50px] overflow-hidden">
              {recipe.matchingIngredients && recipe.matchingIngredients.length > 0 ? (
                recipe.matchingIngredients.slice(0, 3).map((ing) => (
                  <span key={ing} className="inline-flex items-center text-[10px] bg-emerald-50 text-emerald-900 border border-emerald-100 px-2 py-0.5 rounded-md font-sans font-semibold">
                    ✓ {ing.split(" ")[0]}
                  </span>
                ))
              ) : null}
              {recipe.missingIngredients && recipe.missingIngredients.slice(0, 3).length > 0 ? (
                recipe.missingIngredients.slice(0, 3).map((ing) => (
                  <span key={ing} className="inline-flex items-center text-[10px] bg-amber-50/55 text-amber-900 border border-amber-200/50 px-2 py-0.5 rounded-md font-sans font-medium">
                    + {ing.split(" ")[0]}
                  </span>
                ))
              ) : (
                !(recipe.matchingIngredients && recipe.matchingIngredients.length > 0) && (
                  <span className="text-[10px] text-gray-400 italic">No pantry match calculated</span>
                )
              )}
              {(recipe.ingredients.length > 6) && (
                <span className="text-[10px] text-gray-400 self-center pl-1 font-mono">
                  +{recipe.ingredients.length - 6} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Nutritional & Timing Grid */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 font-sans">
          <div className="flex items-center gap-1" title="Prep + Cook Time">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-medium">{recipe.prepTime + recipe.cookTime} min</span>
          </div>

          <div className="flex items-center gap-1" title="Calories estimate">
            <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span className="font-medium">{recipe.calories} kcal</span>
          </div>

          <div className="font-display font-bold text-amber-600 group-hover:translate-x-1 transition-transform flex items-center gap-0.5 text-[11px]">
            View Recipe
            <span>→</span>
          </div>
        </div>
      </div>
    </div>
  );
}
