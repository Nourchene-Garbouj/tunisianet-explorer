package scraper

import (
	"fmt"
	"strings"
	"sync"
	"time"

	"tunisianet-scraper/models"

	"github.com/gocolly/colly/v2"
)

const baseURL = "https://www.tunisianet.com.tn"

// ---------- Cache mémoire simple avec expiration ----------

type cacheItem struct {
	value     interface{}
	expiresAt time.Time
}

type memCache struct {
	mu    sync.RWMutex
	items map[string]cacheItem
}

var globalCache = &memCache{items: make(map[string]cacheItem)}

func (c *memCache) Get(key string) (interface{}, bool) {
	c.mu.RLock()
	defer c.mu.RUnlock()
	item, ok := c.items[key]
	if !ok || time.Now().After(item.expiresAt) {
		return nil, false
	}
	return item.value, true
}

func (c *memCache) Set(key string, value interface{}, ttl time.Duration) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.items[key] = cacheItem{value: value, expiresAt: time.Now().Add(ttl)}
}

// ---------- Collecteur Colly réutilisable ----------

func newCollector() *colly.Collector {
	c := colly.NewCollector(
		colly.AllowedDomains("www.tunisianet.com.tn", "tunisianet.com.tn"),
		colly.UserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"),
	)
	c.Limit(&colly.LimitRule{DomainGlob: "*", Parallelism: 2, Delay: 300 * time.Millisecond})
	c.SetRequestTimeout(15 * time.Second)
	return c
}

func cleanText(s string) string {
	return strings.TrimSpace(strings.Join(strings.Fields(s), " "))
}

// extractIDFromURL tente d'extraire l'identifiant numérique présent dans
// l'URL produit Tunisianet (ex: .../91676-pc-portable-dell....html -> 91676)
func extractIDFromURL(u string) string {
	parts := strings.Split(u, "/")
	last := parts[len(parts)-1]
	last = strings.TrimSuffix(last, ".html")
	idParts := strings.SplitN(last, "-", 2)
	if len(idParts) > 0 {
		return idParts[0]
	}
	return last
}

// SearchProducts scrape les résultats de recherche Tunisianet.
// Si "category" est fourni (slug de catégorie connu), la recherche est
// simplement combinée avec la requête texte (le filtrage par catégorie
// précis nécessiterait l'ID interne PrestaShop de chaque catégorie ;
// ici on filtre côté texte sur le nom de catégorie en plus du mot-clé).
func SearchProducts(query, category string, page int) (*models.SearchResult, error) {
	if page < 1 {
		page = 1
	}
	searchTerm := strings.TrimSpace(query)
	if searchTerm == "" && category != "" {
		searchTerm = category
	}

	cacheKey := fmt.Sprintf("search_%s_%s_%d", searchTerm, category, page)
	if cached, ok := globalCache.Get(cacheKey); ok {
		return cached.(*models.SearchResult), nil
	}

	var products []models.Product
	c := newCollector()

	c.OnHTML("article.product-miniature, div.product-miniature", func(e *colly.HTMLElement) {
		name := cleanText(e.ChildText("h2.product-title a, h3.product-title a, .product-title a"))
		productURL := e.ChildAttr("h2.product-title a, h3.product-title a, .product-title a", "href")
		if name == "" || productURL == "" {
			return
		}

		price := cleanText(e.ChildText(".price.product-price, .price"))
		oldPrice := cleanText(e.ChildText(".regular-price"))
		discount := cleanText(e.ChildText(".discount-percentage, .product-flag.discount-percentage"))

		image := e.ChildAttr("img", "data-src")
		if image == "" {
			image = e.ChildAttr("img", "src")
		}

		available := !strings.Contains(strings.ToLower(e.ChildText(".product-availability, .availability")), "rupture")

		p := models.Product{
			ID:        extractIDFromURL(productURL),
			Name:      name,
			Price:     price,
			OldPrice:  oldPrice,
			Image:     image,
			URL:       productURL,
			Discount:  discount,
			Available: available,
			Category:  category,
		}
		products = append(products, p)
	})

	searchURL := fmt.Sprintf("%s/recherche?controller=search&s=%s&page=%d",
		baseURL, strings.ReplaceAll(searchTerm, " ", "+"), page)

	if err := c.Visit(searchURL); err != nil {
		return nil, fmt.Errorf("erreur de scraping (recherche): %w", err)
	}

	result := &models.SearchResult{
		Products: products,
		Total:    len(products),
		Page:     page,
		Query:    query,
		Category: category,
	}

	globalCache.Set(cacheKey, result, 10*time.Minute)
	return result, nil
}

// GetProductDetail scrape la page de détail d'un produit à partir de son URL complète.
func GetProductDetail(productURL string) (*models.ProductDetail, error) {
	if !strings.HasPrefix(productURL, "http") {
		productURL = baseURL + "/" + strings.TrimPrefix(productURL, "/")
	}

	cacheKey := "product_" + productURL
	if cached, ok := globalCache.Get(cacheKey); ok {
		return cached.(*models.ProductDetail), nil
	}

	detail := &models.ProductDetail{
		Product: models.Product{URL: productURL, ID: extractIDFromURL(productURL)},
		Specs:   make(map[string]string),
	}

	c := newCollector()

	c.OnHTML("h1.page-title, h1.h1", func(e *colly.HTMLElement) {
		if detail.Name == "" {
			detail.Name = cleanText(e.Text)
		}
	})

	c.OnHTML(".current-price span[itemprop=price], .current-price .price, .product-price", func(e *colly.HTMLElement) {
		if detail.Price == "" {
			detail.Price = cleanText(e.Text)
		}
	})

	c.OnHTML(".regular-price", func(e *colly.HTMLElement) {
		detail.OldPrice = cleanText(e.Text)
	})

	c.OnHTML(".product-reference span, .product-reference", func(e *colly.HTMLElement) {
		if detail.Reference == "" {
			detail.Reference = cleanText(e.Text)
		}
	})

	c.OnHTML(".product-description, #description", func(e *colly.HTMLElement) {
		if detail.Description == "" {
			detail.Description = cleanText(e.Text)
		}
	})

	c.OnHTML(".product-cover img, #product-images img, .js-qv-product-cover img", func(e *colly.HTMLElement) {
		src := e.Attr("data-image-large-src")
		if src == "" {
			src = e.Attr("src")
		}
		if src != "" {
			detail.Images = append(detail.Images, src)
		}
	})

	c.OnHTML(".product-features tr, .data-sheet .data-sheet-row", func(e *colly.HTMLElement) {
		key := cleanText(e.ChildText("td.name, .name, dt"))
		val := cleanText(e.ChildText("td.value, .value, dd"))
		if key != "" && val != "" {
			detail.Specs[key] = val
		}
	})

	c.OnHTML(".product-availability, .product-quantities", func(e *colly.HTMLElement) {
		txt := strings.ToLower(e.Text)
		if strings.Contains(txt, "rupture") {
			detail.Available = false
		} else if strings.Contains(txt, "stock") {
			detail.Available = true
		}
	})

	c.OnHTML("a.brand-link img, .product-manufacturer img", func(e *colly.HTMLElement) {
		if detail.Brand == "" {
			detail.Brand = e.Attr("alt")
		}
	})

	if err := c.Visit(productURL); err != nil {
		return nil, fmt.Errorf("erreur de scraping (produit): %w", err)
	}

	if len(detail.Images) > 0 && detail.Image == "" {
		detail.Image = detail.Images[0]
	}

	globalCache.Set(cacheKey, detail, 30*time.Minute)
	return detail, nil
}

// GetCategories retourne la liste figée des catégories demandées dans le cahier des charges.
func GetCategories() []models.Category {
	return []models.Category{
		{
			Name: "Informatique", Slug: "informatique",
			SubCategories: []models.SubCategory{
				{Name: "Composants", Slug: "composants"},
				{Name: "Ordinateurs", Slug: "ordinateurs"},
				{Name: "Réseaux et connectivité", Slug: "reseaux-connectivite"},
				{Name: "Périphériques", Slug: "peripheriques"},
				{Name: "Stockages", Slug: "stockages"},
			},
		},
		{
			Name: "Téléphonie", Slug: "telephonie",
			SubCategories: []models.SubCategory{
				{Name: "Téléphones portables", Slug: "telephones-portables"},
				{Name: "Smartphones", Slug: "smartphones"},
				{Name: "Accessoires", Slug: "accessoires-telephonie"},
				{Name: "Téléphones fixes", Slug: "telephones-fixes"},
				{Name: "Smartwatch", Slug: "smartwatch"},
			},
		},
		{
			Name: "Santé & Beauté", Slug: "sante-beaute",
			SubCategories: []models.SubCategory{
				{Name: "Toiletries", Slug: "toiletries"},
				{Name: "Moniteurs de santé", Slug: "moniteurs-sante"},
				{Name: "Bébé & enfants", Slug: "bebe-enfants"},
				{Name: "Pharmaceutiques & médicaments", Slug: "pharmaceutiques-medicaments"},
				{Name: "Produits pour soins personnels", Slug: "soins-personnels"},
			},
		},
		{
			Name: "Électroménager", Slug: "electromenager",
			SubCategories: []models.SubCategory{
				{Name: "Aspirateurs", Slug: "aspirateurs"},
				{Name: "Machine à laver", Slug: "machine-a-laver"},
				{Name: "Sèche-linge", Slug: "seche-linge"},
				{Name: "Lave-vaisselle", Slug: "lave-vaisselle"},
				{Name: "Fours", Slug: "fours"},
			},
		},
	}
}
