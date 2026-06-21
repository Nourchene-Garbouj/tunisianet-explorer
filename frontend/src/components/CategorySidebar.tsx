"use client";

import { useState } from "react";
import { ChevronDown, LayoutGrid } from "lucide-react";
import type { Category } from "@/lib/api";

interface Props {
  categories: Category[];
  activeCategory: string;
  onSelect: (slug: string) => void;
}

export default function CategorySidebar({
  categories,
  activeCategory,
  onSelect,
}: Props) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  return (
    <aside className="w-full shrink-0 md:w-64">
      <div className="overflow-hidden rounded-2xl border border-brand-blue-100 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-brand-blue-50 bg-gradient-to-r
                        from-brand-blue-50 to-brand-purple-50 p-4">
          <LayoutGrid size={16} className="text-brand-purple-500" />
          <h2 className="text-sm font-semibold text-gray-700">Catégories</h2>
        </div>

        {activeCategory && (
          <button
            onClick={() => onSelect("")}
            className="w-full border-b border-brand-blue-50 px-4 py-2 text-left text-xs
                       font-medium text-brand-purple-500 hover:bg-brand-purple-50"
          >
            ✕ Effacer le filtre
          </button>
        )}

        {categories.map((cat) => {
          const isOpen = openSlug === cat.slug;
          const isActive = activeCategory === cat.slug;
          return (
            <div key={cat.slug} className="border-b border-brand-blue-50 last:border-b-0">
              <button
                onClick={() => {
                  setOpenSlug(isOpen ? null : cat.slug);
                  onSelect(cat.slug);
                }}
                className={`flex w-full items-center justify-between px-4 py-3 text-sm
                           transition-colors hover:bg-brand-blue-50
                           ${isActive ? "bg-brand-blue-50 font-semibold text-brand-blue-600" : "text-gray-700"}`}
              >
                {cat.name}
                <ChevronDown
                  size={14}
                  className={`transition-transform ${isOpen ? "rotate-180 text-brand-purple-500" : "text-gray-400"}`}
                />
              </button>

              {isOpen && (
                <div className="bg-brand-green-50/40">
                  {cat.sub_categories.map((sub) => {
                    const subActive = activeCategory === sub.slug;
                    return (
                      <button
                        key={sub.slug}
                        onClick={() => onSelect(sub.slug)}
                        className={`block w-full px-6 py-2 text-left text-xs transition-colors
                                   hover:text-brand-green-600
                                   ${subActive ? "font-semibold text-brand-green-600" : "text-gray-500"}`}
                      >
                        {sub.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
