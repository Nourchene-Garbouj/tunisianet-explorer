"use client";

import { Search, Loader2 } from "lucide-react";

interface Props {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  loading: boolean;
}

export default function SearchBar({ query, onQueryChange, onSearch, loading }: Props) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") onSearch();
  };

  return (
    <header className="sticky top-0 z-20 border-b border-brand-blue-100 bg-white/90
                       backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4">
        <h1 className="whitespace-nowrap text-xl font-bold">
          <span className="bg-gradient-to-r from-brand-blue-500 via-brand-purple-500
                           to-brand-green-500 bg-clip-text text-transparent">
            Tunisianet Explorer
          </span>
        </h1>

        <div className="flex flex-1 gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Rechercher un produit (ex: laptop, smartphone, four...)"
            className="flex-1 rounded-xl border border-brand-blue-100 bg-brand-blue-50/40
                       px-4 py-2.5 text-sm outline-none transition focus:border-brand-purple-400
                       focus:bg-white focus:ring-2 focus:ring-brand-purple-200"
          />
          <button
            onClick={onSearch}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue-500
                       to-brand-purple-500 px-5 py-2.5 text-sm font-medium text-white
                       transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Search size={16} />
            )}
            Rechercher
          </button>
        </div>
      </div>
    </header>
  );
}
