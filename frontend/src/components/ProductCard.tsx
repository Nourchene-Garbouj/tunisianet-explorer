"use client";

import { useRouter } from "next/navigation";
import { ShoppingBag, Tag, AlertCircle } from "lucide-react";
import type { Product } from "@/lib/api";

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();

  const goToDetail = () => {
    router.push(`/product?url=${encodeURIComponent(product.url)}`);
  };

  return (
    <div
      onClick={goToDetail}
      className="group cursor-pointer overflow-hidden rounded-2xl border border-brand-blue-100
                 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg
                 hover:shadow-brand-purple-100"
    >
      <div className="relative flex h-44 items-center justify-center bg-gradient-to-br
                      from-brand-blue-50 via-white to-brand-purple-50 p-4">
        {product.discount && (
          <span className="absolute left-2 top-2 z-10 flex items-center gap-1 rounded-full
                           bg-brand-purple-500 px-2 py-1 text-xs font-semibold text-white">
            <Tag size={10} /> {product.discount}
          </span>
        )}
        {!product.available && (
          <span className="absolute right-2 top-2 z-10 flex items-center gap-1 rounded-full
                           bg-gray-400 px-2 py-1 text-xs font-medium text-white">
            <AlertCircle size={10} /> Rupture
          </span>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image || "/placeholder.svg"}
          alt={product.name}
          className="max-h-36 object-contain transition-transform duration-300
                     group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/placeholder.svg";
          }}
        />
      </div>

      <div className="p-4">
        <h3
          className="mb-3 line-clamp-2 min-h-[2.5rem] text-sm font-medium text-gray-800
                     transition-colors group-hover:text-brand-blue-600"
        >
          {product.name}
        </h3>

        <div className="flex items-end justify-between">
          <div>
            {product.old_price && (
              <p className="text-xs text-gray-400 line-through">{product.old_price}</p>
            )}
            <p className="text-lg font-bold text-brand-green-600">{product.price || "—"}</p>
          </div>
          <button
            onClick={(e) => e.stopPropagation()}
            className="rounded-xl bg-brand-blue-50 p-2 text-brand-blue-600 transition-colors
                       hover:bg-brand-blue-500 hover:text-white"
            aria-label="Voir le produit"
          >
            <ShoppingBag size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
