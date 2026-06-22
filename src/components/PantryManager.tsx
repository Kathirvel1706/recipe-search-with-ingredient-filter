import React, { useState } from "react";
import { Plus, X, Search, Sparkles, Trash2, Salad, Flame, ChevronRight } from "lucide-react";
import { COMMON_INGREDIENTS } from "../curatedRecipes.js";

interface PantryManagerProps {
  activeIngredients: string[];
  onAddIngredient: (ingredient: string) => void;
  onRemoveIngredient: (ingredient: string) => void;
  onClearPantry: () => void;
  onTriggerSearch: () => void;
  isSearching: boolean;
}

export default function PantryManager({
  activeIngredients,
  onAddIngredient,
  onRemoveIngredient,
  onClearPantry,
  onTriggerSearch,
  isSearching,
}: PantryManagerProps) {
  const [customInput, setCustomInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customInput.trim() !== "") {
      onAddIngredient(customInput.trim());
      setCustomInput("");
    }
  };

  // Helper color map for category tags with low-contrast, minimal premium colors
  const getCategoryTheme = (category: string) => {
    switch (category) {
      case "Produce":
        return { bg: "bg-emerald-50/70 hover:bg-emerald-100/50", text: "text-emerald-900", border: "border-emerald-100" };
      case "Meat":
        return { bg: "bg-rose-50/70 hover:bg-rose-100/50", text: "text-rose-900", border: "border-rose-100" };
      case "Dairy":
        return { bg: "bg-indigo-50/70 hover:bg-indigo-100/50", text: "text-indigo-900", border: "border-indigo-100" };
      default:
        return { bg: "bg-amber-50/70 hover:bg-amber-100/50", text: "text-amber-950", border: "border-amber-100" };
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-150 shadow-xs overflow-hidden flex flex-col h-full hover:shadow-md transition-all duration-300">
      {/* Search and Header Section */}
      <div className="p-5 border-b border-gray-100 flex flex-col gap-4 bg-amber-50/10">
        <div>
          <h2 className="font-display font-bold text-base text-gray-900 flex items-center gap-2">
            <Salad className="w-5 h-5 text-amber-500" />
            1. Configure Your Pantry
          </h2>
          <p className="text-[11px] text-gray-500 font-sans mt-0.5">
            Tell us what ingredients you have in your kitchen or fridge
          </p>
        </div>

        {/* Custom Input form */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Type individual ingredients..."
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="w-full pl-3 pr-10 py-2 text-xs bg-gray-50/60 hover:bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all font-sans"
            />
            {customInput.trim() !== "" && (
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 p-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors cursor-pointer"
                title="Add ingredient"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Categorized suggestions */}
      <div className="p-5 flex-1 overflow-y-auto max-h-[300px] md:max-h-none space-y-4">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 font-sans">
          Quick-Add Staple ingredients
        </h3>

        {Object.entries(COMMON_INGREDIENTS).map(([category, items]) => {
          const theme = getCategoryTheme(category);
          return (
            <div key={category} className="space-y-1.5">
              <span className="text-[11px] font-bold text-gray-500 font-display">{category}</span>
              <div className="flex flex-wrap gap-1.5">
                {items.map((item) => {
                  const isActive = activeIngredients.includes(item);
                  return (
                    <button
                      key={item}
                      id={`pantry-item-${item.replace(/\s+/g, "-")}`}
                      type="button"
                      onClick={() => (isActive ? onRemoveIngredient(item) : onAddIngredient(item))}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer font-sans select-none ${
                        isActive
                          ? "bg-amber-500 border-amber-500 text-white shadow-sm font-semibold"
                          : `${theme.bg} ${theme.text} ${theme.border}`
                      }`}
                    >
                      {item}
                      {isActive ? (
                        <span className="ml-1 text-[9px] font-extrabold">✓</span>
                      ) : (
                        <span className="ml-1 text-[9px] text-gray-400 font-bold">+</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Active pantry tray */}
      <div className="p-5 border-t border-gray-100 bg-amber-50/5">
        <div className="flex justify-between items-center mb-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 font-sans flex items-center gap-1.5">
            Active Ingredients ({activeIngredients.length})
          </span>
          {activeIngredients.length > 0 && (
            <button
              onClick={onClearPantry}
              className="text-[10px] text-gray-400 hover:text-red-500 font-sans hover:underline flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Reset Shelf
            </button>
          )}
        </div>

        {activeIngredients.length === 0 ? (
          <div className="border border-dashed border-gray-200 rounded-xl p-5 text-center text-[11px] text-gray-400 font-sans bg-white/50">
            Pantry is empty. Click options above to stock up!
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto mb-4 bg-white p-2 rounded-xl border border-gray-150">
            {activeIngredients.map((item) => (
              <span
                key={item}
                id={`active-pantry-${item.replace(/\s+/g, "-")}`}
                className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold bg-amber-50 text-amber-950 border border-amber-250 pl-2 rounded-lg py-0.5 shadow-xs"
              >
                {item}
                <button
                  onClick={() => onRemoveIngredient(item)}
                  className="hover:bg-amber-100 text-amber-800 p-0.5 rounded-md transition-colors cursor-pointer"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Big Search/AI Trigger CTA */}
        <button
          onClick={onTriggerSearch}
          disabled={isSearching}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:from-amber-400 disabled:to-orange-400 text-white font-display font-bold py-2.5 px-4 rounded-xl shadow-md shadow-orange-500/10 transition-all hover:-translate-y-0.5 hover:shadow-lg focus:outline-none cursor-pointer"
        >
          {isSearching ? (
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              Finding Recipes...
            </div>
          ) : (
            <>
              <Sparkles className="w-4 h-4 animate-pulse text-amber-100" />
              Discover Recipes
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
