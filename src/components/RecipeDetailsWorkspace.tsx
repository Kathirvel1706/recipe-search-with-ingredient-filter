import React, { useState, useEffect, useRef } from "react";
import { 
  Scale, Check, ShoppingCart, Timer, ChevronLeft, ChevronRight, 
  Play, Pause, RotateCcw, Sparkles, Wand2, RefreshCw, Layers, Heart, ArrowLeft, Info, HelpCircle, BookOpen
} from "lucide-react";
import { Recipe, RecipeIngredient, RecipeCustomizationRequest } from "../types.js";

interface RecipeDetailsWorkspaceProps {
  recipe: Recipe;
  onGoBack: () => void;
  onAddToShoppingList: (ingredients: string[]) => void;
  apiKeyConfigured: boolean;
  onRecipeModified: (modifiedRecipe: Recipe) => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  recipeNote: string;
  onSaveNote: (recipeId: string, note: string) => void;
}

export default function RecipeDetailsWorkspace({
  recipe,
  onGoBack,
  onAddToShoppingList,
  apiKeyConfigured,
  onRecipeModified,
  isBookmarked,
  onToggleBookmark,
  recipeNote,
  onSaveNote,
}: RecipeDetailsWorkspaceProps) {
  // Local state for cooking notes to preserve performance and auto-save
  const [noteText, setNoteText] = useState(recipeNote || "");

  // Sync with prop when recipe updates
  useEffect(() => {
    setNoteText(recipeNote || "");
  }, [recipe.id, recipeNote]);

  const handleNoteChange = (text: string) => {
    setNoteText(text);
    onSaveNote(recipe.id, text);
  };

  // 1. Portion Resizer State (initialized to recipe servings or user portion preference)
  const [servings, setServings] = useState(recipe.servings);
  const scaleRatio = servings / recipe.servings;

  // Update servings when recipe changes
  useEffect(() => {
    setServings(recipe.servings);
  }, [recipe]);

  // 2. Ingredient Checklist State
  const [checkedIngredients, setCheckedIngredients] = useState<string[]>([]);

  // Reset check state when recipe changes
  useEffect(() => {
    setCheckedIngredients([]);
  }, [recipe]);

  // 3. Smart Cook Mode state
  const [cookMode, setCookMode] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  // Timer states
  const [timerActive, setTimerActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [initialTime, setInitialTime] = useState(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 4. Customization states
  const [customizing, setCustomizing] = useState(false);
  const [customPrompt, setCustomPrompt] = useState("");
  const [customError, setCustomError] = useState("");

  // Scale amount helper
  function scaleAmount(amount: string, scale: number): string {
    const fractionRegex = /^(\d+)\/(\d+)\s*(.*)$/;
    const numberRegex = /^([\d.]+)\s*(.*)$/;

    const trimmed = amount.trim();
    
    // Check if fraction e.g. "1/2 cup"
    const fracMatch = trimmed.match(fractionRegex);
    if (fracMatch) {
      const num = parseInt(fracMatch[1]);
      const den = parseInt(fracMatch[2]);
      const unit = fracMatch[3];
      const result = (num / den) * scale;
      return `${parseFloat(result.toFixed(2))} ${unit}`;
    }

    // Check if raw double e.g. "2 tbsp"
    const numMatch = trimmed.match(numberRegex);
    if (numMatch) {
      const num = parseFloat(numMatch[1]);
      const unit = numMatch[2];
      if (!isNaN(num)) {
        return `${parseFloat((num * scale).toFixed(2))} ${unit}`;
      }
    }

    return amount;
  }

  // Toggling checklists
  const toggleIngredientCheck = (ingName: string) => {
    if (checkedIngredients.includes(ingName)) {
      setCheckedIngredients(checkedIngredients.filter(i => i !== ingName));
    } else {
      setCheckedIngredients([...checkedIngredients, ingName]);
    }
  };

  // Extract missing ingredients from checklist
  const missingIngredientsList = recipe.ingredients
    .filter(ing => !checkedIngredients.includes(ing.name))
    .map(ing => `${scaleAmount(ing.amount, scaleRatio)} ${ing.name}`);

  const handleSendToShoppingList = () => {
    if (missingIngredientsList.length === 0) {
      onAddToShoppingList(recipe.ingredients.map(ing => `${scaleAmount(ing.amount, scaleRatio)} ${ing.name}`));
    } else {
      onAddToShoppingList(missingIngredientsList);
    }
  };

  // Sync timers
  const currentStep = recipe.instructions[currentStepIdx];

  useEffect(() => {
    if (currentStep && currentStep.durationMinutes) {
      const secs = currentStep.durationMinutes * 60;
      setTimeLeft(secs);
      setInitialTime(secs);
      setTimerActive(false);
    } else {
      setTimeLeft(0);
      setInitialTime(0);
      setTimerActive(false);
    }
  }, [currentStepIdx, recipe]);

  useEffect(() => {
    if (timerActive) {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setTimerActive(false);
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timerActive]);

  const handleTimerToggle = () => {
    setTimerActive(!timerActive);
  };

  const handleTimerReset = () => {
    setTimerActive(false);
    setTimeLeft(initialTime);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // API Call handlers to trigger active recipe modifications
  const handleAIAction = async (action: RecipeCustomizationRequest["action"], customVal?: string) => {
    setCustomizing(true);
    setCustomError("");
    try {
      const response = await fetch("/api/recipes/customize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipeId: recipe.id,
          action,
          customPrompt: customVal
        }),
      });

      if (!response.ok) {
        let errMsg = "Customization failed.";
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errData = await response.json();
            errMsg = errData.error || errMsg;
          } else {
            const rawText = await response.text();
            if (rawText.toLowerCase().includes("<!doctype html>") || rawText.includes("<html>")) {
              errMsg = "The customization server is initializing or returned HTML. Please try transforming again in a few seconds.";
            } else {
              errMsg = rawText.slice(0, 150) || errMsg;
            }
          }
        } catch {
          // ignore
        }
        throw new Error(errMsg);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Invalid response received from customization server. Please try again.");
      }

      const data = await response.json();
      onRecipeModified(data.recipe);
      setCustomPrompt("");
    } catch (err: any) {
      console.error("AI Mutation error feedback details:", err);
      setCustomError(err.message || "An unexpected error took place when mutating recipes.");
    } finally {
      setCustomizing(false);
    }
  };

  const isMatchingIndex = recipe.matchingIngredients && recipe.matchingIngredients.length > 0;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-350">
      
      {/* Back button and quick actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-3xl border border-gray-150">
        <button
          onClick={onGoBack}
          className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-gray-900 transition-colors uppercase tracking-wider font-sans cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1.5 transition-transform" />
          Back to Recipes View
        </button>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          {/* Bookmark Button */}
          <button
            onClick={onToggleBookmark}
            style={{ contentVisibility: "auto" }}
            className={`px-4 py-2 border rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              isBookmarked
                ? "bg-rose-50 border-rose-200 text-rose-600 shadow-xs"
                : "bg-white border-gray-250 hover:bg-slate-50 text-gray-600"
            }`}
          >
            <Heart className={`w-4 h-4 ${isBookmarked ? "fill-rose-500 text-rose-500 animate-pulse" : ""}`} />
            {isBookmarked ? "Pinned in Journal" : "Pin to Journal"}
          </button>
        </div>
      </div>

      {/* Primary layout grid */}
      <div className="grid lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Recipe overview and ingredients ledger card */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white rounded-3xl border border-gray-150 shadow-xs overflow-hidden">
            {/* Cover header */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-100/50 p-6 sm:p-8 relative">
              <span className="text-[10px] uppercase tracking-wider font-extrabold font-sans bg-white/90 border border-gray-200 px-3 py-1 rounded-md text-amber-900 inline-block mb-3.5">
                {recipe.cuisine} Specialty • {recipe.difficulty} Craft
              </span>

              <h1 className="font-display font-black text-2xl sm:text-3xl text-gray-901 tracking-tight leading-tight">
                {recipe.title}
              </h1>

              <p className="text-xs sm:text-sm text-gray-500 font-sans mt-2.5 max-w-xl leading-relaxed">
                {recipe.description}
              </p>

              {/* Nutrition Macros Pills */}
              <div className="flex flex-wrap gap-4 mt-6 text-[10px] uppercase font-bold text-gray-450 font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                  <span>Protein: <strong className="text-gray-700">{recipe.macros.protein}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  <span>Carbs: <strong className="text-gray-700">{recipe.macros.carbs}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  <span>Fat: <strong className="text-gray-700">{recipe.macros.fat}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>Calories: <strong className="text-gray-700">{recipe.calories} kcal</strong></span>
                </div>
              </div>
            </div>

            {/* Scale card / checklist segment */}
            <div className="p-6 sm:p-8 space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                  <h3 className="font-display font-bold text-sm text-gray-901">1. Ingredients Ledger Checklist</h3>
                  <p className="text-[10px] text-gray-400 font-sans mt-0.5">Toggle checked boxes for ingredients you already have laid out on display</p>
                </div>

                {/* Servings scaler control */}
                <div className="flex items-center gap-2.5 bg-slate-50/80 border border-gray-200 px-3 py-1.5 rounded-xl self-start sm:self-auto">
                  <span className="text-[10px] font-bold text-gray-400 font-sans uppercase">Portions:</span>
                  <button
                    onClick={() => setServings(Math.max(1, servings - 1))}
                    className="w-6 h-6 rounded-md bg-white border border-gray-250 font-extrabold text-xs flex items-center justify-center cursor-pointer hover:bg-gray-100"
                  >
                    -
                  </button>
                  <strong className="text-xs text-gray-800 font-display font-bold px-1">{servings}P</strong>
                  <button
                    onClick={() => setServings(Math.min(12, servings + 1))}
                    className="w-6 h-6 rounded-md bg-white border border-gray-250 font-extrabold text-xs flex items-center justify-center cursor-pointer hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Checklist list */}
              <div className="grid sm:grid-cols-2 gap-3 pb-3">
                {recipe.ingredients.map((ing) => {
                  const isChecked = checkedIngredients.includes(ing.name);
                  // Check if this was matches item in search
                  const isStockMatched = recipe.matchingIngredients?.some(mi => mi.toLowerCase().includes(ing.name.toLowerCase()));
                  
                  return (
                    <div
                      key={ing.name}
                      onClick={() => toggleIngredientCheck(ing.name)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between select-none ${
                        isChecked 
                          ? "bg-slate-50/65 border-gray-200 text-gray-405" 
                          : "bg-white border-gray-150 hover:border-gray-250 text-gray-800 shadow-xs"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                          isChecked ? "bg-emerald-500 border-emerald-500 text-white" : "border-gray-250"
                        }`}>
                          {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <div>
                          <span className={`text-xs font-semibold block ${isChecked ? "line-through text-gray-450" : "text-gray-700"}`}>
                            {ing.name}
                          </span>
                          <span className="text-[10px] text-gray-400 font-mono block">
                            {scaleAmount(ing.amount, scaleRatio)} · {ing.primaryCategory}
                          </span>
                        </div>
                      </div>

                      {/* Pill indicator */}
                      {isStockMatched && !isChecked && (
                        <span className="text-[9px] bg-emerald-50 text-emerald-900 border border-emerald-100 font-semibold px-2 py-0.5 rounded-md">
                          In Fridge
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Shopping checklist summary */}
              <div className="bg-amber-500/5 rounded-2xl border border-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-amber-950">
                    {missingIngredientsList.length === 0 
                      ? "✓ All ingredients checked!" 
                      : `${missingIngredientsList.length} missing ingredients remaining`}
                  </p>
                  <p className="text-[10px] text-gray-405 font-sans mt-0.5">Scale, check items, and dispatch missing pieces straight to your shopping checklist</p>
                </div>

                <button
                  onClick={handleSendToShoppingList}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add missing to List
                </button>
              </div>

            </div>

          </div>

          {/* 2. Cooking Steps segment */}
          <div className="bg-white rounded-3xl border border-gray-150 p-6 sm:p-8 shadow-xs">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-display font-bold text-sm text-gray-901">2. Culinary Instructions Ledger</h3>
                <p className="text-[10px] text-gray-400 font-sans mt-0.5">Follow instructions or start the digital cook-along program</p>
              </div>

              <button
                onClick={() => {
                  setCookMode(!cookMode);
                  setCurrentStepIdx(0);
                }}
                className={`px-4 py-2 text-xs font-bold rounded-xl border flex items-center gap-1.5 cursor-pointer transition-all ${
                  cookMode 
                    ? "bg-amber-500 border-amber-500 text-white shadow-xs" 
                    : "bg-white border-gray-250 hover:bg-slate-50 text-gray-600"
                }`}
              >
                <Timer className="w-4 h-4" />
                {cookMode ? "Standard Overview" : "Start Cook Mode"}
              </button>
            </div>

            {/* Standard instruction overview mode */}
            {!cookMode ? (
              <div className="space-y-4">
                {recipe.instructions.map((step, idx) => (
                  <div key={idx} className="flex gap-4 p-3.5 hover:bg-slate-50 rounded-2xl transition-colors">
                    <span className="w-7 h-7 bg-amber-100 text-amber-900 border border-amber-250 font-display font-black text-xs rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      {step.step}
                    </span>
                    <div className="space-y-1.5">
                      <p className="text-xs text-gray-700 font-sans leading-relaxed">
                        {step.text}
                      </p>
                      {step.durationMinutes && (
                        <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border border-amber-200/50">
                          <Timer className="w-3 h-3" />
                          Step timer: {step.durationMinutes} min
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Active smart cook view */
              <div className="bg-slate-50/50 rounded-3xl border border-gray-200 p-6 space-y-6">
                
                {/* Steps progress */}
                <div className="flex justify-between items-center text-[10px] uppercase font-bold text-gray-400 font-mono">
                  <span>Cook along program active</span>
                  <span>Step {currentStepIdx + 1} of {recipe.instructions.length}</span>
                </div>

                {/* Main large text presentation */}
                <div className="bg-white border border-gray-150 p-6 rounded-2xl shadow-xs text-center space-y-4">
                  <span className="w-10 h-10 bg-amber-500 text-white font-display font-black text-base rounded-full flex items-center justify-center mx-auto shadow-sm">
                    {currentStep.step}
                  </span>
                  <p className="text-base font-medium text-gray-901 max-w-xl mx-auto leading-relaxed font-sans">
                    {currentStep.text}
                  </p>
                </div>

                {/* Digital cooking timer helper widget */}
                {currentStep.durationMinutes && (
                  <div className="bg-white border border-gray-150 rounded-2xl p-5 max-w-xs mx-auto text-center space-y-3 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 font-mono flex items-center justify-center gap-1">
                      <Timer className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                      Active Kitchen Timer
                    </p>

                    <div className="font-mono text-3xl font-bold text-gray-800 tracking-tight">
                      {formatTime(timeLeft)}
                    </div>

                    {/* Progress slider bar indicator */}
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden relative">
                      <div 
                        className="h-full bg-amber-500 transition-all duration-1000"
                        style={{ width: `${initialTime > 0 ? (timeLeft / initialTime) * 100 : 0}%` }}
                      ></div>
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-1">
                      <button
                        onClick={handleTimerToggle}
                        className="p-2 bg-slate-100 hover:bg-slate-200 text-gray-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all"
                      >
                        {timerActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        {timerActive ? "Pause" : "Start"}
                      </button>
                      <button
                        onClick={handleTimerReset}
                        className="p-2 border border-gray-200 hover:bg-slate-50 text-gray-505 rounded-lg text-xs cursor-pointer transition-all"
                        title="Reset timer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Program steering navigation buttons */}
                <div className="flex justify-between items-center pt-2">
                  <button
                    onClick={() => setCurrentStepIdx(Math.max(0, currentStepIdx - 1))}
                    disabled={currentStepIdx === 0}
                    className="px-4 py-2 border border-gray-250 hover:bg-slate-50 disabled:opacity-40 text-gray-600 font-semibold cursor-pointer rounded-xl text-xs flex items-center gap-1 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous Step
                  </button>

                  <button
                    onClick={() => {
                      if (currentStepIdx < recipe.instructions.length - 1) {
                        setCurrentStepIdx(currentStepIdx + 1);
                      } else {
                        // Done !
                        setCookMode(false);
                      }
                    }}
                    className="px-5 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-xs font-display font-medium shadow-sm flex items-center gap-1 cursor-pointer transition-all"
                  >
                    {currentStepIdx === recipe.instructions.length - 1 ? (
                      "Complete & Savor"
                    ) : (
                      <>
                        Next Step
                        <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>

              </div>
            )}
          </div>

          {/* 3. Personal Kitchen Journal Segment */}
          <div className="bg-white rounded-3xl border border-gray-150 p-6 sm:p-8 shadow-xs space-y-4">
            <div>
              <h3 className="font-display font-bold text-sm text-gray-901 flex items-center gap-2">
                <BookOpen className="w-4.5 h-4.5 text-amber-500 hover:scale-110 transition-transform" />
                3. Personal Chef Notes & Substitution Log
              </h3>
              <p className="text-[10px] text-gray-400 font-sans mt-0.5">
                Jot down substitutions, taste preferences, secret tweaks, or prep logs. Saved offline is instantly persistent.
              </p>
            </div>

            <div className="relative">
              <textarea
                value={noteText}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder="Type your personal cooking notes or substitution plans here... (e.g., 'Substitute almond milk for cream. Verified delicious!')"
                rows={5}
                className="w-full p-4 bg-slate-50/60 border border-gray-200 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-2xl text-xs transition-all font-sans leading-relaxed text-gray-800"
              />
              <div className="absolute right-3.5 bottom-3 text-[10px] font-semibold font-mono text-gray-450 uppercase tracking-wider flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-lg shadow-xs border border-gray-100 select-none">
                <Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" />
                Saved Persistent
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Gemini Customizer Workbench */}
        <div className="space-y-6">
          
          {/* Quick Info details */}
          <div className="bg-white rounded-3xl border border-gray-150 p-5 shadow-xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans border-b border-gray-100 pb-2 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-amber-500" />
              Dish Metadata
            </h4>

            <div className="space-y-3 text-xs text-gray-500 font-sans">
              <div className="flex justify-between">
                <span className="text-gray-450">Maximum Prep Speed:</span>
                <strong className="text-gray-800">{recipe.prepTime} min</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-450">Cook Time on Nodes:</span>
                <strong className="text-gray-800">{recipe.cookTime} min</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-450">Standard Servings Portion:</span>
                <strong className="text-gray-800">{recipe.servings} guests</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-450">Cuisine Region Flag:</span>
                <strong className="text-gray-800">{recipe.cuisine}</strong>
              </div>
              
              {/* Diet badges */}
              <div className="pt-2 border-t border-gray-100">
                <span className="text-[10px] font-bold text-gray-450 uppercase tracking-wider block mb-2">Suitable Lifestyles:</span>
                <div className="flex flex-wrap gap-1">
                  {recipe.dietLabels.map(lbl => (
                    <span key={lbl} className="bg-slate-50 border border-gray-200 text-gray-650 px-2.5 py-0.5 rounded-lg text-[10px] font-semibold">
                      {lbl}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Substitutions drawer if calculated */}
          {recipe.substitutes && recipe.substitutes.length > 0 && (
            <div className="bg-white rounded-3xl border border-gray-150 p-5 shadow-xs space-y-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans border-b border-gray-100 pb-2">
                Suggested Alternatives
              </h4>

              <div className="space-y-3 pr-1">
                {recipe.substitutes.map((sub, idx) => (
                  <div key={idx} className="bg-slate-50/60 border border-gray-200 p-3 rounded-2xl text-[11px] font-sans">
                    <p className="font-bold text-gray-600 block">
                      Missing: <span className="line-through text-red-500">{sub.original}</span>
                    </p>
                    <p className="font-bold text-emerald-850 mt-1 block">
                      Alternative: <span className="underline">{sub.safeAlternative}</span>
                    </p>
                    <p className="text-gray-400 leading-normal mt-1 italic">
                      💡 {sub.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Core Customizer module */}
          <div className="bg-white rounded-3xl border border-gray-150 p-5 shadow-xs space-y-4">
            
            <div className="border-b border-gray-100 pb-3">
              <h3 className="font-display font-bold text-sm text-gray-901 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500 animate-spin-slow" />
                Gemini AI Mutation Sandbox
              </h3>
              <p className="text-[10px] text-gray-400 font-sans mt-0.5">
                Mutate, transform or translate recipes instantly on the server using Gemini
              </p>
            </div>

            {/* Status explanation */}
            {!apiKeyConfigured && (
              <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-100 text-[10px] font-sans leading-relaxed text-amber-800">
                ⚠️ Server is running on local database fallback nodes. To unlock customized AI transformation bakes, register your GEMINI_API_KEY.
              </div>
            )}

            {/* Fast preset mutation buttons */}
            <div className="space-y-2">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block font-sans">AI Mutation presets</span>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-gray-700">
                <button
                  type="button"
                  onClick={() => handleAIAction("make-spicy")}
                  disabled={customizing || !apiKeyConfigured}
                  className="p-2 hover:bg-rose-50 hover:text-rose-900 hover:border-rose-200 bg-slate-50/60 border border-gray-200 rounded-xl transition-colors cursor-pointer text-left"
                >
                  🌶️ Make Spicy
                </button>
                <button
                  type="button"
                  onClick={() => handleAIAction("make-vegan")}
                  disabled={customizing || !apiKeyConfigured}
                  className="p-2 hover:bg-emerald-50 hover:text-emerald-950 hover:border-emerald-250 bg-slate-50/60 border border-gray-200 rounded-xl transition-colors cursor-pointer text-left"
                >
                  🥗 Make Vegan
                </button>
                <button
                  type="button"
                  onClick={() => handleAIAction("make-gluten-free")}
                  disabled={customizing || !apiKeyConfigured}
                  className="p-2 hover:bg-indigo-50 hover:text-indigo-950 hover:border-indigo-250 bg-slate-50/60 border border-gray-200 rounded-xl transition-colors cursor-pointer text-left"
                >
                  🌾 Gluten-Free
                </button>
                <button
                  type="button"
                  onClick={() => handleAIAction("make-healthy")}
                  disabled={customizing || !apiKeyConfigured}
                  className="p-2 hover:bg-amber-50 hover:text-amber-950 hover:border-amber-250 bg-slate-50/60 border border-gray-200 rounded-xl transition-colors cursor-pointer text-left"
                >
                  💪 Low-Calorie
                </button>
              </div>
            </div>

            {/* Custom text control */}
            <div className="pt-2 border-t border-gray-100 space-y-3.5">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block font-sans">Execute Tailored Mutation Prompt</span>
              
              <div className="space-y-2">
                <textarea
                  placeholder="Transform flavor notes: (e.g. 'Turn this into an Italian fusion lasagna wrapper', 'No ovens allowed, make it cold plate', 'Incorporate fresh honey glaze seeds')..."
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  disabled={customizing || !apiKeyConfigured}
                  rows={3}
                  className="w-full p-3 bg-slate-50/60 border border-gray-200 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-xl text-xs transition-all font-sans"
                />

                <button
                  type="button"
                  onClick={() => handleAIAction("custom", customPrompt)}
                  disabled={customizing || !apiKeyConfigured || customPrompt.trim() === ""}
                  style={{ contentVisibility: "auto" }}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-gray-900 hover:bg-gray-800 disabled:opacity-40 text-white rounded-xl font-display font-bold text-xs cursor-pointer shadow-sm"
                >
                  {customizing ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      AI Cooking Model Mutating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-3.5 h-3.5 text-amber-400" />
                      Execute Custom Prompt Action
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Error indicators */}
            {customError && (
              <div className="bg-red-50 border border-red-150 rounded-xl p-3.5 text-[10px] text-red-700 leading-normal font-sans">
                ⚠️ {customError}
              </div>
            )}

            {/* Food pairing hints */}
            {recipe.smartPairings && recipe.smartPairings.length > 0 && (
              <div className="pt-3 border-t border-gray-100 space-y-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block font-sans">Savor Pairings Hints:</span>
                <div className="flex flex-wrap gap-1">
                  {recipe.smartPairings.map(pair => (
                    <span key={pair} className="bg-amber-50 text-amber-950 border border-amber-250 font-semibold px-2 py-0.5 rounded-lg text-[10px] font-sans">
                      🍷 {pair}
                    </span>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
