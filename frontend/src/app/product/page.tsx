"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink,
  Tag,
} from "lucide-react";

import { getProductDetail, type ProductDetail } from "@/lib/api";

function ProductDetailContent() {
  const params = useSearchParams();
  const router = useRouter();
  const url = params.get("url") || "";

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [mainImage, setMainImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!url) {
      setLoading(false);
      setErrorMsg("Aucun produit spécifié.");
      return;
    }
    getProductDetail(url)
      .then((p) => {
        setProduct(p);
        setMainImage(p.images?.[0] || p.image || "");
      })
      .catch((err) =>
        setErrorMsg(err instanceof Error ? err.message : "Produit introuvable.")
      )
      .finally(() => setLoading(false));
  }, [url]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 size={40} className="animate-spin text-brand-purple-400" />
      </div>
    );
  }

  if (errorMsg || !product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4
                      text-gray-400">
        <p>{errorMsg || "Produit introuvable."}</p>
        <button
          onClick={() => router.push("/")}
          className="text-brand-blue-500 hover:underline"
        >
          ← Retour à l&apos;accueil
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-sm text-gray-500
                     transition hover:text-brand-purple-500"
        >
          <ArrowLeft size={16} /> Retour aux résultats
        </button>

        <div className="rounded-3xl border border-brand-blue-100 bg-white p-6 shadow-sm
                        md:p-10">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            {/* Galerie */}
            <div>
              <div className="flex h-80 items-center justify-center rounded-2xl
                              bg-gradient-to-br from-brand-blue-50 via-white
                              to-brand-purple-50 p-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mainImage || "/placeholder.svg"}
                  alt={product.name}
                  className="max-h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/placeholder.svg";
                  }}
                />
              </div>
              {product.images && product.images.length > 1 && (
                <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setMainImage(img)}
                      className={`shrink-0 rounded-lg border-2 p-1 transition
                        ${
                          mainImage === img
                            ? "border-brand-purple-400"
                            : "border-brand-blue-100 hover:border-brand-blue-300"
                        }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt=""
                        className="h-16 w-16 object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Infos */}
            <div className="flex flex-col gap-4">
              {product.category && (
                <span className="text-xs font-medium uppercase tracking-wide
                                 text-brand-purple-400">
                  {product.category}
                </span>
              )}
              <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>

              {product.reference && (
                <p className="text-xs text-gray-400">Réf: {product.reference}</p>
              )}

              <div>
                {product.available ? (
                  <span className="flex items-center gap-1 text-sm font-medium
                                   text-brand-green-600">
                    <CheckCircle2 size={16} /> En stock
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-sm font-medium
                                   text-red-500">
                    <XCircle size={16} /> Rupture de stock
                  </span>
                )}
              </div>

              <div className="border-t border-brand-blue-100 pt-4">
                {product.old_price && (
                  <p className="text-sm text-gray-400 line-through">
                    {product.old_price}
                  </p>
                )}
                <p className="text-3xl font-bold text-brand-blue-600">
                  {product.price || "Prix non disponible"}
                </p>
                {product.discount && (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full
                                   bg-brand-purple-50 px-3 py-1 text-xs font-semibold
                                   text-brand-purple-600">
                    <Tag size={12} /> {product.discount}
                  </span>
                )}
              </div>

              <a
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto flex items-center justify-center gap-2 rounded-xl
                           bg-gradient-to-r from-brand-blue-500 via-brand-purple-500
                           to-brand-green-500 py-3 font-medium text-white transition
                           hover:opacity-90"
              >
                Voir sur Tunisianet.com.tn <ExternalLink size={16} />
              </a>
            </div>
          </div>

          {product.description && (
            <div className="mt-8 border-t border-brand-blue-100 pt-6">
              <h2 className="mb-3 font-semibold text-gray-800">Description</h2>
              <p className="text-sm leading-relaxed text-gray-600">
                {product.description}
              </p>
            </div>
          )}

          {product.specs && Object.keys(product.specs).length > 0 && (
            <div className="mt-6 border-t border-brand-blue-100 pt-6">
              <h2 className="mb-4 font-semibold text-gray-800">
                Caractéristiques techniques
              </h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div
                    key={key}
                    className="flex gap-2 border-b border-brand-blue-50 py-2 text-sm"
                  >
                    <span className="w-40 shrink-0 text-gray-500">{key}</span>
                    <span className="font-medium text-gray-800">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 size={40} className="animate-spin text-brand-purple-400" />
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
