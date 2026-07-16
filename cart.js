// Shopping Cart Logic
let cart = JSON.parse(localStorage.getItem('centra_cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const cartIcon = document.querySelector('.cart-icon');
    const countBadge = document.querySelector('.cart-count');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    const closeCartBtn = document.querySelector('.close-cart');
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartTotalAmount = document.getElementById('cartTotalAmount');
    
    // Checkout DOM Elements
    const checkoutSummary = document.getElementById('checkoutSummary');
    const checkoutTotal = document.getElementById('checkoutTotal');

    // Initialize Cart
    updateCartUI();

    // Toggle Cart Sidebar
    if (cartIcon && cartSidebar && cartOverlay && closeCartBtn) {
        cartIcon.addEventListener('click', () => {
            cartSidebar.classList.add('open');
            cartOverlay.classList.add('show');
        });

        closeCartBtn.addEventListener('click', closeCart);
        cartOverlay.addEventListener('click', closeCart);
    }

    function closeCart() {
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('show');
    }

    // Add to Cart Buttons
    const addToCartBtns = document.querySelectorAll('.add-to-cart');
    
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const card = e.target.closest('.product-card');
            
            const product = {
                id: card.getAttribute('data-id'),
                title: card.querySelector('.product-title').innerText,
                price: parseFloat(card.querySelector('.product-price').innerText.replace('$', '').replace(',', '')),
                image: card.querySelector('.product-img').src,
                quantity: 1
            };

            addToCart(product);
            
            // Show Feedback
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i> Added';
            btn.classList.add('btn-primary');
            btn.classList.remove('btn-outline');
            
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.classList.remove('btn-primary');
                btn.classList.add('btn-outline');
            }, 2000);
        });
    });

    function addToCart(product) {
        const existingProductIndex = cart.findIndex(item => item.id === product.id);
        
        if (existingProductIndex > -1) {
            cart[existingProductIndex].quantity += 1;
        } else {
            cart.push(product);
        }
        
        saveCart();
        updateCartUI();
        
        // Open sidebar slightly to show added
        if(cartSidebar) {
            cartSidebar.classList.add('open');
            cartOverlay.classList.add('show');
        }
    }

    function saveCart() {
        localStorage.setItem('centra_cart', JSON.stringify(cart));
    }

    function updateCartUI() {
        // Update counts
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        if (countBadge) {
            countBadge.innerText = totalItems;
            if (totalItems === 0) {
                countBadge.style.display = 'none';
            } else {
                countBadge.style.display = 'flex';
            }
        }

        // Calculate Total
        const totalPrice = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        
        if (cartTotalAmount) {
            cartTotalAmount.innerText = `$${totalPrice.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
        }

        if (checkoutTotal) {
            checkoutTotal.innerText = `$${totalPrice.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
        }

        // Update Cart Items List
        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = '';

            if (cart.length === 0) {
                cartItemsContainer.innerHTML = '<div class="empty-cart-msg"><i class="fas fa-shopping-cart fa-3x mb-4" style="color:var(--border)"></i><p>Your cart is empty</p></div>';
            } else {
                cart.forEach(item => {
                    const itemHTML = `
                        <div class="cart-item" data-id="${item.id}">
                            <img src="${item.image}" alt="${item.title}" class="cart-item-img">
                            <div class="cart-item-info">
                                <div class="cart-item-title">${item.title}</div>
                                <div class="cart-item-price">$${item.price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                                <div class="cart-item-controls">
                                    <button class="qty-btn minus"><i class="fas fa-minus"></i></button>
                                    <input type="number" class="qty-input" value="${item.quantity}" min="1" readonly>
                                    <button class="qty-btn plus"><i class="fas fa-plus"></i></button>
                                    <button class="remove-item"><i class="fas fa-trash-alt"></i></button>
                                </div>
                            </div>
                        </div>
                    `;
                    cartItemsContainer.innerHTML += itemHTML;
                });

                // Attach events to new elements
                attachCartEvents();
            }
        }

        // Update Checkout Summary
        if (checkoutSummary) {
            renderCheckoutSummary();
        }
    }

    function attachCartEvents() {
        // Increase Qty
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.closest('.cart-item').getAttribute('data-id');
                const item = cart.find(i => i.id === id);
                item.quantity += 1;
                saveCart();
                updateCartUI();
            });
        });

        // Decrease Qty
        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.closest('.cart-item').getAttribute('data-id');
                const item = cart.find(i => i.id === id);
                if (item.quantity > 1) {
                    item.quantity -= 1;
                    saveCart();
                    updateCartUI();
                }
            });
        });

        // Remove Item
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.closest('.cart-item').getAttribute('data-id');
                cart = cart.filter(i => i.id !== id);
                saveCart();
                updateCartUI();
            });
        });
    }

    function renderCheckoutSummary() {
        checkoutSummary.innerHTML = '';
        if (cart.length === 0) {
            checkoutSummary.innerHTML = '<p>Your cart is empty. Please add items before checking out.</p>';
            return;
        }

        cart.forEach(item => {
            const itemHTML = `
                <div class="summary-row">
                    <span>${item.title} x${item.quantity}</span>
                    <span>$${(item.price * item.quantity).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                </div>
            `;
            checkoutSummary.innerHTML += itemHTML;
        });
    }

    // Payment Method Selection
    const paymentMethods = document.querySelectorAll('.payment-method');
    paymentMethods.forEach(method => {
        method.addEventListener('click', () => {
            paymentMethods.forEach(m => m.classList.remove('active'));
            method.classList.add('active');
        });
    });

    // Handle Checkout Form Submission
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (cart.length === 0) {
                alert('Your cart is empty!');
                return;
            }
            alert('Order placed successfully! Thank you for choosing CENTRA.');
            cart = [];
            saveCart();
            window.location.href = 'index.html';
        });
    }
});
