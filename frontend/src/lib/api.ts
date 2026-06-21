const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export interface Product {
  id: string;
  name: string;
  price: string;
  old_price?: string;
  image: string;
  url: string;
  category?: string;
  brand?: string;
  available: boolean;
  discount?: string;
}

export interface ProductDetail extends Product {
  reference?: string;
  description?: string;
  images?: string[];
  specs?: Record<string, string>;
}

export interface SubCategory {
  name: string;
  slug: string;
}

export interface Category {
  name: string;
  slug: string;
  sub_categories: SubCategory[];
}

export interface SearchResult {
  products: Product[];
  total: number;
  page: number;
  query: string;
  category?: string;
}

export async function searchProducts(
  query: string,
  category?: string,
  page = 1
): Promise<SearchResult> {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("cat", category);
  params.set("page", String(page));

  const res = await fetch(`${API_BASE}/search?${params.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Erreur lors de la recherche");
  }
  return res.json();
}

export async function getProductDetail(url: string): Promise<ProductDetail> {
  const res = await fetch(
    `${API_BASE}/product?url=${encodeURIComponent(url)}`,
    { cache: "no-store" }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Produit introuvable");
  }
  return res.json();
}

export async function getCategories(): Promise<Category[]> {
  const res = await fetch(`${API_BASE}/categories`, { cache: "no-store" });
  if (!res.ok) throw new Error("Erreur lors du chargement des catégories");
  return res.json();
}
