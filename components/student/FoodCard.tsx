'use client';

import React from 'react';
import { MenuItem } from '@/types/canteen';
import { formatINR } from '@/lib/utils';
import { Plus, Minus, Flame, Clock } from 'lucide-react';

interface FoodCardProps {
  item: MenuItem;
  cartQuantity: number;
  onAddToCart: (item: MenuItem) => void;
  onRemoveFromCart: (item: MenuItem) => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  item,
  cartQuantity,
  onAddToCart,
  onRemoveFromCart,
}) => {
  const isSoldOut = item.stock <= 0 || !item.isAvailable;
  const isLowStock = !isSoldOut && item.stock <= item.lowStockThreshold;

  return (
    <div
      className={`glass-card rounded-3xl p-3.5 sm:p-4 flex flex-col justify-between relative overflow-hidden transition-all duration-200 ${
        isSoldOut ? 'opacity-70 grayscale-[30%] bg-slate-50/70' : 'bg-white'
      }`}
    >
      {/* Image Container */}
      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden mb-3.5 bg-slate-100 shadow-inner">
        <img
          src={item.imageUrl}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          loading="lazy"
        />

        {/* Dietary Badge */}
        <div className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur-md p-1.5 rounded-lg shadow-sm">
          {item.foodType === 'veg' && <span className="veg-badge" title="Vegetarian"></span>}
          {item.foodType === 'egg' && <span className="egg-badge" title="Egg Dish"></span>}
          {item.foodType === 'non-veg' && <span className="non-veg-badge" title="Non-Vegetarian"></span>}
        </div>

        {/* Stock / Availability Badges */}
        <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
          {isSoldOut && (
            <span className="bg-rose-600 text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full shadow-md">
              Sold Out
            </span>
          )}
          {isLowStock && (
            <span className="bg-amber-500 text-slate-950 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shadow-md animate-pulse">
              Only {item.stock} left
            </span>
          )}
        </div>

        {/* Prep mode indicator */}
        <div className="absolute bottom-2 left-2 bg-slate-900/75 backdrop-blur-md text-white text-[10px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1">
          <Clock className="w-3 h-3 text-amber-400" />
          <span>~{item.preparationMinutes} min</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
              {item.name}
            </h3>
          </div>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
            {item.description}
          </p>
        </div>

        {/* Price and Cart Action */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Price</span>
            <span className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
              {formatINR(item.price)}
            </span>
          </div>

          {/* Stepper or Add Button */}
          {isSoldOut ? (
            <button
              disabled
              className="bg-slate-100 text-slate-400 text-xs font-semibold px-4 py-2 rounded-xl cursor-not-allowed border border-slate-200"
            >
              Unavailable
            </button>
          ) : cartQuantity > 0 ? (
            <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl p-1 shadow-sm">
              <button
                onClick={() => onRemoveFromCart(item)}
                aria-label="Decrease quantity"
                className="w-7 h-7 rounded-lg bg-white text-orange-600 hover:bg-orange-600 hover:text-white flex items-center justify-center font-bold transition shadow-sm"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-extrabold text-orange-950 w-5 text-center">
                {cartQuantity}
              </span>
              <button
                onClick={() => onAddToCart(item)}
                aria-label="Increase quantity"
                disabled={cartQuantity >= item.stock}
                className="w-7 h-7 rounded-lg bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-bold transition shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => onAddToCart(item)}
              className="flex items-center gap-1 bg-orange-600 hover:bg-orange-700 active:scale-95 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm shadow-orange-600/20 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
