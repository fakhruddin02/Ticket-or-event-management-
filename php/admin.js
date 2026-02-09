// Admin Panel JavaScript

let currentTab = 'products';
let allProducts = [];
let allCategories = [];
let inventoryData = [];

// Tab Switching
function switchTab(tabName) {
    currentTab = tabName;

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(`${tabName}-tab`).classList.add('active');

    // Load tab data
    switch (tabName) {
        case 'products':
            loadProducts();
            break;
        case 'inventory':
            loadInventory();
            break;
        case 'sales':
            loadSalesReport();
            break;
        case 'categories':
            loadCategories();
            break;
    }
}

// Products Management
async function loadProducts() {
    const container = document.getElementById('products-table-container');
    showLoading(container);

    try {
        const data = await ProductsAPI.getAll();
        allProducts = data.products || [];
        displayProductsTable(allProducts);
    } catch (error) {
        container.innerHTML = '<div class="alert alert-error">Failed to load products</div>';
    }
}

function displayProductsTable(products) {
    const container = document.getElementById('products-table-container');

    if (products.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">No products found</p>';
        return;
    }

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${products.map(product => `
                    <tr>
                        <td>${product.id}</td>
                        <td>${product.name}</td>
                        <td>${product.category_name || '-'}</td>
                        <td>${formatCurrency(product.price)}</td>
                        <td>
                            <span class="stock-badge stock-${product.stock_quantity === 0 ? 'out' : product.stock_quantity <= 20 ? 'low' : 'in'}">
                                ${product.stock_quantity}
                            </span>
                        </td>
                        <td>
                            <button class="btn btn-sm btn-secondary" onclick="editProduct(${product.id})">Edit</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteProduct(${product.id})">Delete</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function openAddProductModal() {
    document.getElementById('product-modal-title').textContent = 'Add Product';
    document.getElementById('product-form').reset();
    document.getElementById('product-id').value = '';

    // Load categories for dropdown
    await loadCategoriesForDropdown();

    openModal('product-modal');
}

async function editProduct(id) {
    const product = allProducts.find(p => p.id === id);
    if (!product) return;

    document.getElementById('product-modal-title').textContent = 'Edit Product';
    document.getElementById('product-id').value = product.id;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-description').value = product.description || '';
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-category').value = product.category_id || '';
    document.getElementById('product-stock').value = product.stock_quantity;
    document.getElementById('product-barcode').value = product.barcode || '';
    document.getElementById('product-image').value = product.image_url || '';

    await loadCategoriesForDropdown();
    openModal('product-modal');
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        await ProductsAPI.delete(id);
        showNotification('Product deleted successfully', 'success');
        loadProducts();
    } catch (error) {
        // Error already shown by apiRequest
    }
}

async function loadCategoriesForDropdown() {
    try {
        const data = await CategoriesAPI.getAll();
        const categories = data.categories || [];

        const select = document.getElementById('product-category');
        select.innerHTML = '<option value="">None</option>';

        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

document.getElementById('product-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const productData = {
        name: document.getElementById('product-name').value,
        description: document.getElementById('product-description').value,
        price: parseFloat(document.getElementById('product-price').value),
        category_id: document.getElementById('product-category').value || null,
        stock_quantity: parseInt(document.getElementById('product-stock').value),
        barcode: document.getElementById('product-barcode').value,
        image_url: document.getElementById('product-image').value
    };

    const productId = document.getElementById('product-id').value;

    try {
        if (productId) {
            productData.id = parseInt(productId);
            await ProductsAPI.update(productData);
            showNotification('Product updated successfully', 'success');
        } else {
            await ProductsAPI.create(productData);
            showNotification('Product created successfully', 'success');
        }

        closeModal('product-modal');
        loadProducts();
    } catch (error) {
        // Error already shown by apiRequest
    }
});

// Inventory Management
async function loadInventory() {
    const container = document.getElementById('inventory-table-container');
    showLoading(container);

    try {
        const data = await InventoryAPI.getStatus();
        inventoryData = data.inventory || [];

        // Update stats
        const inStock = inventoryData.filter(item => item.status === 'in_stock').length;
        const lowStock = inventoryData.filter(item => item.status === 'low_stock').length;
        const outStock = inventoryData.filter(item => item.status === 'out_of_stock').length;

        document.getElementById('in-stock-count').textContent = inStock;
        document.getElementById('low-stock-count').textContent = lowStock;
        document.getElementById('out-stock-count').textContent = outStock;

        displayInventoryTable(inventoryData);
    } catch (error) {
        container.innerHTML = '<div class="alert alert-error">Failed to load inventory</div>';
    }
}

function displayInventoryTable(inventory) {
    const container = document.getElementById('inventory-table-container');

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Price</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${inventory.map(item => `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.category_name || '-'}</td>
                        <td><strong>${item.stock_quantity}</strong></td>
                        <td>
                            <span class="stock-badge stock-${item.status === 'out_of_stock' ? 'out' : item.status === 'low_stock' ? 'low' : 'in'}">
                                ${item.status.replace('_', ' ').toUpperCase()}
                            </span>
                        </td>
                        <td>${formatCurrency(item.price)}</td>
                        <td>
                            <button class="btn btn-sm btn-primary" onclick="openStockModal(${item.id}, '${item.name}', ${item.stock_quantity})">
                                Update Stock
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function openStockModal(productId, productName, currentStock) {
    document.getElementById('stock-product-id').value = productId;
    document.getElementById('stock-product-name').textContent = productName;
    document.getElementById('stock-current').textContent = currentStock;
    document.getElementById('stock-quantity').value = '';
    openModal('stock-modal');
}

document.getElementById('stock-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const productId = parseInt(document.getElementById('stock-product-id').value);
    const action = document.getElementById('stock-action').value;
    const quantity = parseInt(document.getElementById('stock-quantity').value);

    try {
        await InventoryAPI.updateStock(productId, quantity, action);
        showNotification('Stock updated successfully', 'success');
        closeModal('stock-modal');
        loadInventory();
    } catch (error) {
        // Error already shown by apiRequest
    }
});

// Sales Reports
async function loadSalesReport() {
    const period = document.getElementById('report-period').value;

    try {
        const data = await SalesAPI.getReport(period);

        // Update statistics
        document.getElementById('total-sales-count').textContent = data.statistics.total_sales;
        document.getElementById('total-revenue').textContent = formatCurrency(data.statistics.total_revenue);
        document.getElementById('average-sale').textContent = formatCurrency(data.statistics.average_sale);

        // Display payment methods
        displayPaymentMethods(data.payment_methods);

        // Display top products
        displayTopProducts(data.top_products);

        // Load recent sales
        loadRecentSales();
    } catch (error) {
        console.error('Error loading sales report:', error);
    }
}

function displayPaymentMethods(methods) {
    const container = document.getElementById('payment-methods-chart');

    if (!methods || methods.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">No data available</p>';
        return;
    }

    container.innerHTML = methods.map(method => `
        <div style="margin-bottom: var(--spacing-sm);">
            <div class="flex-between" style="margin-bottom: var(--spacing-xs);">
                <span>${method.payment_method}</span>
                <span style="font-weight: 600;">${formatCurrency(method.total)}</span>
            </div>
            <div style="background: rgba(255,255,255,0.1); height: 8px; border-radius: 4px; overflow: hidden;">
                <div style="background: linear-gradient(90deg, var(--primary), var(--accent)); height: 100%; width: ${(method.count / methods.reduce((sum, m) => sum + m.count, 0)) * 100}%; transition: width 0.3s;"></div>
            </div>
            <div style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 0.25rem;">
                ${method.count} transactions
            </div>
        </div>
    `).join('');
}

function displayTopProducts(products) {
    const container = document.getElementById('top-products-chart');

    if (!products || products.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">No data available</p>';
        return;
    }

    const maxQuantity = Math.max(...products.map(p => p.total_quantity));

    container.innerHTML = products.slice(0, 5).map(product => `
        <div style="margin-bottom: var(--spacing-sm);">
            <div class="flex-between" style="margin-bottom: var(--spacing-xs);">
                <span style="font-size: 0.9rem;">${product.name}</span>
                <span style="font-weight: 600; color: var(--primary);">${product.total_quantity}</span>
            </div>
            <div style="background: rgba(255,255,255,0.1); height: 8px; border-radius: 4px; overflow: hidden;">
                <div style="background: linear-gradient(90deg, var(--success), var(--primary)); height: 100%; width: ${(product.total_quantity / maxQuantity) * 100}%; transition: width 0.3s;"></div>
            </div>
            <div style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 0.25rem;">
                Revenue: ${formatCurrency(product.total_revenue)}
            </div>
        </div>
    `).join('');
}

async function loadRecentSales() {
    const container = document.getElementById('sales-table-container');

    try {
        const data = await SalesAPI.getAll(20);
        const sales = data.sales || [];

        if (sales.length === 0) {
            container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">No sales found</p>';
            return;
        }

        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Date</th>
                        <th>Items</th>
                        <th>Payment Method</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${sales.map(sale => `
                        <tr>
                            <td>#${sale.id}</td>
                            <td>${formatDate(sale.sale_date)}</td>
                            <td>${sale.item_count}</td>
                            <td>${sale.payment_method}</td>
                            <td style="font-weight: 600; color: var(--success);">${formatCurrency(sale.total_amount)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        container.innerHTML = '<div class="alert alert-error">Failed to load sales</div>';
    }
}

// Categories Management
async function loadCategories() {
    const container = document.getElementById('categories-grid');
    showLoading(container);

    try {
        const data = await CategoriesAPI.getAll();
        allCategories = data.categories || [];
        displayCategories(allCategories);
    } catch (error) {
        container.innerHTML = '<div class="alert alert-error">Failed to load categories</div>';
    }
}

function displayCategories(categories) {
    const container = document.getElementById('categories-grid');

    if (categories.length === 0) {
        container.innerHTML = '<div class="card glass" style="grid-column: 1/-1; text-align: center; padding: 3rem;"><p>No categories found</p></div>';
        return;
    }

    container.innerHTML = categories.map(category => `
        <div class="card glass">
            <h3 style="margin-bottom: var(--spacing-xs);">${category.name}</h3>
            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: var(--spacing-sm);">
                ${category.description || 'No description'}
            </p>
            <div style="color: var(--primary); font-weight: 600;">
                ${category.product_count} products
            </div>
        </div>
    `).join('');
}

function openAddCategoryModal() {
    document.getElementById('category-form').reset();
    openModal('category-modal');
}

document.getElementById('category-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const categoryData = {
        name: document.getElementById('category-name').value,
        description: document.getElementById('category-description').value
    };

    try {
        await CategoriesAPI.create(categoryData);
        showNotification('Category created successfully', 'success');
        closeModal('category-modal');
        loadCategories();
    } catch (error) {
        // Error already shown by apiRequest
    }
});

// Add tab button styles
const tabStyles = document.createElement('style');
tabStyles.textContent = `
    .tab-btn {
        background: none;
        border: none;
        padding: var(--spacing-sm) var(--spacing-md);
        color: var(--text-secondary);
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        border-bottom: 3px solid transparent;
        transition: all var(--transition-fast);
    }
    
    .tab-btn:hover {
        color: var(--primary);
    }
    
    .tab-btn.active {
        color: var(--primary);
        border-bottom-color: var(--primary);
    }
    
    .tab-content {
        display: none;
    }
    
    .tab-content.active {
        display: block;
        animation: fadeIn 0.3s ease;
    }
    
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(tabStyles);

// Initialize
updateCartCount();
loadProducts();
