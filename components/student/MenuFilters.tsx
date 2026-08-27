'use client';

import React from 'react';
import { Search, Sparkles, Filter } from 'lucide-react';

interface MenuFiltersProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  vegOnly: boolean;
  onToggleVegOnly: (veg: boolean) => void;
  currentDay: string;
}

export const MenuFilters: React.FC<MenuFiltersProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  vegOnly,
  onToggleVegOnly,
  currentDay,
}) => {
  return (
    <div className="space-y-3 mb-6">
      {/* Search and Veg-Only Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Hyderabadi Biryani, Meals, Thali, Dosa, Juices..."
            className="w-full bg-white/90 border border-slate-200/80 rounded-2xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 shadow-sm transition"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full w-5 h-5 flex items-center justify-center"
            >
              ✕
            </button>
          )}
        </div>

        {/* Veg Only Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onToggleVegOnly(!vegOnly)}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold border transition ${
              vegOnly
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-sm'
                : 'bg-white/90 border-slate-200/80 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className="veg-badge"></span>
            <span>Veg Only</span>
          </button>
        </div>
      </div>

      {/* Categories Horizontal Scroll */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              onClick={() => onSelectCategory(category)}
              className={`shrink-0 px-4 py-2 rounded-2xl text-xs font-semibold transition-all ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-md shadow-slate-900/10'
                  : 'bg-white/90 border border-slate-200/80 text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
};
