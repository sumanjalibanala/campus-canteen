'use client';

import React, { useState } from 'react';
import { MenuItem, DailyFoodRotation, FoodType } from '@/types/canteen';
import { CanteenStore } from '@/lib/storage';
import { formatINR } from '@/lib/utils';
import { Plus, Edit2, Trash2 } from 'lucide-react';

interface MenuManagerProps {
  menuItems: MenuItem[];
  dailyRotations: DailyFoodRotation[];
  currentDay: string;
  onMenuUpdated: () => void;
}

export const MenuManager: React.FC<MenuManagerProps> = ({
  menuItems,
  dailyRotations,
  currentDay,
  onMenuUpdated,
}) => {
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'items' | 'rotation'>('items');

  // New Item Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<MenuItem['category']>('Meals');
  const [foodType, setFoodType] = useState<FoodType>('veg');
  const [price, setPrice] = useState('70');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop&q=80');
  const [stock, setStock] = useState('40');
  const [lowStockThreshold, setLowStockThreshold] = useState('10');
  const [preparationType, setPreparationType] = useState<'BULK_80' | 'FRESH_20'>('BULK_80');

  const handleSaveItem = () => {
    if (!name.trim()) return;

    if (editingItem) {
      CanteenStore.updateMenuItem({
        ...editingItem,
        name,
        category,
        foodType,
        price: parseFloat(price) || 0,
        description,
        imageUrl,
        stock: parseInt(stock, 10) || 0,
        lowStockThreshold: parseInt(lowStockThreshold, 10) || 10,
        preparationType,
        isAvailable: (parseInt(stock, 10) || 0) > 0,
      });
      setEditingItem(null);
    } else {
      CanteenStore.addMenuItem({
        name,
        category,
        foodType,
        price: parseFloat(price) || 0,
        description,
        imageUrl,
        stock: parseInt(stock, 10) || 0,
        lowStockThreshold: parseInt(lowStockThreshold, 10) || 10,
        preparationType,
        preparationMinutes: preparationType === 'BULK_80' ? 4 : 8,
        isAvailable: (parseInt(stock, 10) || 0) > 0,
      });
      setIsAddingNew(false);
    }

    // Reset fields
    setName('');
    setDescription('');
    onMenuUpdated();
  };

  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category);
    setFoodType(item.foodType);
    setPrice(item.price.toString());
    setDescription(item.description);
    setImageUrl(item.imageUrl);
    setStock(item.stock.toString());
    setLowStockThreshold(item.lowStockThreshold.toString());
    setPreparationType(item.preparationType);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to remove this dish from the menu?')) {
      CanteenStore.deleteMenuItem(id);
      onMenuUpdated();
    }
  };

  const handleSetCurrentDay = (day: string) => {
    CanteenStore.setCurrentDay(day);
    onMenuUpdated();
  };

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab('items')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition ${
              activeSubTab === 'items'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            Dishes & Pricing ({menuItems.length})
          </button>
          <button
            onClick={() => setActiveSubTab('rotation')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition ${
              activeSubTab === 'rotation'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            Weekly Food Rotation Calendar
          </button>
        </div>

        {activeSubTab === 'items' && (
          <button
            onClick={() => {
              setEditingItem(null);
              setName('');
              setDescription('');
              setIsAddingNew(true);
            }}
            className="flex items-center gap-1.5 bg-orange-600 hover:bg-orange-700 active:scale-95 text-white font-extrabold text-xs px-4 py-2 rounded-xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Dish</span>
          </button>
        )}
      </div>

      {/* ITEMS SUB TAB */}
      {activeSubTab === 'items' && (
        <div className="glass-card rounded-3xl p-6 bg-white border border-slate-200/80 shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Dish / Item</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Price (₹)</th>
                  <th className="pb-3">Stock Level</th>
                  <th className="pb-3">Prep Model</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {menuItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                            {item.name}
                          </h4>
                          <p className="text-[11px] text-slate-400 line-clamp-1">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 pr-3 font-semibold text-slate-700">
                      {item.category}
                    </td>

                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-1.5">
                        {item.foodType === 'veg' && <span className="veg-badge scale-75"></span>}
                        {item.foodType === 'egg' && <span className="egg-badge scale-75"></span>}
                        {item.foodType === 'non-veg' && <span className="non-veg-badge scale-75"></span>}
                        <span className="font-bold capitalize">{item.foodType}</span>
                      </div>
                    </td>

                    <td className="py-3.5 pr-3 font-black text-slate-900 text-sm">
                      {formatINR(item.price)}
                    </td>

                    <td className="py-3.5 pr-3">
                      <span
                        className={`font-bold px-2 py-0.5 rounded-md text-[10px] ${
                          item.stock === 0
                            ? 'bg-rose-100 text-rose-800'
                            : item.stock <= item.lowStockThreshold
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.stock} left (min {item.lowStockThreshold})
                      </span>
                    </td>

                    <td className="py-3.5 pr-3 font-medium text-slate-600">
                      {item.preparationType === 'BULK_80' ? '80% Bulk' : '20% Fresh'}
                    </td>

                    <td className="py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-orange-50 hover:text-orange-600 text-slate-600 flex items-center justify-center transition"
                          title="Edit Dish"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 flex items-center justify-center transition"
                          title="Delete Dish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ROTATION CALENDAR SUB TAB */}
      {activeSubTab === 'rotation' && (
        <div className="space-y-4">
          <div className="glass-card rounded-3xl p-6 bg-white border border-slate-200/80 shadow-md space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Weekly Campus Dietary Food Rotation
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Standard rotation: 1 day Pure Veg, 2 days Egg/Veg, 4 days Non-Veg.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {dailyRotations.map((rot) => {
                const isToday = currentDay.toLowerCase() === rot.day.toLowerCase();

                return (
                  <div
                    key={rot.day}
                    className={`p-4 rounded-2xl border transition ${
                      isToday
                        ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-500/20 shadow-sm'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-extrabold text-slate-900 text-sm">
                        {rot.day}
                      </span>
                      {isToday ? (
                        <span className="text-[10px] font-black uppercase bg-orange-600 text-white px-2 py-0.5 rounded-full">
                          Today&apos;s Active
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSetCurrentDay(rot.day)}
                          className="text-[10px] font-bold text-slate-500 hover:text-orange-600 underline"
                        >
                          Set as Today
                        </button>
                      )}
                    </div>

                    <div className="text-xs font-bold text-slate-800 mb-1">
                      {rot.themeName}
                    </div>

                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {rot.specialNote}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Dish Modal */}
      {(isAddingNew || editingItem) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">
                {editingItem ? 'Edit Dish Details' : 'Add New Campus Dish'}
              </h3>
              <button
                onClick={() => {
                  setEditingItem(null);
                  setIsAddingNew(false);
                }}
                className="w-8 h-8 rounded-full bg-white border text-slate-400 hover:text-slate-700 flex items-center justify-center text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-3.5 overflow-y-auto flex-1 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Dish Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hyderabadi Chicken Biryani"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MenuItem['category'])}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                  >
                    <option value="Meals">Meals / Thali</option>
                    <option value="Rice">Rice Bowls</option>
                    <option value="Curries">Curries</option>
                    <option value="Egg">Egg Special</option>
                    <option value="Snacks">Snacks & Dosa</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Dietary Type</label>
                  <select
                    value={foodType}
                    onChange={(e) => setFoodType(e.target.value as FoodType)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                  >
                    <option value="veg">🌱 Pure Veg</option>
                    <option value="egg">🥚 Egg Dish</option>
                    <option value="non-veg">🍗 Non-Veg</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Price (₹ INR)</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Portion Stock</label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Low-Stock Alert</label>
                  <input
                    type="number"
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Kitchen Preparation Model</label>
                <select
                  value={preparationType}
                  onChange={(e) => setPreparationType(e.target.value as 'BULK_80' | 'FRESH_20')}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                >
                  <option value="BULK_80">80% Bulk Prepared (Cooked ahead in cauldrons/trays)</option>
                  <option value="FRESH_20">20% Freshly Made on Order (Tawa / Fried)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ingredients and serving details..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Image URL</label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                />
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
              <button
                onClick={() => {
                  setEditingItem(null);
                  setIsAddingNew(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-white border"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveItem}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 shadow-md"
              >
                Save Dish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
