import React, { useState, useEffect, useRef } from "react";
import { 
  X, Scale, Check, ShoppingCart, Timer, ChevronLeft, ChevronRight, 
  Play, Pause, RotateCcw, Sparkles, Wand2, RefreshCw, Layers, Heart 
} from "lucide-react";
import { Recipe, RecipeIngredient, RecipeCustomizationRequest } from "../types.js";

interface RecipeModalProps {
  recipe: Recipe;
  onClose: () => void;
  onAddToShoppingList: (ingredients: string[]) => void;
  apiKeyConfigured: boolean;
  onRecipeModified: (modifiedRecipe: Recipe) => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
}

export default function RecipeModal({
  recipe,
  onClose,
  onAddToShoppingList,
  apiKeyConfigured,
  onRecipeModified,
  isBookmarked,
  onToggleBookmark,
}: RecipeModalProps) {
  // 1. Portion Resizer State
  const [servings, setServings] = useState(recipe.servings);
  const scaleRatio = servings / recipe.servings;

  // 2. Ingredient Checklist State
  const [checkedIngredients, setCheckedIngredients] = useState<string[]>([]);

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
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Gemini AI customization trigger API
  const handleAIModify = async (action: string) => {
    setCustomizing(true);
    setCustomError("");
    try {
      const response = await fetch("/api/recipes/customize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipe,
          action,
          customPrompt: action === "custom" ? customPrompt : ""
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
      setCustomError(err.message || "Failed to reach Gemini co-chef sandbox.");
    } finally {
      setCustomizing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div 
        id="recipe-modal-container"
        className="bg-white rounded-[32px] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row shadow-2xl border border-gray-150 animate-in fade-in zoom-in-95 duration-300"
      >
        {/* Left Side: Cooking Core */}
        <div className="flex-1 p-6 sm:p-8 overflow-y-auto border-r border-gray-150 flex flex-col justify-between custom-scrollbar bg-white">
          
          <div>
            {/* Header branding block */}
            <div className="flex justify-between items-start gap-4 mb-5">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 py-1 px-2.5 rounded-md">
                    {recipe.cuisine} Menu
                  </span>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-800 bg-rose-50 py-1 px-2.5 rounded-md">
                    {recipe.difficulty} Unit
                  </span>
                </div>
                
                <h2 className="font-display font-black text-2xl text-gray-900 mt-3 leading-tight tracking-tight">
                  {recipe.title}
                </h2>
                <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                  {recipe.description}
                </p>
              </div>
              
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  onClick={onToggleBookmark}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isBookmarked 
                      ? "bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100/70" 
                      : "bg-gray-50/55 border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                  }`}
                  title={isBookmarked ? "Remove from Cookbook" : "Save to Cookbook"}
                >
                  <Heart className={`w-4 h-4 ${isBookmarked ? "fill-rose-500 stroke-rose-600" : ""}`} />
                </button>
                <button 
                  onClick={onClose}
                  className="p-2.5 bg-gray-50/55 border border-gray-200 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-900 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Macro panel */}
            <div className="grid grid-cols-4 gap-2 bg-gray-50/50 p-3 rounded-2xl border border-gray-105 text-center text-xs mb-6">
              <div>
                <span className="text-gray-400 text-[9px] uppercase tracking-wider font-semibold font-sans block">Calories</span>
                <p className="font-mono font-bold text-gray-800 text-[13px] mt-0.5">{recipe.calories} kcal</p>
              </div>
              <div>
                <span className="text-gray-400 text-[9px] uppercase tracking-wider font-semibold font-sans block">Protein</span>
                <p className="font-mono font-bold text-gray-800 text-[13px] mt-0.5">{recipe.macros.protein}</p>
              </div>
              <div>
                <span className="text-gray-400 text-[9px] uppercase tracking-wider font-semibold font-sans block">Carbs</span>
                <p className="font-mono font-bold text-gray-800 text-[13px] mt-0.5">{recipe.macros.carbs}</p>
              </div>
              <div>
                <span className="text-gray-400 text-[9px] uppercase tracking-wider font-semibold font-sans block">Fats</span>
                <p className="font-mono font-bold text-gray-800 text-[13px] mt-0.5">{recipe.macros.fat}</p>
              </div>
            </div>

            {!cookMode ? (
              // --- REGULAR INFO SCREEN ---
              <div className="space-y-6">
                
                {/* Servings Resizer and Ingredients Shelf */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-display font-bold text-sm text-gray-900 flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-amber-500" />
                      Portion Ingredients Checklist
                    </h3>
                    
                    {/* Size controls */}
                    <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-xl border border-gray-200">
                      <button 
                        disabled={servings <= 1}
                        onClick={() => setServings(s => Math.max(1, s - 1))}
                        className="w-6 h-6 rounded-lg bg-white hover:bg-gray-100 flex items-center justify-center font-bold text-xs disabled:opacity-40 text-gray-700 font-mono shadow-xs cursor-pointer"
                      >
                        -
                      </button>
                      <span className="text-xs font-mono font-bold text-gray-800 tracking-tight w-20 text-center">
                        {servings} serving{servings > 1 ? 's' : ''}
                      </span>
                      <button 
                        onClick={() => setServings(s => s + 1)}
                        className="w-6 h-6 rounded-lg bg-white hover:bg-gray-100 flex items-center justify-center font-bold text-xs text-gray-700 font-mono shadow-xs cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Checklist */}
                  <div className="grid sm:grid-cols-2 gap-2 bg-white max-h-[220px] overflow-y-auto p-1.5 rounded-2xl border border-gray-150">
                    {recipe.ingredients.map((ing) => {
                      const isChecked = checkedIngredients.includes(ing.name);
                      return (
                        <div 
                          key={ing.name}
                          onClick={() => toggleIngredientCheck(ing.name)}
                          className={`flex items-center gap-3 p-2.5 rounded-xl border text-xs cursor-pointer select-none transition-all duration-200 ${
                            isChecked 
                              ? "bg-emerald-50/40 border-emerald-205 text-emerald-950" 
                              : "bg-gray-50/20 border-gray-100 hover:bg-gray-50/60 hover:border-gray-200"
                          }`}
                        >
                          <div className={`w-4 h-4 rounded-md flex items-center justify-center border transition-all ${
                            isChecked ? "bg-emerald-500 border-emerald-500 text-white" : "border-gray-250 bg-white"
                          }`}>
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <div>
                            <span className="font-bold text-gray-901 mr-1.5 font-mono">
                              {scaleAmount(ing.amount, scaleRatio)}
                            </span>
                            <span className={`${isChecked ? "line-through text-gray-400 font-normal" : "text-gray-700 font-medium font-sans"}`}>
                              {ing.name}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Intelligent substitution tips */}
                {recipe.substitutes && recipe.substitutes.length > 0 && (
                  <div className="animate-in fade-in duration-300">
                    <h3 className="font-display font-bold text-sm text-gray-900 flex items-center gap-1.5 mb-2.5">
                      <Layers className="w-4 h-4 text-amber-500" />
                      Smart Ingredient Gaps Substitutions
                    </h3>
                    <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                      {recipe.substitutes.map((sub, idx) => (
                        <div key={idx} className="bg-amber-50/20 border border-amber-200/50 rounded-2xl p-3 text-xs leading-relaxed">
                          <p className="font-sans font-semibold text-amber-950 mb-1">
                            Swap <span className="underline decoration-amber-400 font-bold">{sub.original}</span> with <span className="text-amber-800 font-bold">{sub.safeAlternative}</span>
                          </p>
                          <p className="text-gray-500 pl-2.5 border-l border-amber-200/60 font-sans text-[11px]">{sub.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            ) : (
              // --- INTERACTIVE COOK ALONG CHANNEL ---
              <div className="bg-white rounded-3xl border border-amber-200/80 p-6 shadow-sm space-y-6 animate-in fade-in duration-300">
                <div className="flex justify-between items-center bg-amber-50/30 p-2.5 px-4 rounded-xl border border-amber-100">
                  <span className="text-[10px] font-mono font-bold text-amber-900 tracking-widest uppercase">
                    Step {currentStepIdx + 1} of {recipe.instructions.length}
                  </span>
                  <button 
                    onClick={() => { setCookMode(false); setTimerActive(false); }}
                    className="text-xs text-amber-800 font-display font-bold hover:underline cursor-pointer"
                  >
                    Exit Manual Cook Mode
                  </button>
                </div>

                {/* Instruction display */}
                <div className="space-y-4">
                  <p className="font-display text-base font-bold text-gray-800 leading-relaxed min-h-[80px]">
                    {currentStep.text}
                  </p>
                </div>

                {/* Step Specific Timer section */}
                {currentStep.durationMinutes && (
                  <div className="bg-gray-50/50 border border-gray-150 rounded-2xl p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 bg-amber-50 text-amber-600 rounded-xl border border-amber-100/50 ${timerActive ? "animate-pulse" : ""}`}>
                        <Timer className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-400 block font-bold uppercase font-sans">Active Timer</span>
                        <span className="text-lg font-mono font-extrabold text-gray-900 tracking-tight block">
                          {formatTime(timeLeft)}
                        </span>
                      </div>
                    </div>
                    
                    {/* Timer Controls */}
                    <div className="flex gap-2">
                      <button 
                        onClick={handleTimerToggle}
                        className={`p-2 rounded-xl text-white font-sans cursor-pointer transition-colors ${timerActive ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"}`}
                        title={timerActive ? "Pause" : "Start timer"}
                      >
                        {timerActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      <button 
                        onClick={handleTimerReset}
                        className="p-2 bg-gray-200/80 hover:bg-gray-200 rounded-xl text-gray-700 cursor-pointer"
                        title="Reset Timer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Progress bar */}
                <div className="relative pt-1">
                  <div className="overflow-hidden h-1.5 text-xs flex rounded bg-gray-100">
                    <div 
                      style={{ width: `${((currentStepIdx + 1) / recipe.instructions.length) * 100}%` }}
                      className="shadow-none flex flex-col text-center whitespace-nowrap justify-center bg-amber-500 transition-all duration-300"
                    ></div>
                  </div>
                </div>

                {/* Step Navigation controls */}
                <div className="flex justify-between gap-2.5 pt-1.5">
                  <button
                    disabled={currentStepIdx === 0}
                    onClick={() => setCurrentStepIdx(prev => prev - 1)}
                    className="flex-1 flex items-center justify-center gap-1 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" /> Back
                  </button>
                  {currentStepIdx < recipe.instructions.length - 1 ? (
                    <button
                      onClick={() => setCurrentStepIdx(prev => prev + 1)}
                      className="flex-1 flex items-center justify-center gap-1 bg-amber-500 hover:bg-amber-600 text-white py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => { setCookMode(false); }}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Complete & Cooked! 🎉
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom static action row when not in Cook Mode */}
          {!cookMode && (
            <div className="flex flex-col sm:flex-row gap-2.5 mt-8 pt-4 border-t border-gray-150">
              <button
                onClick={handleSendToShoppingList}
                className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold py-3 px-4 rounded-xl text-xs transition-colors shadow-xs cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-amber-500" />
                {missingIngredientsList.length === 0 
                  ? "Stock Shelf Basket" 
                  : `Basket ${missingIngredientsList.length} Missing Items`}
              </button>

              <button
                onClick={() => setCookMode(true)}
                className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 px-4 rounded-xl text-xs transition-all shadow-md shadow-amber-500/10 cursor-pointer animate-pulse"
              >
                <Timer className="w-4 h-4 text-amber-105" />
                Launch Smart Cooking Mode
              </button>
            </div>
          )}

        </div>

        {/* Right Side: Gemini Customization Chef Sandbox */}
        <div className="w-full md:w-80 bg-gray-50/50 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto custom-scrollbar">
          <div className="space-y-6">
            <div>
              <h3 className="font-display font-bold text-sm text-gray-901 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                AI Recipe Sandbox
              </h3>
              <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">
                Alter or personalize this recipe dynamically with Gemini AI co-chef capabilities.
              </p>
            </div>

            {apiKeyConfigured ? (
              <div className="space-y-4">
                {/* Instant Action buttons */}
                <div className="space-y-2">
                  <span className="text-[9px] uppercase tracking-wider font-bold text-gray-400 block font-sans">
                    Quick Mutations
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      disabled={customizing}
                      onClick={() => handleAIModify("make-vegan")}
                      className="px-3 py-2 bg-white hover:bg-amber-50/30 border border-gray-200 hover:border-amber-300 rounded-xl text-[10px] font-sans font-semibold text-left text-gray-700 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      🌱 Veganize
                    </button>
                    <button
                      disabled={customizing}
                      onClick={() => handleAIModify("make-spicy")}
                      className="px-3 py-2 bg-white hover:bg-amber-50/30 border border-gray-200 hover:border-amber-300 rounded-xl text-[10px] font-sans font-semibold text-left text-gray-700 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      🌶️ Extra Spicy
                    </button>
                    <button
                      disabled={customizing}
                      onClick={() => handleAIModify("make-gluten-free")}
                      className="px-3 py-2 bg-white hover:bg-amber-50/30 border border-gray-200 hover:border-amber-300 rounded-xl text-[10px] font-sans font-semibold text-left text-gray-700 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      🍞 Gluten Free
                    </button>
                    <button
                      disabled={customizing}
                      onClick={() => handleAIModify("make-healthy")}
                      className="px-3 py-2 bg-white hover:bg-amber-50/30 border border-gray-200 hover:border-amber-300 rounded-xl text-[10px] font-sans font-semibold text-left text-gray-700 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      🥗 Slim & Lean
                    </button>
                  </div>
                </div>

                {/* Custom Textarea instruction */}
                <div className="space-y-2.5">
                  <span className="text-[9px] uppercase tracking-wider font-bold text-gray-400 block font-sans">
                    Custom Chef Instruction
                  </span>
                  <textarea
                    rows={3}
                    placeholder="E.g. Convert to a Japanese ramen style bowl, or replace pasta with zucchini noodles..."
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    disabled={customizing}
                    className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all font-sans"
                  />
                  
                  {customPrompt.trim() !== "" && (
                    <button
                      onClick={() => handleAIModify("custom")}
                      disabled={customizing}
                      className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-400 text-white font-sans font-bold py-2 rounded-xl text-xs transition-colors shadow-xs cursor-pointer"
                    >
                      {customizing ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          Mutating Recipe...
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-3.5 h-3.5 text-amber-105" />
                          Transform with Gemini
                        </>
                      )}
                    </button>
                  )}
                </div>

                {customError && (
                  <div className="p-2.5 bg-red-50 text-red-700 border border-red-100 rounded-xl text-[11px] font-sans">
                    {customError}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-amber-50/30 border border-amber-200/50 rounded-2xl p-4 text-xs text-amber-900 leading-relaxed text-center font-sans space-y-2">
                <p className="font-bold font-display text-[12px]">✨ Gemini AI Customizer Is sandboxed</p>
                <p className="text-[10px] text-amber-800">
                  To enable live recipe mutations, substitutions, and custom prompts using the Gemini API, please configure a valid `GEMINI_API_KEY` in the secrets panel.
                </p>
                <div className="text-[9px] font-bold uppercase tracking-wider bg-amber-100/70 p-1.5 rounded-lg mt-2 text-amber-950">
                  Substitutions fully active
                </div>
              </div>
            )}

            {/* Smart food pairings */}
            {recipe.smartPairings && recipe.smartPairings.length > 0 && (
              <div className="pt-4 border-t border-gray-200 space-y-2.5">
                <span className="text-[9px] uppercase tracking-wider font-bold text-gray-400 block font-sans">
                  Gourmet Complementary Pairings
                </span>
                <ul className="space-y-1.5 animate-in fade-in duration-300">
                  {recipe.smartPairings.map((pair, idx) => (
                    <li key={idx} className="text-[11px] text-gray-600 font-sans font-semibold flex items-center gap-2 bg-white border border-gray-150 p-2 rounded-xl">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0"></span>
                      {pair}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <p className="text-[9px] text-gray-400 mt-8 text-center font-mono">
            Chef Copy • PantryChef AI Edition
          </p>
        </div>

      </div>
    </div>
  );
}
