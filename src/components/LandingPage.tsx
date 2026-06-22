import { 
  ChefHat, Salad, Sparkles, Flame, Clock, 
  CheckCircle, ArrowRight, BookOpen, ShieldCheck 
} from "lucide-react";

interface LandingPageProps {
  onEnterDashboard: () => void;
  pantryCount: number;
  bookmarkCount: number;
  curatedCount: number;
  apiKeyConfigured: boolean;
}

export default function LandingPage({
  onEnterDashboard,
  pantryCount,
  bookmarkCount,
  curatedCount,
  apiKeyConfigured
}: LandingPageProps) {
  return (
    <div className="bg-slate-50/50 min-h-[calc(100vh-73px)] flex flex-col font-sans relative overflow-hidden">
      
      {/* Decorative gradient background blur */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-200/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-12 right-12 w-[300px] h-[300px] bg-rose-200/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10 flex-1 flex flex-col justify-between">
        
        {/* Hero Section */}
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200/70 text-amber-900 px-4 py-1.5 rounded-full text-xs font-semibold shadow-xs animate-fade-in">
            <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            Discover Culinary Magic from Your Pantry
          </div>
          
          <h1 className="font-display font-black text-4xl sm:text-6xl text-gray-900 tracking-tight leading-tight">
            Gourmet Meals. <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 bg-clip-text text-transparent">
              Zero Kitchen Waste.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-gray-500 max-w-xl mx-auto leading-relaxed font-sans">
            Input the baseline ingredients stacked in your fridge. Let our smart algorithms and server-side 
            Gemini AI suggest flawless, adaptive recipes with smart substitutes tailored specifically to your shelves.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
            <button
              onClick={onEnterDashboard}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-2xl font-display font-bold text-sm shadow-lg shadow-orange-500/20 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer group"
            >
              Enter Chef Dashboard
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            
            <a 
              href="#project-overview"
              className="w-full sm:w-auto px-6 py-4 bg-white hover:bg-gray-100 border border-gray-250 text-gray-700 rounded-2xl font-display font-bold text-sm transition-all text-center flex items-center justify-center gap-2 focus:outline-none cursor-pointer"
            >
              Learn How It Works
            </a>
          </div>
        </div>

        {/* Dynamic Metric Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-16 text-center animate-fade-in">
          <div className="bg-white p-5 rounded-2xl border border-gray-150/80 shadow-xs">
            <span className="block font-display font-black text-2xl text-amber-500">{pantryCount}</span>
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mt-1">Shelved items</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-150/80 shadow-xs">
            <span className="block font-display font-black text-2xl text-orange-500">{curatedCount}</span>
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mt-1">Staple library</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-150/80 shadow-xs">
            <span className="block font-display font-black text-2xl text-rose-500">{bookmarkCount}</span>
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mt-1">Saved journal</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-150/80 shadow-xs">
            <span className="block font-display font-bold text-xs text-emerald-850 px-2 py-1 bg-emerald-50 rounded-lg max-w-[120px] mx-auto uppercase tracking-wide font-mono mt-1">
              {apiKeyConfigured ? "CO-CHEF ON" : "LOCAL ACTIVE"}
            </span>
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mt-2">AI Processing</span>
          </div>
        </div>

        {/* Project Overview section */}
        <div id="project-overview" className="mt-28 space-y-12 border-t border-gray-200/60 pt-16 scroll-mt-6">
          <div className="text-center space-y-2">
            <h2 className="font-display font-black text-2xl sm:text-3xl text-gray-901">
              The PantryChef Architecture
            </h2>
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              How our system processes your kitchen state to curate personalized dining cards.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="bg-white p-6 rounded-3xl border border-gray-150/80 shadow-xs space-y-4 hover:shadow-md transition-shadow duration-300">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500">
                <Salad className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-amber-600 font-sans tracking-wide">Step 01</span>
                <h3 className="font-display font-bold text-base text-gray-900">Virtual Cupboard Ledger</h3>
                <p className="text-xs text-gray-500 leading-relaxed font-sans">
                  Register active items lying around on shelves or in freezer bins. Organize by Meat, Produce, Spice, or Dairy categories.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-6 rounded-3xl border border-gray-150/80 shadow-xs space-y-4 hover:shadow-md transition-shadow duration-300">
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-orange-600 font-sans tracking-wide">Step 02</span>
                <h3 className="font-display font-bold text-base text-gray-900">Adaptive Scoring Engine</h3>
                <p className="text-xs text-gray-500 leading-relaxed font-sans">
                  The local engine immediately scores recipes. We highlight missing items, calculate custom match ratios, and flag dietary criteria.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-6 rounded-3xl border border-gray-150/80 shadow-xs space-y-4 hover:shadow-md transition-shadow duration-300">
              <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-rose-600 font-sans tracking-wide">Step 03</span>
                <h3 className="font-display font-bold text-base text-gray-900">Gemini AI Transformations</h3>
                <p className="text-xs text-gray-500 leading-relaxed font-sans">
                  Transform or alter items on the fly! Render any plate gluten-free, vegan or extra flaming hot. Dynamic substitutions are computed on server-side nodes.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Basic Information section */}
        <div className="mt-20 bg-amber-500/5 rounded-3xl border border-amber-500/10 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 flex-1">
            <h3 className="font-display font-bold text-lg text-amber-950 flex items-center gap-2">
              <ShieldCheck className="w-5.5 h-5.5 text-amber-650" />
              Developer Sandbox Policy Notice
            </h3>
            <p className="text-xs text-amber-80 *0/80 leading-relaxed font-sans max-w-2xl">
              This system is fully sandboxed in compliance with safety metrics. Client configurations are preserved 
              securely using native local database schemas in your local browser storage registry. The server-side Gemini Co-Chef runs 
              seamlessly to customize materials, and automatically falling back to robust offline logic if secrets are not seeded.
            </p>
          </div>
          
          <button
            onClick={onEnterDashboard}
            className="px-6 py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-xs font-display font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer max-w-full"
          >
            Launch Dashboard
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

    </div>
  );
}
