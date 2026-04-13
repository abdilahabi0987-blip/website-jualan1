// Data Storage
let products = [
    { id: 1, name: "Indomie Goreng", price: 3500, stock: 50 },
    { id: 2, name: "Indomie Kuah", price: 3500, stock: 45 },
    { id: 3, name: "Aqua 600ml", price: 3000, stock: 100 },
    { id: 4, name: "Teh Pucuk 350ml", price: 4000, stock: 60 },
    { id: 5, name: "Roti Tawar", price: 15000, stock: 30 }
];

let cart = [];
let transactions = [];
let testimonials = [];

let nextProductId = 6;
let nextTestimonialId = 1;

// Load data from localStorage
function loadData() {
    const savedProducts = localStorage.getItem('products');
    const savedTransactions = localStorage.getItem('transactions');
    const savedTestimonials = localStorage.getItem('testimonials');
    
    if (savedProducts) products = JSON.parse(savedProducts);
    if (savedTransactions) transactions = JSON.parse(savedTransactions);
    if (savedTestimonials) testimonials = JSON.parse(savedTestimonials);
    
    if (products.length > 0) {
        nextProductId = Math.max(...products.map(p => p.id)) + 1;
    }
    if (testimonials.length > 0) {
        nextTestimonialId = Math.max(...testimonials.map(t => t.id)) + 1;
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('transactions', JSON.stringify(transactions));
    localStorage.setItem('testimonials', JSON.stringify(testimonials));
}

// Format price
function formatPrice(price) {
    return 'Rp ' + price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Navigation
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = item.dataset.page;
            
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            pages.forEach(page => page.classList.remove('active'));
            document.getElementById(pageId + 'Page').classList.add('active');
            
            if (pageId === 'dashboard') renderDashboard();
            if (pageId === 'cashier') {
                renderProductsCashier();
                renderCart();
            }
            if (pageId === 'stock') renderStockTable();
            if (pageId === 'testimonials') renderTestimonials();
        });
    });
}

// Dashboard
function renderDashboard() {
    const totalTransactions = transactions.length;
    const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
    const totalProducts = products.length;
    const totalTestimonials = testimonials.length;
    
    document.getElementById('totalTransactions').textContent = totalTransactions;
    document.getElementById('totalRevenue').textContent = formatPrice(totalRevenue);
    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('totalTestimonials').textContent = totalTestimonials;
    
    const recentTransactions = [...transactions].reverse().slice(0, 5);
    const recentContainer = document.getElementById('recentTransactions');
    
    if (recentTransactions.length === 0) {
        recentContainer.innerHTML = '<div style="text-align: center; color: #a0a0b0; padding: 40px;">Belum ada transaksi</div>';
        return;
    }
    
    recentContainer.innerHTML = recentTransactions.map(t => `
        <div class="recent-item">
            <div>${new Date(t.date).toLocaleString('id-ID')}</div>
            <div>${t.items.length} item</div>
            <div style="color: var(--primary-light); font-weight: bold;">${formatPrice(t.total)}</div>
        </div>
    `).join('');
}

// Cashier - Render Products
function renderProductsCashier() {
    const searchTerm = document.getElementById('searchProduct')?.value.toLowerCase() || '';
    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) && p.stock > 0
    );
    
    const productGrid = document.getElementById('productGrid');
    if (!productGrid) return;
    
    if (filteredProducts.length === 0) {
        productGrid.innerHTML = '<div style="text-align: center; color: #a0a0b0; padding: 40px;">Tidak ada produk tersedia</div>';
        return;
    }
    
    productGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card" onclick="addToCart(${product.id})">
            <h3>${product.name}</h3>
            <div class="product-price">${formatPrice(product.price)}</div>
            <div class="product-stock">Stok: ${product.stock}</div>
        </div>
    `).join('');
}

// Add to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product || product.stock <= 0) {
        showNotification('Stok habis!', 'error');
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        if (existingItem.quantity + 1 > product.stock) {
            showNotification(`Stok ${product.name} hanya ${product.stock}`, 'error');
            return;
        }
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }
    
    renderCart();
    showNotification(`${product.name} ditambahkan`, 'success');
}

// Render cart
function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartItems) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">Keranjang masih kosong</div>';
        if (cartTotal) cartTotal.textContent = formatPrice(0);
        return;
    }
    
    let total = 0;
    cartItems.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${formatPrice(item.price)}</div>
                </div>
                <div class="cart-item-controls">
                    <button class="btn-decrease" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span class="cart-item-quantity">${item.quantity}</span>
                    <button class="btn-increase" onclick="updateQuantity(${item.id}, 1)">+</button>
                    <button class="btn-remove" onclick="removeFromCart(${item.id})"><i class="fas fa-trash"></i></button>
                </div>
                <div class="cart-item-total">${formatPrice(itemTotal)}</div>
            </div>
        `;
    }).join('');
    
    if (cartTotal) cartTotal.textContent = formatPrice(total);
}

// Update quantity
function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    
    const product = products.find(p => p.id === productId);
    const newQuantity = item.quantity + change;
    
    if (newQuantity < 1) {
        removeFromCart(productId);
    } else if (newQuantity > product.stock) {
        showNotification(`Stok ${product.name} hanya ${product.stock}`, 'error');
    } else {
        item.quantity = newQuantity;
        renderCart();
    }
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    renderCart();
}

// Clear cart
function clearCart() {
    if (cart.length === 0) {
        showNotification('Keranjang kosong', 'info');
        return;
    }
    cart = [];
    renderCart();
    showNotification('Keranjang dikosongkan', 'success');
}

// Checkout
function checkout() {
    if (cart.length === 0) {
        showNotification('Keranjang kosong!', 'error');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('checkoutTotal').textContent = formatPrice(total);
    document.getElementById('paymentAmount').value = '';
    document.getElementById('changeAmount').textContent = formatPrice(0);
    document.getElementById('checkoutModal').style.display = 'block';
}

// Calculate change
function calculateChange() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const payment = parseInt(document.getElementById('paymentAmount').value) || 0;
    const change = payment - total;
    const changeElement = document.getElementById('changeAmount');
    
    if (change >= 0) {
        changeElement.textContent = formatPrice(change);
        changeElement.style.color = '#10B981';
    } else {
        changeElement.textContent = formatPrice(Math.abs(change)) + ' (Kurang)';
        changeElement.style.color = '#EF4444';
    }
}

// Process payment
function processPayment() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const payment = parseInt(document.getElementById('paymentAmount').value) || 0;
    
    if (payment < total) {
        showNotification('Pembayaran kurang!', 'error');
        return;
    }
    
    // Update stock
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) product.stock -= item.quantity;
    });
    
    // Save transaction
    const transaction = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: [...cart],
        total: total,
        payment: payment,
        change: payment - total
    };
    transactions.push(transaction);
    
    // Generate receipt
    generateReceipt(transaction);
    
    // Clear cart
    cart = [];
    renderCart();
    renderProductsCashier();
    saveData();
    
    document.getElementById('checkoutModal').style.display = 'none';
}

// Generate receipt
function generateReceipt(transaction) {
    const date = new Date(transaction.date);
    const receiptContent = document.getElementById('receiptContent');
    
    let itemsHtml = transaction.items.map(item => `
        <div style="display: flex; justify-content: space-between;">
            <span>${item.name} x ${item.quantity}</span>
            <span>${formatPrice(item.price * item.quantity)}</span>
        </div>
    `).join('');
    
    receiptContent.innerHTML = `
        <div style="text-align: center;">
            <h3>TOKO MAJU JAYA</h3>
            <p>Jl. Raya No. 123</p>
            <p>${date.toLocaleDateString('id-ID')} ${date.toLocaleTimeString('id-ID')}</p>
            <hr>
        </div>
        ${itemsHtml}
        <hr>
        <div style="display: flex; justify-content: space-between;">
            <strong>Total:</strong>
            <strong>${formatPrice(transaction.total)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
            <span>Bayar:</span>
            <span>${formatPrice(transaction.payment)}</span>
        </div>
        <div style="display: flex; justify-content: space-between;">
            <span>Kembali:</span>
            <span>${formatPrice(transaction.change)}</span>
        </div>
        <hr>
        <div style="text-align: center;">
            <p>Terima kasih!</p>
        </div>
    `;
    
    document.getElementById('receiptModal').style.display = 'block';
}

// Print receipt
function printReceipt() {
    const receiptContent = document.getElementById('receiptContent').innerHTML;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head><title>Struk Pembayaran</title></head>
            <body style="font-family: monospace; padding: 20px;">${receiptContent}</body>
        </html>
    `);
    printWindow.print();
    printWindow.close();
}

// Stock Management
function renderStockTable() {
    const tbody = document.getElementById('stockTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = products.map(product => `
        <tr>
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${formatPrice(product.price)}</td>
            <td>${product.stock}</td>
            <td>
                <button class="btn-edit" onclick="editProduct(${product.id})"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})"><i class="fas fa-trash"></i> Hapus</button>
            </td>
        </tr>
    `).join('');
}

// Add product
function addProduct() {
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-plus"></i> Tambah Produk';
    document.getElementById('productId').value = '';
    document.getElementById('productName').value = '';
    document.getElementById('productPrice').value = '';
    document.getElementById('productStock').value = '';
    document.getElementById('productModal').style.display = 'block';
}

// Edit product
function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-edit"></i> Edit Produk';
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock;
    document.getElementById('productModal').style.display = 'block';
}

// Save product
function saveProduct(event) {
    event.preventDefault();
    
    const id = document.getElementById('productId').value;
    const name = document.getElementById('productName').value;
    const price = parseInt(document.getElementById('productPrice').value);
    const stock = parseInt(document.getElementById('productStock').value);
    
    if (id) {
        const index = products.findIndex(p => p.id === parseInt(id));
        if (index !== -1) {
            products[index] = { ...products[index], name, price, stock };
            showNotification('Produk diperbarui', 'success');
        }
    } else {
        products.push({ id: nextProductId++, name, price, stock });
        showNotification('Produk ditambahkan', 'success');
    }
    
    saveData();
    renderStockTable();
    renderProductsCashier();
    if (document.getElementById('dashboardPage').classList.contains('active')) renderDashboard();
    document.getElementById('productModal').style.display = 'none';
}

// Delete product
function deleteProduct(id) {
    if (confirm('Hapus produk ini?')) {
        products = products.filter(p => p.id !== id);
        cart = cart.filter(item => item.id !== id);
        saveData();
        renderStockTable();
        renderProductsCashier();
        renderCart();
        if (document.getElementById('dashboardPage').classList.contains('active')) renderDashboard();
        showNotification('Produk dihapus', 'success');
    }
}

// Testimonials
function renderTestimonials() {
    const grid = document.getElementById('testimonialsGrid');
    if (!grid) return;
    
    if (testimonials.length === 0) {
        grid.innerHTML = '<div style="text-align: center; color: #a0a0b0; padding: 60px;">Belum ada testimoni. Jadilah yang pertama!</div>';
        return;
    }
    
    grid.innerHTML = testimonials.map(t => `
        <div class="testimonial-card">
            <div class="testimonial-header">
                <div class="testimonial-name">${escapeHtml(t.name)}</div>
                <div class="testimonial-rating">
                    ${'<i class="fas fa-star"></i>'.repeat(t.rating)}${'<i class="far fa-star"></i>'.repeat(5 - t.rating)}
                </div>
            </div>
            <div class="testimonial-message">"${escapeHtml(t.message)}"</div>
            <div class="testimonial-date">${new Date(t.date).toLocaleDateString('id-ID')}</div>
        </div>
    `).join('');
}

// Show testimonial modal
function showTestimonialModal() {
    document.getElementById('testimonialName').value = '';
    document.getElementById('testimonialMessage').value = '';
    document.getElementById('testimonialRating').value = '0';
    
    const stars = document.querySelectorAll('.rating-input i');
    stars.forEach(star => star.classList.remove('active'));
    
    document.getElementById('testimonialModal').style.display = 'block';
}

// Setup rating stars
function setupRatingStars() {
    const stars = document.querySelectorAll('.rating-input i');
    stars.forEach(star => {
        star.addEventListener('click', () => {
            const rating = parseInt(star.dataset.rating);
            document.getElementById('testimonialRating').value = rating;
            stars.forEach((s, index) => {
                if (index < rating) {
                    s.classList.add('active');
                    s.classList.remove('far');
                    s.classList.add('fas');
                } else {
                    s.classList.remove('active');
                    s.classList.remove('fas');
                    s.classList.add('far');
                }
            });
        });
    });
}

// Save testimonial
function saveTestimonial(event) {
    event.preventDefault();
    
    const name = document.getElementById('testimonialName').value;
    const rating = parseInt(document.getElementById('testimonialRating').value);
    const message = document.getElementById('testimonialMessage').value;
    
    if (rating === 0) {
        showNotification('Berikan rating dulu ya!', 'error');
        return;
    }
    
    testimonials.push({
        id: nextTestimonialId++,
        name: name,
        rating: rating,
        message: message,
        date: new Date().toISOString()
    });
    
    saveData();
    renderTestimonials();
    if (document.getElementById('dashboardPage').classList.contains('active')) renderDashboard();
    document.getElementById('testimonialModal').style.display = 'none';
    showNotification('Terima kasih atas testimoninya!', 'success');
}

// Helper functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i> ${message}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 14px 20px;
        background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#F59E0B'};
        color: white;
        border-radius: 16px;
        z-index: 1001;
        animation: slideInRight 0.2s ease;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.2s ease';
        setTimeout(() => notification.remove(), 200);
    }, 2000);
}

// Update date time
function updateDateTime() {
    const now = new Date();
    const dateTimeElement = document.getElementById('dateTime');
    if (dateTimeElement) {
        dateTimeElement.textContent = now.toLocaleDateString('id-ID') + ' ' + now.toLocaleTimeString('id-ID');
    }
}

// Search product
function setupSearch() {
    const searchInput = document.getElementById('searchProduct');
    if (searchInput) {
        searchInput.addEventListener('input', () => renderProductsCashier());
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initNavigation();
    renderDashboard();
    renderProductsCashier();
    renderCart();
    renderStockTable();
    renderTestimonials();
    setupSearch();
    setupRatingStars();
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    document.getElementById('addProductBtn')?.addEventListener('click', addProduct);
    document.getElementById('productForm')?.addEventListener('submit', saveProduct);
    document.getElementById('writeTestimonialBtn')?.addEventListener('click', showTestimonialModal);
    document.getElementById('testimonialForm')?.addEventListener('submit', saveTestimonial);
    document.getElementById('checkoutBtn')?.addEventListener('click', checkout);
    document.getElementById('clearCartBtn')?.addEventListener('click', clearCart);
    document.getElementById('processPaymentBtn')?.addEventListener('click', processPayment);
    document.getElementById('paymentAmount')?.addEventListener('input', calculateChange);
    document.getElementById('printReceiptBtn')?.addEventListener('click', printReceipt);
    
    // Close modals
    document.querySelectorAll('.close, .close-receipt').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(modal => modal.style.display = 'none');
        });
    });
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    document.getElementById('cancelPaymentBtn')?.addEventListener('click', () => {
        document.getElementById('checkoutModal').style.display = 'none';
    });
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(100%); }
    }
`;
document.head.appendChild(style);