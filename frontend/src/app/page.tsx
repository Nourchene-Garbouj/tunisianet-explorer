"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Loader2, PackageX } from "lucide-react";

import SearchBar from "@/components/SearchBar";
import CategorySidebar from "@/components/CategorySidebar";
import ProductCard from "@/components/ProductCard";
import { searchProducts, getCategories, type Category, type Product } from "@/lib/api";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const runSearch = useCallback(
    async (q: string, cat: string) => {
      if (!q.trim() && !cat.trim()) return;
      setLoading(true);
      setSearched(true);
      setErrorMsg("");
      try {
        const result = await searchProducts(q, cat);
        setProducts(result.products || []);
      } catch (err) {
        setProducts([]);
        setErrorMsg(
          err instanceof Error ? err.message : "Une erreur est survenue."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleSelectCategory = (slug: string) => {
    setCategory(slug);
    runSearch(query, slug);
  };

  const handleSearchClick = () => {
    runSearch(query, category);
  };

  return (
    <div className="min-h-screen">
      <SearchBar
        query={query}
        onQueryChange={setQuery}
        onSearch={handleSearchClick}
        loading={loading}
      />

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:flex-row">
        <CategorySidebar
          categories={categories}
          activeCategory={category}
          onSelect={handleSelectCategory}
        />

        <main className="flex-1">
          {!searched && !loading && (
            <div className="flex flex-col items-center justify-center rounded-2xl
                            border border-dashed border-brand-blue-200 bg-white/60 py-24
                            text-center text-gray-400">
              <Search size={44} className="mb-4 text-brand-purple-300" />
              <p className="text-lg">
                Lancez une recherche ou choisissez une catégorie pour commencer
              </p>
            </div>
          )}

          {loading && (
            <div className="flex justify-center py-24">
              <Loader2 size={40} className="animate-spin text-brand-purple-400" />
            </div>
          )}

          {!loading && errorMsg && (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center
                            text-red-500">
              {errorMsg}
            </div>
          )}

          {!loading && !errorMsg && searched && products.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-2xl
                            border border-dashed border-brand-blue-200 bg-white/60 py-24
                            text-center text-gray-400">
              <PackageX size={44} className="mb-4 text-brand-green-300" />
              <p>Aucun produit trouvé pour cette recherche.</p>
            </div>
          )}

          {!loading && products.length > 0 && (
            <>
              <p className="mb-4 text-sm text-gray-500">
                <span className="font-semibold text-brand-purple-500">
                  {products.length}
                </span>{" "}
                produit(s) trouvé(s)
              </p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {products.map((p, i) => (
                  <ProductCard key={`${p.id}-${i}`} product={p} />
                ))}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
