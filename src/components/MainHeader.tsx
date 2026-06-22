import { ChefHat, Sparkles, AlertCircle } from "lucide-react";

interface MainHeaderProps {
  apiKeyConfigured: boolean;
  isLoading: boolean;
}

export default function MainHeader({ apiKeyConfigured, isLoading }: MainHeaderProps) {
  return (
    <header className="border-b border-gray-150 bg-white/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        
        {/* Branding */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-amber-500/20 transform hover:rotate-6 transition-transform">
            <ChefHat className="w-5.5 h-5.5" />
          </div>
          <div>
            <h1 className="font-display font-black text-xl tracking-tight text-gray-900 flex items-center gap-2">
              PantryChef
              <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-mono font-bold tracking-wider">
                PRO 3.0
              </span>
            </h1>
            <p className="text-[11px] text-gray-500 font-medium font-sans">
              Smart Ingredient-First Culinary Discovery Agent
            </p>
          </div>
        </div>

        {/* Status indicator */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {isLoading ? (
            <div className="flex items-center gap-2 bg-amber-50/80 border border-amber-200 text-amber-800 px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold shadow-xs animate-pulse">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              AI CO-CHEF IS DEVELOPING RECIPES...
            </div>
          ) : apiKeyConfigured ? (
            <div className="flex items-center gap-2 bg-emerald-50/80 border border-emerald-100 text-emerald-900 px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              <Sparkles className="w-3.5 h-3.5 text-emerald-650 animate-spin-slow inline" />
              GEMINI CO-CHEF ACTIVE
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-amber-50/60 border border-amber-100 text-amber-800 px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 inline" />
              LOCAL DISCOVERY DRIVER ACTIVE
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
