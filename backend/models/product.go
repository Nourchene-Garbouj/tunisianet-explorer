package models

// Product représente un produit listé dans les résultats de recherche
type Product struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Price     string `json:"price"`
	OldPrice  string `json:"old_price,omitempty"`
	Image     string `json:"image"`
	URL       string `json:"url"`
	Category  string `json:"category,omitempty"`
	Brand     string `json:"brand,omitempty"`
	Available bool   `json:"available"`
	Discount  string `json:"discount,omitempty"`
}

// ProductDetail représente les détails complets d'un produit (page 2)
type ProductDetail struct {
	Product
	Reference   string            `json:"reference,omitempty"`
	Description string            `json:"description,omitempty"`
	Images      []string          `json:"images,omitempty"`
	Specs       map[string]string `json:"specs,omitempty"`
}

// SubCategory représente une sous-catégorie
type SubCategory struct {
	Name string `json:"name"`
	Slug string `json:"slug"`
}

// Category représente une catégorie principale avec ses sous-catégories
type Category struct {
	Name          string        `json:"name"`
	Slug          string        `json:"slug"`
	SubCategories []SubCategory `json:"sub_categories"`
}

// SearchResult représente le résultat d'une recherche de produits
type SearchResult struct {
	Products []Product `json:"products"`
	Total    int       `json:"total"`
	Page     int       `json:"page"`
	Query    string    `json:"query"`
	Category string    `json:"category,omitempty"`
}
