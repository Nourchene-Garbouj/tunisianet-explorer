package routes

import (
	"tunisianet-scraper/handlers"

	"github.com/labstack/echo/v4"
)

// Register déclare toutes les routes de l'API sous /api
func Register(e *echo.Echo) {
	e.GET("/health", handlers.HealthCheck)

	api := e.Group("/api")
	api.GET("/categories", handlers.GetCategories)
	api.GET("/search", handlers.SearchProducts)
	api.GET("/product", handlers.GetProductDetail)
}
