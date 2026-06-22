import React, { useState } from "react";
import { ShoppingBag, Check, Trash2, Copy, Plus, X, Sparkles } from "lucide-react";

interface ShoppingListProps {
  items: string[];
  onRemoveItem: (index: number) => void;
  onAddItem: (item: string) => void;
  onClearList: () => void;
}

export default function ShoppingList({
  items,
  onRemoveItem,
  onAddItem,
  onClearList,
}: ShoppingListProps) {
  const [newInput, setNewInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [completedItems, setCompletedItems] = useState<number[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newInput.trim() !== "") {
      onAddItem(newInput.trim());
      setNewInput("");
    }
  };

  const handleToggleComplete = (index: number) => {
    if (completedItems.includes(index)) {
      setCompletedItems(completedItems.filter((i) => i !== index));
    } else {
      setCompletedItems([...completedItems, index]);
    }
  };

  const handleCopyClipboard = () => {
    if (items.length === 0) return;
    const bulletList = items
      .map((item, idx) => {
        const isDone = completedItems.includes(idx);
        return `${isDone ? "[x]" : " [ ]"} ${item}`;
      })
      .join("\n");
      
    const compiled = `🛒 MY PANTRYCHEF SHOPPING LIST:\n\n${bulletList}\n\nGenerated with PantryChef Recipe Finder!`;
    
    navigator.clipboard.writeText(compiled)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      })
      .catch((err) => {
        console.error("Failed to copy clipboard:", err);
      });
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-150 shadow-xs overflow-hidden flex flex-col h-full hover:shadow-md transition-all duration-300">
      <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-amber-50/10">
        <div>
          <h2 className="font-display font-bold text-base text-gray-901 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-500" />
            2. Shopping Checklist
          </h2>
          <p className="text-[11px] text-gray-500 font-sans mt-0.5">Keep track of missing ingredients needed</p>
        </div>

        {items.length > 0 && (
          <button
            onClick={onClearList}
            className="text-[10px] text-gray-400 hover:text-red-500 font-sans hover:underline flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Wipe List
          </button>
        )}
      </div>

      {/* Main Ingredient Shelf list */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        
        <div className="flex-1 overflow-y-auto max-h-[250px] md:max-h-none space-y-2 pr-1">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center space-y-2">
              <div className="w-12 h-12 bg-amber-50/70 rounded-full flex items-center justify-center text-amber-400">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-sans font-semibold">Shopping basket is empty</p>
                <p className="text-[10px] text-gray-400 max-w-[200px] mt-0.5 leading-normal">
                  Add checklist items manually, or select missing elements in any recipe card.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              {items.map((item, index) => {
                const isCompleted = completedItems.includes(index);
                return (
                  <div
                    key={index}
                    id={`shopping-item-${index}`}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all ${
                      isCompleted 
                        ? "bg-gray-50/50 border-gray-100 text-gray-400" 
                        : "bg-white border-gray-150 text-gray-800 shadow-xs"
                    }`}
                  >
                    <div 
                      onClick={() => handleToggleComplete(index)}
                      className="flex-1 flex items-center gap-3 cursor-pointer select-none"
                    >
                      <div className={`w-4 h-4 rounded-md flex items-center justify-center border transition-all ${
                        isCompleted ? "bg-emerald-500 border-emerald-500 text-white" : "border-gray-250 bg-white"
                      }`}>
                        {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className={`font-sans ${isCompleted ? "line-through text-gray-400 font-normal" : "font-semibold text-gray-700"}`}>
                        {item}
                      </span>
                    </div>

                    <button
                      onClick={() => onRemoveItem(index)}
                      className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all ml-2 cursor-pointer"
                      title="Delete item"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Action controls / Addition panel */}
        <div className="space-y-3 pt-3 border-t border-gray-100 bg-white">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              placeholder="Add other groceries..."
              value={newInput}
              onChange={(e) => setNewInput(e.target.value)}
              className="flex-1 px-3 py-2 text-xs bg-gray-50/60 hover:bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all font-sans"
            />
            <button
              type="submit"
              className="px-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white rounded-xl flex items-center justify-center font-bold text-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          {items.length > 0 && (
            <div className="relative">
              <button
                onClick={handleCopyClipboard}
                className="w-full flex items-center justify-center gap-2 bg-amber-50/60 hover:bg-amber-100/70 text-amber-900 font-display font-bold py-2 px-4 rounded-xl text-xs border border-amber-200/50 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 animate-bounce" />
                    Copied Checklist!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Checklist
                  </>
                )}
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
