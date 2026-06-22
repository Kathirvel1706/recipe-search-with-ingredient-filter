import { 
  Heart, Flame, Clock, Landmark, Sparkles, MapPin, 
  Utensils, Pizza, Apple, Cake, Leaf
} from "lucide-react";

interface GourmetCategoriesProps {
  onSelectCategory: (payload: { query: string; diet: string; mealType: string }) => void;
  recipesCount: number;
}

export default function GourmetCategories({
  onSelectCategory,
  recipesCount
}: GourmetCategoriesProps) {
  
  // Cuisine options with attractive gradient tags and illustrations
  const cuisines = [
    { name: "Italian", query: "Italian", desc: "Fresh herbs, tomatoes, pastas & savory olive oils", bg: "from-emerald-500 to-teal-600", icon: Pizza },
    { name: "Japanese", query: "Japanese", desc: "Soy glazes, rice bowls, fish stables & delicate flavors", bg: "from-rose-500 to-red-600", icon: Utensils },
    { name: "Mexican", query: "Mexican", desc: "Spiced beans, crisp torts, citrus, zesty tacos & salsas", bg: "from-amber-500 to-orange-600", icon: Flame },
    { name: "Thai", query: "Thai", desc: "Coconut broths, curry seeds, noodles & lime grass hints", bg: "from-yellow-400 to-amber-550", icon: Clock },
    { name: "Mediterranean", query: "Mediterranean", desc: "Feta salads, healthy beans, olive blends & roasted veggies", bg: "from-indigo-500 to-blue-600", icon: Landmark },
    { name: "French", query: "French", desc: "Rich butter stews, delicate garlic bakes & exquisite culinary", bg: "from-purple-500 to-violet-650", icon: Sparkles }
  ];

  // Meal types with elegant styling represent recipe classifications
  const mealTypes = [
    { name: "Breakfast Club", query: "", mealType: "breakfast", desc: "Eggs, toasts, pancakes & early mornings", icon: Clock, color: "text-amber-600 bg-amber-50 border-amber-100" },
    { name: "Gourmet Dinner", query: "", mealType: "dinner", desc: "Pristine steaks, pastas & dynamic dishes", icon: Flame, color: "text-rose-600 bg-rose-50 border-rose-100" },
    { name: "Casual Lunch", query: "", mealType: "lunch", desc: "Quick wraps, salads, and hearty bowls", icon: Apple, color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { name: "Sweet Desserts", query: "", mealType: "dessert", desc: "Fudges, bakes, or light fruit sorbets", icon: Cake, color: "text-purple-600 bg-purple-50 border-purple-100" }
  ];

  // Diet curations
  const dietCollections = [
    { name: "100% Plant-Based", diet: "Vegan", query: "", desc: "Zero dairy, egg, or animal protein triggers", icon: Leaf },
    { name: "Gluten-Free Flourish", diet: "Gluten-Free", query: "", desc: "Safe starch alternatives, grains, and wheat-free", icon: ShieldCheckIcon },
    { name: "High Power Keto", diet: "Keto", query: "", desc: "Fats and proteins optimized, low carb margins", icon: Flame }
  ];

  function ShieldCheckIcon(props: any) {
    return (
      <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    )
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      
      {/* Intro board */}
      <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-black text-xl text-gray-900">Gourmet Curation Index</h2>
          <p className="text-xs text-gray-400 font-sans mt-0.5">Explore our staple menus sorted by global cooking paths and vibes</p>
        </div>
        <span className="text-[11px] font-mono font-bold bg-amber-50 text-amber-900 border border-amber-200/50 px-3.5 py-1.5 rounded-xl self-start md:self-auto">
          {recipesCount} RECIPIES IN DYNAMIC CATALOGUE
        </span>
      </div>

      {/* 1. Global Cuisine Sectors */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans pl-1">
          Browse by Culinary Region
        </h3>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cuisines.map((c) => {
            const IconComp = c.icon;
            return (
              <div
                key={c.name}
                onClick={() => onSelectCategory({ query: c.query, diet: "all", mealType: "all" })}
                className="group relative bg-white border border-gray-150 rounded-3xl p-5 overflow-hidden shadow-xs hover:shadow-md hover:border-amber-200 transition-all cursor-pointer flex flex-col justify-between h-[150px] hover:-translate-y-0.5"
              >
                {/* Decorative background overlay */}
                <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${c.bg} opacity-5 rounded-bl-[100px] group-hover:scale-110 transition-transform duration-550`}></div>

                <div className="space-y-2 relative z-10">
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${c.bg} text-white flex items-center justify-center shadow-xs`}>
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-gray-901 group-hover:text-amber-500 transition-colors">
                      {c.name} Cooking
                    </h4>
                    <p className="text-[11px] text-gray-400 font-sans leading-relaxed mt-0.5 max-w-[200px]">
                      {c.desc}
                    </p>
                  </div>
                </div>

                <div className="text-[10px] font-display font-bold text-amber-600 flex items-center gap-1 group-hover:translate-x-1.5 transition-transform self-end justify-end w-full">
                  Explore Dishes
                  <span>→</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Meal Classification and Diets */}
      <div className="grid md:grid-cols-2 gap-8 pt-4 border-t border-gray-100">
        
        {/* Left Col: Meal types */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans pl-1">
            Category Meal Placement
          </h3>

          <div className="space-y-3">
            {mealTypes.map((m) => {
              const IconComp = m.icon;
              return (
                <div
                  key={m.name}
                  onClick={() => onSelectCategory({ query: "", diet: "all", mealType: m.mealType })}
                  className="group bg-white p-4 rounded-2xl border border-gray-150 hover:border-gray-200 hover:shadow-xs transition-all cursor-pointer flex items-center gap-4"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${m.color}`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-xs font-bold text-gray-901 group-hover:text-amber-500 transition-colors">{m.name}</h4>
                    <p className="text-[10px] text-gray-400 font-sans mt-0.5">{m.desc}</p>
                  </div>
                  <span className="text-xs text-gray-300 group-hover:text-amber-500 group-hover:translate-x-1 transition-all">❯</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Diet Collections */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans pl-1">
            Dietary Foundations
          </h3>

          <div className="space-y-3">
            {dietCollections.map((d) => {
              const IconComp = d.icon;
              return (
                <div
                  key={d.name}
                  onClick={() => onSelectCategory({ query: "", diet: d.diet, mealType: "all" })}
                  className="group bg-white p-4 rounded-2xl border border-gray-150 hover:border-gray-200 hover:shadow-xs transition-all cursor-pointer flex items-center gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-50 text-emerald-650 flex items-center justify-center border border-gray-150 group-hover:bg-emerald-50 group-hover:border-emerald-200 group-hover:text-emerald-700 transition-colors">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-xs font-bold text-gray-901 group-hover:text-amber-500 transition-colors">{d.name}</h4>
                    <p className="text-[10px] text-gray-400 font-sans mt-0.5">{d.desc}</p>
                  </div>
                  <span className="text-xs text-gray-300 group-hover:text-amber-500 group-hover:translate-x-1 transition-all">❯</span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
