import { useState, useEffect } from "react";
import { Sliders, Check, RotateCcw, ShieldCheck, Zap, User } from "lucide-react";

interface Preferences {
  diet: string;
  maxDuration: string;
  portions: number;
  excludedAllergies: string[];
  tempUnit: "C" | "F";
  kitchenSkill: "Beginner" | "Intermediate" | "Master";
}

interface PreferencesManagerProps {
  initialPrefs: Preferences;
  onSavePreferences: (prefs: Preferences) => void;
}

export default function PreferencesManager({
  initialPrefs,
  onSavePreferences
}: PreferencesManagerProps) {
  const [prefs, setPrefs] = useState<Preferences>(initialPrefs);
  const [savedStatus, setSavedStatus] = useState(false);

  const allergyOptions = ["Nuts", "Soy", "Dairy", "Shellfish", "Gluten", "Egg", "Sesame"];

  const handleToggleAllergy = (allergy: string) => {
    const list = prefs.excludedAllergies.includes(allergy)
      ? prefs.excludedAllergies.filter((a) => a !== allergy)
      : [...prefs.excludedAllergies, allergy];
    
    setPrefs({ ...prefs, excludedAllergies: list });
  };

  const handleSave = () => {
    onSavePreferences(prefs);
    setSavedStatus(true);
    setTimeout(() => setSavedStatus(false), 2000);
  };

  const handleReset = () => {
    const fresh: Preferences = {
      diet: "all",
      maxDuration: "all",
      portions: 2,
      excludedAllergies: [],
      tempUnit: "F",
      kitchenSkill: "Intermediate"
    };
    setPrefs(fresh);
    onSavePreferences(fresh);
    setSavedStatus(true);
    setTimeout(() => setSavedStatus(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-150 shadow-xs overflow-hidden max-w-3xl mx-auto hover:shadow-md transition-all duration-350 animate-in fade-in">
      
      {/* Header bar */}
      <div className="p-6 border-b border-gray-100 bg-amber-50/10 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-gray-901">User Preferences Panel</h2>
            <p className="text-[11px] text-gray-400 font-sans mt-0.5">Customize default exclusions, scaling factors, and cooking criteria</p>
          </div>
        </div>

        <button
          onClick={handleReset}
          className="text-xs text-gray-400 hover:text-amber-600 flex items-center gap-1 cursor-pointer transition-colors font-sans"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Default
        </button>
      </div>

      {/* Main Body */}
      <div className="p-6 sm:p-8 space-y-6">
        
        {/* Diet & Kitchen Level Row */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans block">
              Global Dietary Preset
            </label>
            <select
              value={prefs.diet}
              onChange={(e) => setPrefs({ ...prefs, diet: e.target.value })}
              className="w-full bg-slate-50/80 border border-gray-200 hover:bg-slate-50 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-400 font-semibold text-gray-700 cursor-pointer text-xs"
            >
              <option value="all">No Preset Restriction (Any Diet)</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Gluten-Free">Gluten-Free</option>
              <option value="Keto">Keto</option>
              <option value="Low-Carb">Low-Carb</option>
              <option value="Dairy-Free">Dairy-Free</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans block">
              Skill Experience Badge
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["Beginner", "Intermediate", "Master"] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setPrefs({ ...prefs, kitchenSkill: lvl })}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold text-center cursor-pointer transition-all ${
                    prefs.kitchenSkill === lvl
                      ? "bg-amber-500 border-amber-500 text-white font-bold shadow-xs"
                      : "bg-slate-50/60 hover:bg-slate-50 border-gray-200 text-gray-600"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cooking Duration & Portions Row */}
        <div className="grid md:grid-cols-2 gap-6 pt-3 border-t border-gray-100">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans block">
              Cooking Speed Goal Limit
            </label>
            <select
              value={prefs.maxDuration}
              onChange={(e) => setPrefs({ ...prefs, maxDuration: e.target.value })}
              className="w-full bg-slate-50/80 border border-gray-200 hover:bg-slate-50 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-400 font-semibold text-gray-700 cursor-pointer text-xs"
            >
              <option value="all">Any cooking time duration is acceptable</option>
              <option value="quick">Express Quick speed (&lt;= 15 min)</option>
              <option value="medium">Dinner speed time (&lt;= 30 min)</option>
              <option value="standard">Standard preparation speed (&lt;= 60 min)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans block">
              Default Cooking Portions Scale
            </label>
            <div className="flex items-center gap-4 bg-slate-50/80 border border-gray-200 px-3.5 py-2 rounded-xl">
              <button
                type="button"
                onClick={() => setPrefs({ ...prefs, portions: Math.max(1, prefs.portions - 1) })}
                className="w-8 h-8 rounded-lg bg-white border border-gray-250 cursor-pointer text-gray-700 flex items-center justify-center font-bold text-sm hover:bg-gray-150 transition-colors"
              >
                -
              </button>
              <span className="flex-1 text-center font-display font-extrabold text-sm text-gray-800">
                {prefs.portions} {prefs.portions === 1 ? "Serving" : "Servings"}
              </span>
              <button
                type="button"
                onClick={() => setPrefs({ ...prefs, portions: Math.min(10, prefs.portions + 1) })}
                className="w-8 h-8 rounded-lg bg-white border border-gray-250 cursor-pointer text-gray-700 flex items-center justify-center font-bold text-sm hover:bg-gray-150 transition-colors"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Temperature Exclusions and Allergies Block */}
        <div className="pt-4 border-t border-gray-100 space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans block">
              Exclude Allergies Checklist
            </label>
            
            {/* C / F Toggle */}
            <div className="flex items-center gap-1.5 bg-gray-100 p-0.5 rounded-lg border border-gray-200 text-[10px] font-bold font-mono">
              <button 
                onClick={() => setPrefs({ ...prefs, tempUnit: "F" })}
                className={`px-1.5 py-0.5 rounded ${prefs.tempUnit === "F" ? "bg-white text-gray-900 shadow-xs" : "text-gray-400"}`}
              >
                °F
              </button>
              <button 
                onClick={() => setPrefs({ ...prefs, tempUnit: "C" })}
                className={`px-1.5 py-0.5 rounded ${prefs.tempUnit === "C" ? "bg-white text-gray-900 shadow-xs" : "text-gray-400"}`}
              >
                °C
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {allergyOptions.map((allergy) => {
              const included = prefs.excludedAllergies.includes(allergy);
              return (
                <button
                  key={allergy}
                  onClick={() => handleToggleAllergy(allergy)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                    included
                      ? "bg-rose-50 border-rose-300 text-rose-800 font-bold"
                      : "bg-slate-50/40 hover:bg-slate-100/50 border-gray-200 text-gray-500"
                  }`}
                >
                  {included ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-200"></span>
                  )}
                  {allergy}
                </button>
              );
            })}
          </div>
        </div>

        {/* Save button card */}
        <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-gray-400 font-sans">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Preferences auto-merge into local recipe queries.
          </div>

          <button
            onClick={handleSave}
            className={`px-6 py-3 font-display font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5 ${
              savedStatus 
                ? "bg-emerald-500 text-white shadow-emerald-500/10" 
                : "bg-gray-900 hover:bg-gray-800 text-white"
            }`}
          >
            {savedStatus ? (
              <>
                <Check className="w-4 h-4 animate-bounce" />
                Successfully Saved!
              </>
            ) : (
              "Save Configurations"
            )}
          </button>
        </div>

      </div>

    </div>
  );
}
