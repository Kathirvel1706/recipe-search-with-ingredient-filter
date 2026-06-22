import React, { useState } from "react";
import { 
  Apple, Beef, Egg, Flame, Plus, X, 
  Trash2, RefreshCw, Sparkles, CheckSquare, Square, Inbox
} from "lucide-react";
import { COMMON_INGREDIENTS } from "../curatedRecipes.js";

interface IngredientInventoryProps {
  pantry: string[];
  onAddIngredient: (item: string) => void;
  onRemoveIngredient: (item: string) => void;
  onClearPantry: () => void;
  onTriggerSearch: () => void;
  isSearching: boolean;
}

export default function IngredientInventory({
  pantry,
  onAddIngredient,
  onRemoveIngredient,
  onClearPantry,
  onTriggerSearch,
  isSearching
}: IngredientInventoryProps) {
  const [itemName, setItemName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"Produce" | "Meat" | "Dairy" | "Pantry" | "Spices">("Produce");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (itemName.trim() !== "") {
      const formatted = itemName.trim().charAt(0).toUpperCase() + itemName.slice(1).trim();
      onAddIngredient(formatted);
      setItemName("");
    }
  };

  // Stock ratios per category
  const getCategoryCounts = () => {
    const counts = { Produce: 0, Meat: 0, Dairy: 0, Pantry: 0, Spices: 0 };
    pantry.forEach((item) => {
      // Find category in COMMON_INGREDIENTS mapping
      let matched = false;
      Object.entries(COMMON_INGREDIENTS).forEach(([cat, list]) => {
        if (list.includes(item)) {
          (counts as any)[cat] = ((counts as any)[cat] || 0) + 1;
          matched = true;
        }
      });
      if (!matched) {
        // Fallback or custom items default to Pantry category
        counts.Pantry += 1;
      }
    });
    return counts;
  };

  const counts = getCategoryCounts();
  const totalInStock = pantry.length;

  const categoryIcons = {
    Produce: Apple || "🥬",
    Meat: Beef || "🥩",
    Dairy: Egg || "🥛",
    Pantry: Inbox || "🥫",
    Spices: Flame || "🌶️"
  };

  const fillDefaultStaples = () => {
    const staples = ["Garlic", "Pasta", "Tomato", "Fresh Basil", "Olive Oil", "Salt", "Black Pepper", "Butter", "Eggs"];
    staples.forEach(item => onAddIngredient(item));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* 1. Header welcome */}
      <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="font-display font-black text-xl text-gray-901">Kitchen Ledger Inventory</h2>
          <p className="text-xs text-gray-400 font-sans mt-0.5">Visually track, restock, or clear active items stored deep inside your kitchen cupboards</p>
        </div>

        <div className="flex gap-2">
          {totalInStock > 0 && (
            <button
              onClick={onClearPantry}
              className="px-4 py-2 border border-red-200 hover:bg-red-50 text-red-600 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Empty Freezer
            </button>
          )}

          <button
            onClick={fillDefaultStaples}
            className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/50 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Stock Staples
          </button>
        </div>
      </div>

      {/* 2. Visual Cabinet Shelf ratios */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {Object.keys(COMMON_INGREDIENTS).map((catName) => {
          const catCount = (counts as any)[catName] || 0;
          return (
            <div key={catName} className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs text-center space-y-1">
              <span className="block text-xl">
                {catName === "Produce" ? "🥬" : catName === "Meat" ? "🥩" : catName === "Dairy" ? "🥛" : catName === "Spices" ? "🌶️" : "🥫"}
              </span>
              <span className="block font-display font-bold text-xs text-gray-901">{catName}</span>
              <span className="block text-[10px] text-gray-400 font-semibold">{catCount} in stock</span>
            </div>
          );
        })}
      </div>

      {/* 3. Add Custom Ingredient Workbench */}
      <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans pl-0.5 mb-4">
          Add Custom Ingredient Stock
        </h3>
        
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="E.g., Fresh rosemary, ribeye steak, parmesan cheese, chili powder..."
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            className="flex-1 px-4 py-3 text-xs bg-slate-50/60 hover:bg-slate-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all font-sans"
          />

          <div className="flex gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as any)}
              className="bg-slate-50 border border-gray-250 rounded-xl px-3 text-xs font-semibold text-gray-700 focus:outline-none"
            >
              <option value="Produce">Produce Shelf</option>
              <option value="Meat">Meat Locker</option>
              <option value="Dairy">Dairy Cooler</option>
              <option value="Pantry">Pantry Staples</option>
              <option value="Spices">Spice Rack</option>
            </select>

            <button
              type="submit"
              className="px-5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl font-display font-bold text-xs shadow-sm cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Stock
            </button>
          </div>
        </form>
      </div>

      {/* 4. Categorized Grocery Checklist */}
      <div className="space-y-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans pl-1">
          Stock Items Cabinet Checklists
        </h3>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(COMMON_INGREDIENTS).map(([category, items]) => (
            <div key={category} className="bg-white rounded-3xl border border-gray-150 shadow-xs p-5 space-y-3.5 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                <span className="font-display font-extrabold text-xs text-gray-901 flex items-center gap-1.5">
                  <span className="text-sm">
                    {category === "Produce" ? "🥬" : category === "Meat" ? "🥩" : category === "Dairy" ? "🥛" : category === "Spices" ? "🌶️" : "🥫"}
                  </span>
                  {category}
                </span>
                <span className="text-[10px] bg-slate-50 border border-gray-200 text-gray-500 font-mono font-bold px-2 py-0.5 rounded-lg">
                  {(counts as any)[category] || 0} active
                </span>
              </div>

              <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                {items.map((item) => {
                  const isActive = pantry.includes(item);
                  return (
                    <button
                      key={item}
                      onClick={() => (isActive ? onRemoveIngredient(item) : onAddIngredient(item))}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs font-sans transition-all cursor-pointer ${
                        isActive
                          ? "bg-amber-500/10 hover:bg-amber-500/15 text-amber-950 font-semibold border border-transparent"
                          : "hover:bg-slate-50 text-gray-500 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {isActive ? (
                          <CheckSquare className="w-4 h-4 text-amber-500 stroke-[2.5]" />
                        ) : (
                          <Square className="w-4 h-4 text-gray-300" />
                        )}
                        <span>{item}</span>
                      </div>

                      {isActive && (
                        <span className="text-[9px] bg-amber-500 text-white font-extrabold px-1.5 py-0.5 rounded-md scale-95 uppercase tracking-wide">
                          Stock
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Trigger Recipe match action */}
      <div className="bg-amber-500/5 rounded-3xl border border-amber-500/10 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-left">
          <p className="text-xs font-semibold text-amber-950">Active Ingredient Stock Rate: <span className="font-bold underline">{totalInStock} items</span></p>
          <p className="text-[10px] text-gray-400 mt-0.5">Ready to query AI co-chef and local fallback modules with your virtual pantry ledger?</p>
        </div>

        <button
          onClick={onTriggerSearch}
          disabled={isSearching}
          className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 disabled:opacity-55 rounded-xl font-display font-bold text-xs shadow-md shadow-orange-500/10 cursor-pointer flex items-center gap-1.5"
        >
          {isSearching ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              Refreshing matches...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-amber-100" />
              Refresh Recipes
            </>
          )}
        </button>
      </div>

    </div>
  );
}
