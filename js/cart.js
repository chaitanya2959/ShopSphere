/**
 * ShopSphere - Cart Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    
    if (path.includes('cart.html')) {
        renderCart();
    } else if (path.includes('checkout.html')) {
        renderCheckoutSummary();
    }
});

// Render Cart Page
function renderCart() {
    const cartItemsList = document.getElementById('cart-items-list');
    const emptyMsg = document.getElementById('empty-cart-msg');
    const cartSummary = document.getElementById('cart-summary');
    
    if (state.cart.length === 0) {
        cartItemsList.innerHTML = '';
        emptyMsg.style.display = 'block';
        cartSummary.style.display = 'none';
        return;
    }

    emptyMsg.style.display = 'none';
    cartSummary.style.display = 'block';

    cartItemsList.innerHTML = state.cart.map(item => `
        <div style="display: flex; align-items: center; padding: 20px; border-bottom: 1px solid var(--border-color); gap: 20px;">
            <img src="${item.image}" alt="${item.name}" style="width: 100px; height: 100px; object-fit: cover; border-radius: 8px;">
            <div style="flex: 1;">
                <h3 style="font-size: 1.1rem; margin-bottom: 5px;">${item.name}</h3>
                <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;">Category: ${item.category}</p>
                <div style="font-weight: 700; color: var(--primary-color);">$${item.price.toFixed(2)}</div>
            </div>
            <div style="display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: 6px; overflow: hidden;">
                <button onclick="updateCartQty(${item.id}, -1)" style="padding: 8px 12px; background: white; border: none; cursor: pointer;"><i class="fas fa-minus"></i></button>
                <span style="width: 40px; text-align: center; font-weight: 600;">${item.quantity}</span>
                <button onclick="updateCartQty(${item.id}, 1)" style="padding: 8px 12px; background: white; border: none; cursor: pointer;"><i class="fas fa-plus"></i></button>
            </div>
            <div style="font-weight: 800; width: 100px; text-align: right;">
                $${(item.price * item.quantity).toFixed(2)}
            </div>
            <button onclick="removeFromCart(${item.id})" style="background: none; border: none; color: var(--danger); cursor: pointer; padding: 10px; font-size: 1.2rem;">
                <i class="fas fa-trash-alt"></i>
            </button>
        </div>
    `).join('');

    updateSummary();
}

// Update Cart Summary (Totals)
function updateSummary() {
    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08; // 8% Tax
    const total = subtotal + tax;

    const subtotalEl = document.getElementById('subtotal-amount');
    const taxEl = document.getElementById('tax-amount');
    const totalEl = document.getElementById('total-amount');

    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

// Update Quantity in Cart
window.updateCartQty = (id, change) => {
    const item = state.cart.find(item => item.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity < 1) {
            removeFromCart(id);
        } else {
            saveCart();
            renderCart();
            updateCartCount();
        }
    }
};

// Remove Item from Cart
window.removeFromCart = (id) => {
    state.cart = state.cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
    updateCartCount();
};

// Render Summary on Checkout Page
function renderCheckoutSummary() {
    const checkoutItems = document.getElementById('checkout-items');
    const checkoutTotal = document.getElementById('checkout-total');
    
    if (!checkoutItems) return;

    checkoutItems.innerHTML = state.cart.map(item => `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
            <div style="display: flex; align-items: center; gap: 10px;">
                <div style="position: relative;">
                    <img src="${item.image}" alt="${item.name}" style="width: 50px; height: 50px; border-radius: 4px; object-fit: cover; border: 1px solid var(--border-color);">
                    <span style="position: absolute; top: -8px; right: -8px; background: #666; color: white; width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.7rem;">${item.quantity}</span>
                </div>
                <span style="font-size: 0.9rem; font-weight: 500; max-width: 150px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.name}</span>
            </div>
            <span style="font-weight: 600;">$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');

    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08;
    checkoutTotal.textContent = `$${(subtotal + tax).toFixed(2)}`;
}
