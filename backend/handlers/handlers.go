package handlers

import (
	"net/http"
	"strconv"

	"tunisianet-scraper/scraper"

	"github.com/labstack/echo/v4"
)

// GetCategories renvoie la liste figée des catégories du site.
func GetCategories(c echo.Context) error {
	return c.JSON(http.StatusOK, scraper.GetCategories())
}

// SearchProducts gère GET /api/search?q=...&cat=...&page=...
func SearchProducts(c echo.Context) error {
	query := c.QueryParam("q")
	category := c.QueryParam("cat")
	page := 1
	if p, err := strconv.Atoi(c.QueryParam("page")); err == nil && p > 0 {
		page = p
	}

	if query == "" && category == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{
			"error": "veuillez fournir un paramètre 'q' (recherche) ou 'cat' (catégorie)",
		})
	}

	result, err := scraper.SearchProducts(query, category, page)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, result)
}

// GetProductDetail gère GET /api/product?url=...
func GetProductDetail(c echo.Context) error {
	productURL := c.QueryParam("url")
	if productURL == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "paramètre 'url' requis"})
	}

	detail, err := scraper.GetProductDetail(productURL)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": err.Error()})
	}
	return c.JSON(http.StatusOK, detail)
}

// HealthCheck est une petite route utilitaire pour vérifier que l'API tourne.
func HealthCheck(c echo.Context) error {
	return c.JSON(http.StatusOK, map[string]string{"status": "ok"})
}
