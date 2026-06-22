import React from "react";
import { Sparkles, Dumbbell, Moon, CloudRain, Salad, Flame } from "lucide-react";

interface VibePreset {
  id: string;
  name: string;
  tagline: string;
  icon: React.ReactNode;
  ingredients: string[];
  diet: string;
  mealType: string;
  query: string;
  color: string;
}

const VIBE_PRESETS: VibePreset[] = [
  {
    id: "cozy_rain",
    name: "Cozy Rainy Day",
    tagline: "Warm, comforting stew bowls",
    icon: <CloudRain className="w-4 h-4 text-sky-500" />,
    ingredients: ["Onion", "Potato", "Garlic", "Carrot", "Chicken Breast", "Rosemary", "Pasta"],
    diet: "all",
    mealType: "dinner",
    query: "Soup stew cozy comfort",
    color: "hover:bg-sky-50/40 hover:border-sky-200 border-gray-150",
  },
  {
    id: "protein_boost",
    name: "Muscle Fuel Boost",
    tagline: "Clean, protein-dense keto plates",
    icon: <Dumbbell className="w-4 h-4 text-emerald-650" />,
    ingredients: ["Chicken Breast", "Egg", "Avocado", "Spinach", "Olive Oil", "Garlic", "Lemon"],
    diet: "Keto",
    mealType: "lunch",
    query: "high protein low carb chicken",
    color: "hover:bg-emerald-50/40 hover:border-emerald-200 border-gray-150",
  },
  {
    id: "midnight",
    name: "Late-Night Cravings",
    tagline: "Express comfort pasta in 15 mins",
    icon: <Moon className="w-4 h-4 text-amber-550" />,
    ingredients: ["Pasta", "Garlic", "Tomato", "Cheese", "Olive Oil", "Chili Flakes"],
    diet: "all",
    mealType: "snack",
    query: "quick comfort pasta garlic cheese",
    color: "hover:bg-amber-50/40 hover:border-amber-200 border-gray-150",
  },
  {
    id: "green_garden",
    name: "Fresh Zen Salad",
    tagline: "Vibrant vegan antioxidant plates",
    icon: <Salad className="w-4 h-4 text-teal-650" />,
    ingredients: ["Tomato", "Cucumber", "Fresh Basil", "Avocado", "Olive Oil", "Lemon", "Onion"],
    diet: "Vegan",
    mealType: "lunch",
    query: "crisp fresh seasonal salad vinaigrette",
    color: "hover:bg-teal-50/40 hover:border-teal-200 border-gray-150",
  },
];

interface MoodVibeSelectorProps {
  onSelectVibe: (ingredients: string[], diet: string, mealType: string, query: string) => void;
  isLoading: boolean;
}

export default function MoodVibeSelector({ onSelectVibe, isLoading }: MoodVibeSelectorProps) {
  return (
    <div className="bg-white rounded-3xl border border-gray-150 p-5 shadow-xs space-y-3.5 hover:shadow-xs transition-all duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-sm text-gray-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            Culinary Mood Vibes
          </h3>
          <p className="text-[11px] text-gray-500 font-sans mt-0.5">
            Instantly set pantry staples & match trending flavor vibes
          </p>
        </div>
        <span className="text-[10px] uppercase font-bold text-amber-850 bg-amber-100/70 px-2.5 py-0.5 rounded-md font-sans">
          Recommended
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {VIBE_PRESETS.map((vibe) => (
          <button
            key={vibe.id}
            onClick={() => onSelectVibe(vibe.ingredients, vibe.diet, vibe.mealType, vibe.query)}
            disabled={isLoading}
            className={`flex flex-col text-left p-3.5 rounded-2xl border bg-white transition-all duration-300 group relative overflow-hidden cursor-pointer select-none ${vibe.color}`}
          >
            {/* Absolute accent highlight bar */}
            <div className="absolute top-0 left-0 w-1 h-full bg-transparent group-hover:bg-gradient-to-b group-hover:from-amber-450 group-hover:to-orange-550 transition-colors" />
            
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-xl bg-gray-50 group-hover:scale-105 transition-all duration-300 border border-transparent group-hover:border-gray-100">
                {vibe.icon}
              </span>
              <span className="font-display font-bold text-xs text-gray-800 group-hover:text-gray-950 transition-colors">
                {vibe.name}
              </span>
            </div>
            
            <p className="text-[10px] text-gray-400 font-sans leading-relaxed mt-1 flex-1">
              {vibe.tagline}
            </p>
            
            <span className="text-[9px] font-mono font-bold text-gray-400 group-hover:text-amber-700 mt-2.5 flex items-center gap-1 transition-colors">
              Pre-load {vibe.ingredients.length} items →
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
