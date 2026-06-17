/**
 * ShopSphere - Products & Details Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    
    if (path.includes('products.html')) {
        initProductsPage();
    } else if (path.includes('product-details.html')) {
        initProductDetailsPage();
    }
});

// --- Products Page Logic ---
function initProductsPage() {
    const productsList = document.getElementById('products-list');
    const searchInput = document.getElementById('page-search');
    const categoryFilters = document.getElementById('category-filters');
    const sortBy = document.getElementById('sort-by');
    const clearFilters = document.getElementById('clear-filters');
    const resultsCount = document.getElementById('results-count');

    let filteredProducts = [];

    // Check for URL category param
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');

    const render = () => {
        // Apply Filters
        const searchTerm = searchInput.value.toLowerCase();
        const selectedCategory = categoryFilters.querySelector('input:checked').value;
        const sortVal = sortBy.value;

        filteredProducts = state.products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm) || 
                                 p.description.toLowerCase().includes(searchTerm);
            const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });

        // Apply Sorting
        if (sortVal === 'price-low') {
            filteredProducts.sort((a, b) => a.price - b.price);
        } else if (sortVal === 'price-high') {
            filteredProducts.sort((a, b) => b.price - a.price);
        } else if (sortVal === 'rating') {
            filteredProducts.sort((a, b) => b.rating - a.rating);
        }

        // Update UI
        resultsCount.textContent = `Showing ${filteredProducts.length} products`;
        
        if (filteredProducts.length === 0) {
            productsList.innerHTML = '';
            document.getElementById('no-results').style.display = 'block';
        } else {
            document.getElementById('no-results').style.display = 'none';
            productsList.innerHTML = filteredProducts.map(product => `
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
                        `<p class="stock-status">Stock: ${product.availability || "In Stock"}</p>` + `<button onclick="addToCart(${product.id})" class="btn btn-primary" style="width: 100%;" ${product.stock === 0 ? "disabled" : ""}>${product.stock === 0 ? "Out of Stock" : "Add to Cart"}</button>`
                    </div>
                </div>
            `).join('');
        }
    };

    // Event Listeners
    searchInput.addEventListener('input', render);
    categoryFilters.addEventListener('change', render);
    sortBy.addEventListener('change', render);
    clearFilters.addEventListener('click', () => {
        searchInput.value = '';
        categoryFilters.querySelector('input[value="all"]').checked = true;
        sortBy.value = 'default';
        render();
    });

    // Handle URL category param
    if (categoryParam) {
        const radio = categoryFilters.querySelector(`input[value="${categoryParam}"]`);
        if (radio) radio.checked = true;
    }

    // Wait for products to load
    const checkProducts = setInterval(() => {
        if (state.products.length > 0) {
            render();
            clearInterval(checkProducts);
        }
    }, 100);
}

// --- Product Details Page Logic ---
function initProductDetailsPage() {
    const container = document.getElementById('product-detail-container');
    const relatedContainer = document.getElementById('related-products');
    
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));

    const renderDetails = () => {
        const product = state.products.find(p => p.id === productId);
        if (!product) {
            container.innerHTML = '<h2>Product not found</h2>';
            return;
        }

        document.title = `${product.name} | ShopSphere`;

        container.innerHTML = `
            <div style="flex: 1; min-width: 300px;">
                <img src="${product.image}" alt="${product.name}" style="width: 100%; border-radius: 20px; box-shadow: var(--shadow-md);">
            </div>
            <div style="flex: 1; min-width: 300px;">
                <p style="color: var(--primary-color); font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;">${product.category}</p>
                <h1 style="font-size: 2.5rem; margin-bottom: 15px;">${product.name}</h1>
                <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 25px;">
                    <div style="color: #fbbf24;">${renderStars(product.rating)}</div>
                    <span style="color: var(--text-muted); font-weight: 500;">${product.reviews} Customer Reviews</span>
                </div>
                <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 30px;">
                    <span style="font-size: 2rem; font-weight: 800; color: var(--primary-color);">$${product.price.toFixed(2)}</span>
                    ${product.originalPrice ? `<span style="text-decoration: line-through; color: var(--text-muted); font-size: 1.2rem;">$${product.originalPrice.toFixed(2)}</span>` : ''}
                    ${product.discount ? `<span style="background: var(--danger); color: white; padding: 5px 12px; border-radius: 6px; font-weight: 700;">SAVE ${product.discount}%</span>` : ''}
                </div>
                <p style="color: var(--text-muted); font-size: 1.1rem; line-height: 1.8; margin-bottom: 40px; padding-bottom: 30px; border-bottom: 1px solid var(--border-color);">
                    ${product.description}
                </p>
                
                <div style="display: flex; gap: 20px; align-items: center; margin-bottom: 40px;">
                    <div style="display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: 8px; overflow: hidden;">
                        <button onclick="updateQty(-1)" style="padding: 12px 20px; background: white; border: none; cursor: pointer;"><i class="fas fa-minus"></i></button>
                        <input type="number" id="qty-input" value="1" min="1" style="width: 60px; text-align: center; border: none; font-weight: 700; outline: none;">
                        <button onclick="updateQty(1)" style="padding: 12px 20px; background: white; border: none; cursor: pointer;"><i class="fas fa-plus"></i></button>
                    </div>
                    <button onclick="handleAddToCart(${product.id})" class="btn btn-primary" style="flex: 1; padding: 15px;">Add to Cart</button>
                </div>

                <div style="background: #f3f4f6; padding: 20px; border-radius: 12px; display: flex; gap: 20px;">
                    <div style="text-align: center; flex: 1;">
                        <i class="fas fa-truck" style="color: var(--primary-color); margin-bottom: 8px;"></i>
                        <p style="font-size: 0.8rem; font-weight: 600;">Free Shipping</p>
                    </div>
                    <div style="text-align: center; flex: 1;">
                        <i class="fas fa-undo" style="color: var(--primary-color); margin-bottom: 8px;"></i>
                        <p style="font-size: 0.8rem; font-weight: 600;">30 Days Return</p>
                    </div>
                    <div style="text-align: center; flex: 1;">
                        <i class="fas fa-shield-alt" style="color: var(--primary-color); margin-bottom: 8px;"></i>
                        <p style="font-size: 0.8rem; font-weight: 600;">Secure Payment</p>
                    </div>
                </div>
            </div>
        `;

        // Render Related Products
        const related = state.products
            .filter(p => p.category === product.category && p.id !== product.id)
            .slice(0, 4);
        
        relatedContainer.innerHTML = related.map(p => `
            <div class="product-card">
                <a href="product-details.html?id=${p.id}">
                    <img src="${p.image}" alt="${p.name}" class="product-image">
                </a>
                <div class="product-info">
                    <a href="product-details.html?id=${p.id}"><h3 class="product-name">${p.name}</h3></a>
                    <div class="product-price-row">
                        <span class="current-price">$${p.price.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        `).join('');
    };

    // Global helpers for this page
    window.updateQty = (change) => {
        const input = document.getElementById('qty-input');
        let val = parseInt(input.value) + change;
        if (val < 1) val = 1;
        input.value = val;
    };

    window.handleAddToCart = (id) => {
        const qty = parseInt(document.getElementById('qty-input').value);
        addToCart(id, qty);
    };

    const checkProducts = setInterval(() => {
        if (state.products.length > 0) {
            renderDetails();
            clearInterval(checkProducts);
        }
    }, 100);
}
