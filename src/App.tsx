import { useState, useEffect } from "react";
import { 
  ChefHat, LayoutGrid, Search, Heart, Sliders, ShoppingBag, 
  Salad, BookOpen, Sparkles, AlertCircle, MessageSquareWarning, 
  Home, Menu, X, Utensils, Compass, Settings, Archive, CheckCircle, Flame, Info
} from "lucide-react";

import { Recipe, SearchFilters } from "./types.js";
import { CURATED_RECIPES } from "./curatedRecipes.js";
import LandingPage from "./components/LandingPage.js";
import PreferencesManager from "./components/PreferencesManager.js";
import GourmetCategories from "./components/GourmetCategories.js";
import IngredientInventory from "./components/IngredientInventory.js";
import RecipeDetailsWorkspace from "./components/RecipeDetailsWorkspace.js";
import ShoppingList from "./components/ShoppingList.js";
import MoodVibeSelector from "./components/MoodVibeSelector.js";
import RecipeCard from "./components/RecipeCard.js";
import ChefStats from "./components/ChefStats.js";

interface UserPreferences {
  diet: string;
  maxDuration: string;
  portions: number;
  excludedAllergies: string[];
  tempUnit: "C" | "F";
  kitchenSkill: "Beginner" | "Intermediate" | "Master";
}

export default function App() {
  // --- CORE VIEW STATE NAVIGATION ---
  const [currentView, setCurrentView] = useState<"home" | "dashboard">(() => {
    const saved = localStorage.getItem("pantrychef_currentview");
    return (saved === "dashboard") ? "dashboard" : "home";
  });

  const [activeSection, setActiveSection] = useState<
    "recipes" | "categories" | "cabinet" | "cookbook" | "checklist" | "preferences" | "details"
  >("recipes");

  // Track previous sections for seamless back-navigation from Details View
  const [prevSection, setPrevSection] = useState<typeof activeSection>("recipes");

  // --- PERSISTENT DATA STATES ---
  const [pantry, setPantry] = useState<string[]>(() => {
    const saved = localStorage.getItem("pantrychef_pantry");
    return saved ? JSON.parse(saved) : ["Garlic", "Pasta", "Tomato", "Fresh Basil"];
  });

  const [shoppingList, setShoppingList] = useState<string[]>(() => {
    const saved = localStorage.getItem("pantrychef_shopping");
    return saved ? JSON.parse(saved) : [];
  });

  const [bookmarks, setBookmarks] = useState<Recipe[]>(() => {
    const saved = localStorage.getItem("pantrychef_bookmarks");
    return saved ? JSON.parse(saved) : [];
  });

  const [recipeNotes, setRecipeNotes] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem("pantrychef_recipenotes");
    return saved ? JSON.parse(saved) : {};
  });

  const [sortBy, setSortBy] = useState<"match" | "newest" | "alphabetical" | "prepTime">("match");

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const saved = localStorage.getItem("pantrychef_preferences");
    return saved ? JSON.parse(saved) : {
      diet: "all",
      maxDuration: "all",
      portions: 2,
      excludedAllergies: [],
      tempUnit: "F",
      kitchenSkill: "Intermediate"
    };
  });

  // --- QUERY & RESULTS STATES ---
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    ingredients: pantry,
    diet: preferences.diet,
    mealType: "all",
    prepTime: preferences.maxDuration,
  });

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [apiKeyConfigured, setApiKeyConfigured] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  // Mobile sidebar menu toggle state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // --- PERSISTENCE EFFECT WRAPPER ---
  useEffect(() => {
    localStorage.setItem("pantrychef_currentview", currentView);
  }, [currentView]);

  useEffect(() => {
    localStorage.setItem("pantrychef_pantry", JSON.stringify(pantry));
    setFilters(f => ({ ...f, ingredients: pantry }));
  }, [pantry]);

  useEffect(() => {
    localStorage.setItem("pantrychef_shopping", JSON.stringify(shoppingList));
  }, [shoppingList]);

  useEffect(() => {
    localStorage.setItem("pantrychef_bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem("pantrychef_recipenotes", JSON.stringify(recipeNotes));
  }, [recipeNotes]);

  useEffect(() => {
    localStorage.setItem("pantrychef_preferences", JSON.stringify(preferences));
  }, [preferences]);

  // Check config on initial setup mounted
  useEffect(() => {
    async function fetchConfig() {
      try {
        const response = await fetch("/api/config");
        if (response.ok) {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const data = await response.json();
            setApiKeyConfigured(data.apiKeyConfigured);
          }
        }
      } catch (err) {
        console.error("Failed to fetch configuration variables:", err);
      }
    }
    fetchConfig();
    
    // Quick initialize list of recipes based on baseline stocked pantry
    handleSearchRecipes(pantry, {
      query: "",
      ingredients: pantry,
      diet: preferences.diet,
      mealType: "all",
      prepTime: preferences.maxDuration,
    });
  }, []);

  // --- PANTRY STOCK HANDLERS ---
  const handleAddIngredient = (item: string) => {
    const capitalized = item.charAt(0).toUpperCase() + item.slice(1);
    if (!pantry.includes(capitalized)) {
      setPantry([...pantry, capitalized]);
    }
  };

  const handleRemoveIngredient = (item: string) => {
    setPantry(pantry.filter(i => i !== item));
  };

  const handleClearPantry = () => {
    setPantry([]);
  };

  // --- GROCERY LIST HANDLERS ---
  const handleAddShoppingItem = (item: string) => {
    if (!shoppingList.includes(item)) {
      setShoppingList([...shoppingList, item]);
    }
  };

  const handleAddBulkShoppingItems = (itemsToAdd: string[]) => {
    const uniqueNew = itemsToAdd.filter(item => !shoppingList.includes(item));
    if (uniqueNew.length > 0) {
      setShoppingList([...shoppingList, ...uniqueNew]);
    }
  };

  const handleRemoveShoppingItem = (index: number) => {
    setShoppingList(shoppingList.filter((_, idx) => idx !== index));
  };

  const handleClearShoppingList = () => {
    setShoppingList([]);
  };

  // --- PERSONAL RECIPE NOTES ---
  const handleSaveRecipeNote = (recipeId: string, note: string) => {
    setRecipeNotes((prev) => ({
      ...prev,
      [recipeId]: note,
    }));
  };

  // --- PERSONAL BOOKMARK JOURNAL ---
  const handleToggleBookmark = (recipe: Recipe) => {
    const exists = bookmarks.some(b => b.id === recipe.id || b.title === recipe.title);
    if (exists) {
      setBookmarks(bookmarks.filter(b => b.id !== recipe.id && b.title !== recipe.title));
    } else {
      setBookmarks([...bookmarks, recipe]);
    }
  };

  // --- USER SETTINGS INTEGRATION ---
  const handleSavePreferences = (newPrefs: UserPreferences) => {
    setPreferences(newPrefs);
    // Auto-update filter variables
    const updatedFilters = {
      ...filters,
      diet: newPrefs.diet,
      prepTime: newPrefs.maxDuration
    };
    setFilters(updatedFilters);
    // Refresh recipes listings
    handleSearchRecipes(pantry, updatedFilters);
  };

  // --- CUISINES & MOOD PRESET BINDINGS ---
  const handleSelectVibe = (ingredients: string[], diet: string, mealType: string, query: string) => {
    setPantry(ingredients);
    const updatedFilters: SearchFilters = {
      query,
      ingredients,
      diet,
      mealType,
      prepTime: preferences.maxDuration,
    };
    setFilters(updatedFilters);
    setActiveSection("recipes");
    handleSearchRecipes(ingredients, updatedFilters);
  };

  const handleSelectCuisinePreset = (payload: { query: string; diet: string; mealType: string }) => {
    const updatedFilters: SearchFilters = {
      query: payload.query,
      ingredients: pantry,
      diet: payload.diet !== "all" ? payload.diet : preferences.diet,
      mealType: payload.mealType,
      prepTime: preferences.maxDuration
    };
    setFilters(updatedFilters);
    setActiveSection("recipes");
    handleSearchRecipes(pantry, updatedFilters);
  };

  // --- CENTRAL SEARCH SERVICE CONTROLLER ---
  const handleSearchRecipes = async (activePantry: string[], queryFilters: SearchFilters) => {
    setIsLoading(true);
    setSearchError("");
    try {
      const payload: SearchFilters = {
        ...queryFilters,
        ingredients: activePantry
      };

      const response = await fetch("/api/recipes/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let errMsg = "Failed to resolve search results.";
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errData = await response.json();
            errMsg = errData.error || errMsg;
          } else {
            const rawText = await response.text();
            if (rawText.toLowerCase().includes("<!doctype html>") || rawText.includes("<html>")) {
              errMsg = "The search server is initializing. Please tap Search again in a few seconds.";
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
        throw new Error("Invalid response received from search server. Please try again.");
      }

      const data = await response.json();
      const loadedRecipes = (data.recipes || []).map((r: Recipe, idx: number) => ({
        ...r,
        createdAt: r.createdAt || (Date.now() - idx * 1000)
      }));
      setRecipes(loadedRecipes);
      setApiKeyConfigured(data.apiKeyConfigured);
      
      if (data.error) {
        setSearchError(data.error);
      }
    } catch (err: any) {
      console.error("Find Recipes Search Error:", err);
      setSearchError(err.message || "Connection failure with backend server.");
    } finally {
      setIsLoading(false);
    }
  };

  const triggerSearchAction = () => {
    handleSearchRecipes(pantry, filters);
  };

  // Listener to customized recipe variations
  const handleRecipeModified = (modified: Recipe) => {
    const withTime = {
      ...modified,
      createdAt: Date.now()
    };
    setSelectedRecipe(withTime);
    
    // 1. Replace in active discovery results
    if (recipes.some(r => r.id === modified.id || r.title === modified.title)) {
      setRecipes(recipes.map(r => (r.id === modified.id || r.title === modified.title) ? withTime : r));
    } else {
      setRecipes([withTime, ...recipes]);
    }

    // 2. Also replace in bookmarked recipes if pinned there
    if (bookmarks.some(b => b.id === modified.id || b.title === modified.title)) {
      setBookmarks(bookmarks.map(b => (b.id === modified.id || b.title === modified.title) ? withTime : b));
    }
  };

  // Quick navigation state switcher
  const handleSelectRecipeCard = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setPrevSection(activeSection);
    setActiveSection("details");
  };

  // Dynamically compute sorted recipes based on the selected criteria
  const sortedRecipes = [...recipes].sort((a, b) => {
    if (sortBy === "alphabetical") {
      return a.title.localeCompare(b.title);
    }
    if (sortBy === "prepTime") {
      return a.prepTime - b.prepTime;
    }
    if (sortBy === "newest") {
      const timeA = a.createdAt || 0;
      const timeB = b.createdAt || 0;
      return timeB - timeA;
    }
    return 0; // "match" or default unsorted (keeps API order)
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans select-none antialiased">
      
      {/* 1. Global sticky top header and brand navigation */}
      <header className="border-b border-gray-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-40 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          
          {/* Logo brand block */}
          <div 
            onClick={() => setCurrentView("home")} 
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 active:scale-95 transition-all"
          >
            <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-sm shadow-amber-500/10">
              <ChefHat className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="font-display font-black text-lg tracking-tight text-gray-901 flex items-center gap-1.5">
                PantryChef
                <span className="text-[9px] bg-amber-50 text-amber-900 border border-amber-205/65 px-1.5 py-0.5 rounded font-mono font-bold">
                  v3.0
                </span>
              </h1>
              <span className="text-[10px] text-gray-400 font-semibold block uppercase tracking-wide leading-0">Intelligent Culinary AI</span>
            </div>
          </div>

          {/* Center primary view selectors */}
          <nav className="flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200/50">
            <button
              onClick={() => setCurrentView("home")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold font-display cursor-pointer transition-all flex items-center gap-1.5 ${
                currentView === "home"
                  ? "bg-white text-gray-900 shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Introduction</span>
            </button>
            <button
              onClick={() => {
                setCurrentView("dashboard");
                setActiveSection("recipes");
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold font-display cursor-pointer transition-all flex items-center gap-1.5 ${
                currentView === "dashboard"
                  ? "bg-white text-gray-900 shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Chef Dashboard</span>
            </button>
          </nav>

          {/* Micro status indicators or stats */}
          <div className="hidden lg:flex items-center gap-2">
            {apiKeyConfigured ? (
              <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-950 border border-emerald-200/50 px-3 py-1.5 rounded-xl text-[10px] font-mono font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                <Sparkles className="w-3 h-3 text-emerald-650 inline" />
                GEMINI ACTIVE
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-slate-50 text-gray-500 border border-gray-200/60 px-3 py-1.5 rounded-xl text-[10px] font-mono font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                LOCAL SANDBOX
              </div>
            )}
          </div>

          {/* Mobile Hamburguer sidebar toggle */}
          {currentView === "dashboard" && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 border border-gray-200 text-gray-700 bg-white rounded-xl md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}

        </div>
      </header>

      {/* 2. Main content routing stage switcher */}
      {currentView === "home" ? (
        
        /* Render pristine high-fidelity landing introduction view */
        <LandingPage 
          onEnterDashboard={() => {
            setCurrentView("dashboard");
            setActiveSection("recipes");
          }}
          pantryCount={pantry.length}
          bookmarkCount={bookmarks.length}
          curatedCount={CURATED_RECIPES.length}
          apiKeyConfigured={apiKeyConfigured}
        />

      ) : (

        /* Render full dashboard interface with sidebar navigation */
        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8 items-start relative">
          
          {/* Dashboard Left Sidebar navigation panel */}
          <aside className={`
            w-full md:w-64 flex-shrink-0 flex flex-col gap-6 
            md:sticky md:top-24 z-30 transition-all duration-300
            ${mobileMenuOpen ? "block" : "hidden md:flex"}
          `}>
            
            {/* Quick Chef Badge */}
            <ChefStats 
              discoveredCount={recipes.length}
              pantryCount={pantry.length}
              bookmarkCount={bookmarks.length}
            />

            {/* Sidebar list items */}
            <div className="bg-white rounded-3xl border border-gray-150 p-4 space-y-1 shadow-xs">
              
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest pl-3 pb-2 block">Discovery Hub</span>

              <button
                onClick={() => {
                  setActiveSection("recipes");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  activeSection === "recipes"
                    ? "bg-amber-500 text-white shadow-xs"
                    : "text-gray-600 hover:bg-slate-50 hover:text-gray-901"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Search className="w-4 h-4" />
                  <span>Recipe Discovery</span>
                </div>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${activeSection === "recipes" ? "bg-white/20 text-white" : "bg-slate-50 text-gray-400 font-bold"}`}>
                  {recipes.length}
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveSection("categories");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  activeSection === "categories"
                    ? "bg-amber-500 text-white shadow-xs"
                    : "text-gray-600 hover:bg-slate-50 hover:text-gray-901"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Compass className="w-4 h-4" />
                  <span>Cuisines & Moods</span>
                </div>
                <span className="text-[10px] text-gray-400 font-bold">6 regions</span>
              </button>

              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest pl-3 pt-4 pb-2 block">Virtual Kitchen</span>

              <button
                onClick={() => {
                  setActiveSection("cabinet");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  activeSection === "cabinet"
                    ? "bg-amber-500 text-white shadow-xs"
                    : "text-gray-600 hover:bg-slate-50 hover:text-gray-901"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Salad className="w-4 h-4" />
                  <span>Cabinet Inventory</span>
                </div>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${activeSection === "cabinet" ? "bg-white/20 text-white" : "bg-slate-50 text-gray-405 font-bold"}`}>
                  {pantry.length} items
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveSection("cookbook");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  activeSection === "cookbook"
                    ? "bg-rose-500 text-white shadow-xs"
                    : "text-gray-600 hover:bg-slate-50 hover:text-gray-901"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Heart className={`w-4 h-4 ${activeSection === "cookbook" ? "fill-white text-white" : "text-rose-500"}`} />
                  <span>Recipe Journal</span>
                </div>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${activeSection === "cookbook" ? "bg-white/20 text-white animate-bounce" : "bg-rose-50 text-rose-500 font-bold"}`}>
                  {bookmarks.length}
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveSection("checklist");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  activeSection === "checklist"
                    ? "bg-amber-500 text-white shadow-xs"
                    : "text-gray-600 hover:bg-slate-50 hover:text-gray-901"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Grocery Basket</span>
                </div>
                {shoppingList.length > 0 && (
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${activeSection === "checklist" ? "bg-white text-amber-950" : "bg-amber-500 text-white animate-pulse"}`}>
                    {shoppingList.length}
                  </span>
                )}
              </button>

              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest pl-3 pt-4 pb-2 block">Settings</span>

              <button
                onClick={() => {
                  setActiveSection("preferences");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  activeSection === "preferences"
                    ? "bg-slate-800 text-white shadow-xs"
                    : "text-gray-600 hover:bg-slate-50 hover:text-gray-911"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Settings className="w-4 h-4" />
                  <span>User Preferences</span>
                </div>
              </button>

              {selectedRecipe && (
                <>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest pl-3 pt-4 pb-2 block">Now Cooking</span>
                  
                  <button
                    onClick={() => {
                      setActiveSection("details");
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-start gap-2 px-3 py-2 rounded-xl text-[11px] font-semibold text-left transition-all outline-none truncate ${
                      activeSection === "details"
                        ? "bg-amber-50 border border-amber-200 text-amber-950 font-bold"
                        : "bg-slate-50/50 hover:bg-slate-50 text-gray-600"
                    }`}
                  >
                    <Utensils className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-amber-500" />
                    <span className="truncate flex-1">{selectedRecipe.title}</span>
                  </button>
                </>
              )}

            </div>
          </aside>

          {/* Persistent main workspace view renderer wrapper */}
          <main className="flex-1 w-full space-y-6">
            
            {activeSection === "recipes" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                
                {/* Tasty Presets banner block */}
                <MoodVibeSelector onSelectVibe={handleSelectVibe} isLoading={isLoading} />

                {/* Primary Search console */}
                <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-xs space-y-4 hover:shadow-sm transition-all duration-300">
                  <div className="flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search specific recipes... (e.g. baked garlic chicken, chocolate cake, taco salad)"
                        value={filters.query}
                        onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                        onKeyDown={(e) => e.key === "Enter" && triggerSearchAction()}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50/60 hover:bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-xl text-xs transition-all font-sans font-medium"
                      />
                    </div>

                    <button 
                      onClick={triggerSearchAction}
                      disabled={isLoading}
                      style={{ contentVisibility: "auto" }}
                      className="px-6 py-3 bg-gray-901 hover:bg-gray-800 disabled:opacity-50 text-white rounded-xl text-xs font-display font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap flex items-center justify-center"
                    >
                      Search Recipe Stores
                    </button>
                  </div>

                  {/* Secondary dropdown select filters */}
                  <div className="flex flex-wrap items-center gap-5 pt-3 border-t border-gray-100 text-[11px] font-sans">
                    
                    {/* Diet presets selection */}
                    <div className="flex items-center gap-2">
                       <span className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Dietary:</span>
                       <select 
                         value={filters.diet}
                         onChange={(e) => setFilters({ ...filters, diet: e.target.value })}
                         className="bg-slate-50/60 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber-400 font-semibold cursor-pointer"
                       >
                         <option value="all">Any Diet</option>
                         <option value="Vegetarian">Vegetarian</option>
                         <option value="Vegan">Vegan</option>
                         <option value="Gluten-Free">Gluten-Free</option>
                         <option value="Keto">Keto</option>
                         <option value="Low-Carb">Low-Carb</option>
                         <option value="Dairy-Free">Dairy-Free</option>
                       </select>
                    </div>

                    {/* Max prep time selection */}
                    <div className="flex items-center gap-2">
                       <span className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Max Duration:</span>
                       <select 
                         value={filters.prepTime}
                         onChange={(e) => setFilters({ ...filters, prepTime: e.target.value })}
                         className="bg-slate-50/60 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber-400 font-semibold cursor-pointer"
                       >
                         <option value="all">Any Duration</option>
                         <option value="quick">Express (&lt;= 15 min)</option>
                         <option value="medium">Medium (&lt;= 30 min)</option>
                         <option value="standard">Standard (&lt;= 60 min)</option>
                       </select>
                    </div>

                    {/* Meal Classification */}
                    <div className="flex items-center gap-2">
                       <span className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Meal Course:</span>
                       <select 
                         value={filters.mealType}
                         onChange={(e) => setFilters({ ...filters, mealType: e.target.value })}
                         className="bg-slate-50/60 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber-400 font-semibold cursor-pointer"
                       >
                         <option value="all">Any Course</option>
                         <option value="breakfast">Breakfast</option>
                         <option value="lunch">Lunch</option>
                         <option value="dinner">Dinner</option>
                         <option value="snack">Snack</option>
                         <option value="dessert">Dessert</option>
                       </select>
                    </div>

                  </div>
                </div>

                {/* API Sandbox warnings if active */}
                {searchError && (
                  <div className="bg-amber-50 border border-amber-200/50 rounded-2xl p-4 flex gap-3 animate-in fade-in">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-amber-900">Sandbox System Status Warning</h4>
                      <p className="text-[11px] text-amber-700 leading-normal mt-0.5">
                        {searchError.includes("API_KEY") 
                          ? "Your server-side model processing sandbox is starting offline. Gemini is simulated until config setup. Curated dishes load perfectly."
                          : searchError}
                      </p>
                    </div>
                  </div>
                )}

                {/* Grid listing */}
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-xs font-bold text-gray-400 uppercase tracking-wider pl-1 pb-1">
                    <span>Discovered Culinary Matches ({recipes.length} results)</span>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Sort List:</span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-[11px] text-gray-650 font-mono normal-case font-bold focus:outline-none focus:ring-1 focus:ring-amber-400 cursor-pointer shadow-xs"
                      >
                        <option value="match">📊 Match Score (Best)</option>
                        <option value="newest">🔥 Newest / Modified</option>
                        <option value="alphabetical">🔤 Alphabetical (A-Z)</option>
                        <option value="prepTime">⏱️ Prep Time (Fastest)</option>
                      </select>
                    </div>
                  </div>

                  {isLoading ? (
                    <div className="grid sm:grid-cols-2 gap-6">
                      {[1, 2, 3, 4].map((idx) => (
                        <div key={idx} className="bg-white rounded-3xl border border-gray-150 p-6 space-y-4 animate-pulse h-[260px]">
                          <div className="h-20 bg-slate-100 rounded-2xl"></div>
                          <div className="space-y-2">
                            <div className="h-4 bg-slate-100 rounded w-2/3"></div>
                            <div className="h-3 bg-slate-100 rounded w-full"></div>
                            <div className="h-3 bg-slate-100 rounded w-5/6"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : recipes.length === 0 ? (
                    <div className="bg-white border border-gray-150 rounded-3xl p-12 text-center flex flex-col items-center justify-center space-y-4 py-16">
                      <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 border border-amber-200/30">
                        <ChefHat className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-display font-black text-gray-901 text-base">No Matching Dishes Found</h4>
                        <p className="text-xs text-gray-400 max-w-sm leading-relaxed">
                          We couldn't locate recipe suggestions matching your selected presets. Try adding more stock items in Cabinet, or easing filters!
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setPantry(["Garlic", "Pasta", "Tomato", "Fresh Basil"]);
                          setFilters({
                            query: "",
                            ingredients: ["Garlic", "Pasta", "Tomato", "Fresh Basil"],
                            diet: "all",
                            mealType: "all",
                            prepTime: "all",
                          });
                          handleSearchRecipes(["Garlic", "Pasta", "Tomato", "Fresh Basil"], {
                            query: "",
                            ingredients: ["Garlic", "Pasta", "Tomato", "Fresh Basil"],
                            diet: "all",
                            mealType: "all",
                            prepTime: "all",
                          });
                        }}
                        className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 font-display font-semibold text-white rounded-xl text-xs shadow-xs transition-colors cursor-pointer"
                      >
                        Load Staple Flourishes
                      </button>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-6">
                      {sortedRecipes.map((r) => (
                        <RecipeCard 
                          key={r.id}
                          recipe={r}
                          onSelect={handleSelectRecipeCard}
                          pantryCount={pantry.length}
                        />
                      ))}
                    </div>
                  )}

                </div>

              </div>
            )}

            {activeSection === "categories" && (
              <GourmetCategories 
                onSelectCategory={handleSelectCuisinePreset}
                recipesCount={CURATED_RECIPES.length}
              />
            )}

            {activeSection === "cabinet" && (
              <IngredientInventory 
                pantry={pantry}
                onAddIngredient={handleAddIngredient}
                onRemoveIngredient={handleRemoveIngredient}
                onClearPantry={handleClearPantry}
                onTriggerSearch={triggerSearchAction}
                isSearching={isLoading}
              />
            )}

            {activeSection === "cookbook" && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="bg-white p-6 rounded-3xl border border-gray-150 shadow-xs">
                  <h2 className="font-display font-black text-xl text-gray-901">Bookmarked Recipes Journal</h2>
                  <p className="text-xs text-gray-400 font-sans mt-0.5">Your pinned creations, bespoke modified dishes, and saved custom culinary ledger items</p>
                </div>

                {bookmarks.length === 0 ? (
                  <div className="bg-white border border-gray-150 rounded-3xl p-12 text-center flex flex-col items-center justify-center space-y-4 py-16">
                    <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center text-rose-500">
                      <Heart className="w-7 h-7 fill-rose-500" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-display font-bold text-gray-901 text-sm">Your Journal is Clear</h4>
                      <p className="text-xs text-gray-400 max-w-xs leading-normal">
                        Pin recipes using the heart icon inside recipe cards or dedicated details. Pinned plates will compile instantly inside this tab!
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-6">
                    {bookmarks.map((r) => (
                      <RecipeCard 
                        key={r.id}
                        recipe={r}
                        onSelect={handleSelectRecipeCard}
                        pantryCount={pantry.length}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeSection === "checklist" && (
              <div className="grid lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2">
                  <ShoppingList 
                    items={shoppingList}
                    onAddItem={handleAddShoppingItem}
                    onRemoveItem={handleRemoveShoppingItem}
                    onClearList={handleClearShoppingList}
                  />
                </div>
                
                <div className="bg-white rounded-3xl border border-gray-150 p-5 shadow-xs space-y-3.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans border-b border-gray-100 pb-2 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-amber-500" />
                    Grocery Checklist Info
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed font-sans">
                    Easily add raw missing items to your shopping dashboard directly or copy clean lists out to email prompts or task cards using the clipboard buttons.
                  </p>
                  <p className="text-[11px] text-gray-400 bg-slate-50 p-3 rounded-2xl border border-gray-150 italic leading-relaxed">
                    📝 Pro-Tip: You can check items in the ingredients list on any detail card to instantly subtract what is in stock!
                  </p>
                </div>
              </div>
            )}

            {activeSection === "preferences" && (
              <PreferencesManager 
                initialPrefs={preferences}
                onSavePreferences={handleSavePreferences}
              />
            )}

            {activeSection === "details" && selectedRecipe && (
              <RecipeDetailsWorkspace 
                recipe={selectedRecipe}
                onGoBack={() => {
                  // Seamlessly step back to previous context screen
                  setActiveSection(prevSection === "details" ? "recipes" : prevSection);
                }}
                onAddToShoppingList={handleAddBulkShoppingItems}
                apiKeyConfigured={apiKeyConfigured}
                onRecipeModified={handleRecipeModified}
                isBookmarked={bookmarks.some(b => b.id === selectedRecipe.id || b.title === selectedRecipe.title)}
                onToggleBookmark={() => handleToggleBookmark(selectedRecipe)}
                recipeNote={recipeNotes[selectedRecipe.id] || ""}
                onSaveNote={handleSaveRecipeNote}
              />
            )}

          </main>

        </div>

      )}

      {/* Elegant global footer design */}
      <footer className="border-t border-gray-200 bg-white py-8 mt-auto text-center text-xs text-gray-400 font-sans font-medium">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>PantryChef Recipe AI • The Intelligent Culinary Ingredient-First Discovery Agent</p>
          <div className="flex justify-center gap-4 text-[10px] text-gray-300 font-semibold uppercase tracking-wider">
            <span>Server Active</span>
            <span>•</span>
            <span>Compliant Sandbox</span>
            <span>•</span>
            <span>No Waste Policy</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
