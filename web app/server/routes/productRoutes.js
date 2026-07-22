/**
 * Product Catalog Routes for Searching, Filtering, Categories, Featured Products
 */

const express = require('express');
const router = express.Router();
const { readDB } = require('../db');

// GET /api/products - Get all products with rich filtering, search & sorting
router.get('/', (req, res) => {
  const db = readDB();
  let products = [...db.products];

  const { search, category, brand, minPrice, maxPrice, minRating, inStock, featured, trending, flashSale, sort } = req.query;

  // Search filter
  if (search) {
    const query = search.toLowerCase().trim();
    products = products.filter(p => 
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      p.categoryName.toLowerCase().includes(query) ||
      p.sku.toLowerCase().includes(query)
    );
  }

  // Category filter
  if (category && category !== 'all') {
    products = products.filter(p => p.categoryId === category || p.categoryName.toLowerCase() === category.toLowerCase());
  }

  // Brand filter
  if (brand && brand !== 'all') {
    products = products.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
  }

  // Price range filter
  if (minPrice) {
    products = products.filter(p => p.price >= parseFloat(minPrice));
  }
  if (maxPrice) {
    products = products.filter(p => p.price <= parseFloat(maxPrice));
  }

  // Rating filter
  if (minRating) {
    products = products.filter(p => p.rating >= parseFloat(minRating));
  }

  // Stock filter
  if (inStock === 'true') {
    products = products.filter(p => p.stock > 0);
  }

  // Featured / Trending / Flash Sale flags
  if (featured === 'true') {
    products = products.filter(p => p.isFeatured);
  }
  if (trending === 'true') {
    products = products.filter(p => p.isTrending);
  }
  if (flashSale === 'true') {
    products = products.filter(p => p.isFlashSale);
  }

  // Sorting
  if (sort) {
    switch (sort) {
      case 'price-asc':
        products.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        products.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        products.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        products.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case 'discount':
        products.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
        break;
      case 'newest':
      default:
        // default preserve
        break;
    }
  }

  res.json({
    success: true,
    total: products.length,
    products
  });
});

// GET /api/products/search/suggestions - Instant search autocomplete
router.get('/search/suggestions', (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) {
    return res.json({ success: true, suggestions: [] });
  }

  const db = readDB();
  const query = q.toLowerCase();
  const matches = db.products
    .filter(p => p.name.toLowerCase().includes(query) || p.categoryName.toLowerCase().includes(query))
    .slice(0, 6)
    .map(p => ({
      id: p.id,
      name: p.name,
      price: p.price,
      image: p.images[0],
      category: p.categoryName
    }));

  res.json({ success: true, suggestions: matches });
});

// GET /api/products/categories - List categories
router.get('/categories', (req, res) => {
  const db = readDB();
  res.json({ success: true, categories: db.categories });
});

// GET /api/products/brands - List brands
router.get('/brands', (req, res) => {
  const db = readDB();
  res.json({ success: true, brands: db.brands });
});

// GET /api/products/:id - Single product details
router.get('/:id', (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.id === req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const related = db.products
    .filter(p => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 4);

  const reviews = db.reviews.filter(r => r.productId === product.id);

  res.json({
    success: true,
    product,
    relatedProducts: related,
    reviews
  });
});

module.exports = router;
