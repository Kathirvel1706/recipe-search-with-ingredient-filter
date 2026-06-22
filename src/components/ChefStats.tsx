import React, { useEffect, useState } from "react";
import { Award, Flame, Calendar, Leaf, Trophy, Sparkles } from "lucide-react";

interface ChefStatsProps {
  discoveredCount: number;
  pantryCount: number;
  bookmarkCount: number;
}

export default function ChefStats({ discoveredCount, pantryCount, bookmarkCount }: ChefStatsProps) {
  const [streak, setStreak] = useState(3); // Mock starting streak for visual design
  const [wasteSaved, setWasteSaved] = useState(4.2); // Start with visual weight in kg

  useEffect(() => {
    // Dynamically scale stats slightly based on pantry changes to mimic live telemetry feedback
    setWasteSaved(parseFloat((4.2 + pantryCount * 0.45).toFixed(1)));
  }, [pantryCount]);

  // Determine Chef Rank Title
  const getChefTitle = () => {
    const totalScore = pantryCount + bookmarkCount * 3 + discoveredCount * 0.5;
    if (totalScore > 20) return { name: "Master Gastronomist", color: "from-amber-600 to-orange-600", rank: "LV. 4" };
    if (totalScore > 12) return { name: "Sous Chef de Cuisine", color: "from-amber-600 to-amber-700", rank: "LV. 3" };
    if (totalScore > 6) return { name: "Artisanal Home Cook", color: "from-amber-500 to-amber-600", rank: "LV. 2" };
    return { name: "Aspiring Culinarian", color: "from-gray-500 to-gray-700", rank: "LV. 1" };
  };

  const currentRank = getChefTitle();

  return (
    <div className="bg-white rounded-3xl border border-gray-150 p-5 shadow-xs hover:shadow-md transition-all duration-300">
      {/* Level Header Banner */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-500">
            <Trophy className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block leading-none font-sans">Culinary Status</span>
            <span className={`text-[12px] font-display font-black bg-gradient-to-r ${currentRank.color} bg-clip-text text-transparent`}>
              {currentRank.name}
            </span>
          </div>
        </div>
        <span className="text-[10px] font-mono bg-amber-100/70 text-amber-950 px-2 py-0.5 rounded-md font-bold">
          {currentRank.rank}
        </span>
      </div>

      {/* Grid Items */}
      <div className="grid grid-cols-2 gap-2.5">
        
        {/* Streak Counter */}
        <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100/80 hover:bg-white transition-all duration-300">
          <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block font-sans">Streak</span>
          <span className="text-[11px] font-display font-semibold text-gray-800 block mt-0.5">{streak} Days Cooked</span>
        </div>

        {/* Waste Saved Counter */}
        <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100/80 hover:bg-white transition-all duration-300">
          <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block font-sans">Saved Discard</span>
          <span className="text-[11px] font-display font-semibold text-gray-850 block mt-0.5">{wasteSaved} kg Solid</span>
        </div>

        {/* Pantry Count */}
        <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100/80 hover:bg-white transition-all duration-300">
          <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block font-sans">My Stock</span>
          <span className="text-[11px] font-display font-semibold text-gray-800 block mt-0.5">{pantryCount} Staples</span>
        </div>

        {/* Discovered Counter */}
        <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100/80 hover:bg-white transition-all duration-300">
          <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block font-sans">Cookbook Pinned</span>
          <span className="text-[11px] font-display font-semibold text-gray-800 block mt-0.5">{bookmarkCount} Recipes</span>
        </div>

      </div>
    </div>
  );
}
