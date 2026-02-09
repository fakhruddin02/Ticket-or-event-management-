// SuperShop - Main Application JavaScript
// API Base URL
const API_BASE = 'api/';

// Cart Management
class Cart {
    constructor() {
        this.items = this.loadCart();
    }
    
    loadCart() {
        const saved = localStorage.getItem('supershop_cart');
        return saved ? JSON.parse(saved) : [];
    }
    
    saveCart() {
        localStorage.setItem('supershop_cart', JSON.stringify(this.items));
        updateCartCount();
    }
    
    addItem(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: parseFloat(product.price),
                quantity: quantity,
                stock: product.stock_quantity,
                image: product.image_url
            });
        }
        
        this.saveCart();
        showNotification('Product added to cart!', 'success');
    }
    
    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
    }
    
    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = Math.max(1, Math.min(quantity, item.stock));
            this.saveCart();
        }
    }
    
    getTotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }
    
    getItemCount() {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    }
    
    clear() {
        this.items = [];
        this.saveCart();
    }
}

const cart = new Cart();

// Update cart count badge
function updateCartCount() {
    const badge = document.getElementById('cart-count');
    if (badge) {
        const count = cart.getItemCount();
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline-block' : 'none';
    }
}

// Notification System
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type}`;
    notification.textContent = message;
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.zIndex = '10000';
    notification.style.minWidth = '300px';
    notification.style.animation = 'slideInRight 0.3s ease';
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// API Helper Functions
async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(API_BASE + endpoint, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });
        
        const data = await response.json();
        
        if (!data.success && data.message) {
            throw new Error(data.message);
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        showNotification(error.message || 'An error occurred', 'error');
        throw error;
    }
}

// Products API
const ProductsAPI = {
    getAll: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return apiRequest(`products.php${query ? '?' + query : ''}`);
    },
    
    getById: (id) => apiRequest(`products.php?id=${id}`),
    
    create: (product) => apiRequest('products.php', {
        method: 'POST',
        body: JSON.stringify(product)
    }),
    
    update: (product) => apiRequest('products.php', {
        method: 'PUT',
        body: JSON.stringify(product)
    }),
    
    delete: (id) => apiRequest(`products.php?id=${id}`, {
        method: 'DELETE'
    })
};

// Categories API
const CategoriesAPI = {
    getAll: () => apiRequest('categories.php'),
    
    create: (category) => apiRequest('categories.php', {
        method: 'POST',
        body: JSON.stringify(category)
    })
};

// Inventory API
const InventoryAPI = {
    getStatus: (threshold = 20) => apiRequest(`inventory.php?threshold=${threshold}`),
    
    updateStock: (productId, quantity, action = 'set') => apiRequest('inventory.php', {
        method: 'PUT',
        body: JSON.stringify({ product_id: productId, quantity, action })
    })
};

// Sales API
const SalesAPI = {
    getAll: (limit = 50) => apiRequest(`sales.php?limit=${limit}`),
    
    getById: (id) => apiRequest(`sales.php?id=${id}`),
    
    getReport: (period = 'today') => apiRequest(`sales.php?report=true&period=${period}`),
    
    create: (sale) => apiRequest('sales.php', {
        method: 'POST',
        body: JSON.stringify(sale)
    })
};

// Format currency
function formatCurrency(amount) {
    return '$' + parseFloat(amount).toFixed(2);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

// Loading indicator
function showLoading(element) {
    element.innerHTML = '<div class="flex-center" style="padding: 2rem;"><div class="spinner"></div></div>';
}

// Modal Helper
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// Close modal on background click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .badge {
        background: var(--error);
        color: white;
        padding: 0.2rem 0.5rem;
        border-radius: 1rem;
        font-size: 0.75rem;
        font-weight: 600;
        margin-left: 0.25rem;
        display: none;
    }
    
    .quantity-control {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .quantity-control button {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: none;
        background: rgba(255, 255, 255, 0.1);
        color: var(--text-primary);
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .quantity-control button:hover {
        background: var(--primary);
    }
    
    .quantity-control input {
        width: 60px;
        text-align: center;
        padding: 0.25rem;
    }
`;
document.head.appendChild(style);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
});
