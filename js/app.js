/**
 * ShopSphere - Global Application Logic
 */

// Global State
const state = {
    products: [],
    cart: JSON.parse(localStorage.getItem('shopsphere_cart')) || []
};

// DOM Elements
const cartCountElements = document.querySelectorAll('#cart-count');

// Initialize Application
async function initApp() {
    try {
        const response = await fetch('data/products.json');
        state.products = await response.json();
        
        updateCartCount();
        
        // Route-specific initialization
        const path = window.location.pathname;
        if (path.endsWith('index.html') || path === '/' || path.endsWith('ShopSphere/')) {
            renderTrendingProducts();
        }
    } catch (error) {
        console.error('Error initializing app:', error);
    }
}

// Update Cart Count UI
function updateCartCount() {
    const totalItems = state.cart.reduce((total, item) => total + item.quantity, 0);
    cartCountElements.forEach(el => el.textContent = totalItems);
}

// Add to Cart Function
function addToCart(productId, quantity = 1) {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = state.cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        state.cart.push({
            ...product,
            quantity: quantity
        });
    }

    saveCart();
    updateCartCount();
    
    // Show feedback (optional)
    alert(`${product.name} added to cart!`);
}

// Save Cart to LocalStorage
function saveCart() {
    localStorage.setItem('shopsphere_cart', JSON.stringify(state.cart));
}

// Render Trending Products on Home
function renderTrendingProducts() {
    const trendingContainer = document.getElementById('trending-products');
    if (!trendingContainer) return;

    const trending = state.products.filter(p => p.isTrending).slice(0, 4);
    
    trendingContainer.innerHTML = trending.map(product => `
        <div class="product-card">
            ${product.discount ? `<span class="product-badge">-${product.discount}%</span>` : ''}
            <a href="product-details.html?id=${product.id}">
                <img src="${product.image}" alt="${product.name}" class="product-image">
            </a>
            <div class="product-info">
                <p class="product-category">${product.category}</p>
                <a href="product-details.html?id=${product.id}"><h3 class="product-name">${product.name}</h3></a>
                <div class="product-rating">
                    ${renderStars(product.rating)}
                    <span style="color: var(--text-muted); font-size: 0.8rem;">(${product.reviews})</span>
                </div>
                <div class="product-price-row">
                    <span class="current-price">$${product.price.toFixed(2)}</span>
                    ${product.originalPrice ? `<span class="old-price">$${product.originalPrice.toFixed(2)}</span>` : ''}
                </div>
                <button onclick="addToCart(${product.id})" class="btn btn-primary" style="width: 100%;">Add to Cart</button>
            </div>
        </div>
    `).join('');
}

// Helper: Render Star Ratings
function renderStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let starsHtml = '';
    
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            starsHtml += '<i class="fas fa-star"></i>';
        } else if (i === fullStars && hasHalfStar) {
            starsHtml += '<i class="fas fa-star-half-alt"></i>';
        } else {
            starsHtml += '<i class="far fa-star"></i>';
        }
    }
    return starsHtml;
}

// Start the app
document.addEventListener('DOMContentLoaded', initApp);
