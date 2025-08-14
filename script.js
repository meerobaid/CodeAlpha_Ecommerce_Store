document.addEventListener('DOMContentLoaded', () => {
    // --- STATE MANAGEMENT ---
    let products = []; 
    let cart = [];

    // --- DOM ELEMENTS ---
    const productGrid = document.getElementById('product-grid');
    const cartButton = document.getElementById('cart-button');
    const closeModalButton = document.getElementById('close-modal-button');
    const cartModal = document.getElementById('cart-modal');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartCount = document.getElementById('cart-count');
    const cartTotal = document.getElementById('cart-total');
    const checkoutButton = document.getElementById('checkout-button');
    const productDetailModal = document.getElementById('product-detail-modal');
    const closeDetailModalButton = document.getElementById('close-detail-modal-button');
    const productDetailContent = document.getElementById('product-detail-content');
    
    // Header links
    const loginLink = document.getElementById('login-link');
    const profileLink = document.getElementById('profile-link');
    const logoutButton = document.getElementById('logout-button');

    // --- FUNCTIONS ---

    /**
     * Checks login state and updates the UI accordingly.
     */
    function checkLoginState() {
        const token = localStorage.getItem('authToken');
        if (token) {
            loginLink.classList.add('hidden');
            profileLink.classList.remove('hidden');
            logoutButton.classList.remove('hidden');
        } else {
            loginLink.classList.remove('hidden');
            profileLink.classList.add('hidden');
            logoutButton.classList.add('hidden');
        }
    }

    /**
     * Fetches product data from the backend server.
     */
    async function fetchProducts() {
        try {
            const response = await fetch('http://localhost:3001/api/products');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            products = await response.json();
            renderProducts();
        } catch (error) {
            console.error("Could not fetch products:", error);
            productGrid.innerHTML = `<p class="text-red-500 text-center col-span-full">Failed to load products. Make sure the backend server is running.</p>`;
        }
    }

    /**
     * Renders all products to the main product grid.
     */
    function renderProducts() {
        if (!productGrid) return;
        productGrid.innerHTML = '';
        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card bg-white rounded-lg shadow-md overflow-hidden cursor-pointer';
            productCard.innerHTML = `
                <img src="${product.imageUrl}" alt="${product.name}" class="w-full h-64 object-cover product-image">
                <div class="p-4 flex flex-col h-full">
                    <h3 class="text-lg font-semibold text-gray-800 product-title">${product.name}</h3>
                    <p class="text-gray-600 mt-1 mb-4">$${product.price.toFixed(2)}</p>
                    <button class="add-to-cart-button w-full mt-auto bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700" data-id="${product.id}">Add to Cart</button>
                </div>`;
            productGrid.appendChild(productCard);
        });
    }
    
    function renderProductDetail(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        productDetailContent.innerHTML = `
            <div class="md:w-1/2"><img src="${product.imageUrl}" class="w-full h-auto rounded-lg shadow-md"></div>
            <div class="md:w-1/2 flex flex-col justify-center"><h2 class="text-3xl font-bold">${product.name}</h2><p class="text-2xl text-gray-700 my-4">$${product.price.toFixed(2)}</p><p class="text-gray-600">${product.description}</p><button class="add-to-cart-button w-full mt-6 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700" data-id="${product.id}">Add to Cart</button></div>`;
        productDetailModal.classList.remove('hidden');
    }

    function addToCart(productId) {
        const product = products.find(p => p.id === productId);
        const cartItem = cart.find(item => item.id === productId);
        if (cartItem) { cartItem.quantity++; } else { cart.push({ ...product, quantity: 1 }); }
        updateCart();
    }
    
    function removeFromCart(productId) {
        cart = cart.filter(item => item.id !== productId);
        updateCart();
    }

    function updateCart() {
        renderCartItems();
        updateCartCount();
        updateCartTotal();
    }

    function renderCartItems() {
        cartItemsContainer.innerHTML = '';
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p id="empty-cart-message" class="text-gray-500">Your cart is empty.</p>';
        } else {
            cart.forEach(item => {
                const cartItemElement = document.createElement('div');
                cartItemElement.className = 'flex justify-between items-center p-2 border-b';
                cartItemElement.innerHTML = `
                    <div class="flex items-center"><img src="${item.imageUrl}" alt="${item.name}" class="w-16 h-16 object-cover rounded-md mr-4"><div><p class="font-semibold">${item.name}</p><p class="text-sm text-gray-500">$${item.price.toFixed(2)} x ${item.quantity}</p></div></div>
                    <div><p class="font-semibold">$${(item.price * item.quantity).toFixed(2)}</p><button class="remove-from-cart-button text-red-500 hover:text-red-700 text-sm" data-id="${item.id}">Remove</button></div>`;
                cartItemsContainer.appendChild(cartItemElement);
            });
        }
    }

    function updateCartCount() {
        cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    function updateCartTotal() {
        cartTotal.textContent = `$${cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}`;
    }

    // --- EVENT LISTENERS ---
    cartButton.addEventListener('click', () => cartModal.classList.remove('hidden'));
    closeModalButton.addEventListener('click', () => cartModal.classList.add('hidden'));
    closeDetailModalButton.addEventListener('click', () => productDetailModal.classList.add('hidden'));
    cartModal.addEventListener('click', (e) => { if (e.target === cartModal) cartModal.classList.add('hidden'); });
    productDetailModal.addEventListener('click', (e) => { if (e.target === productDetailModal) productDetailModal.classList.add('hidden'); });

    productGrid.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart-button')) {
            addToCart(parseInt(e.target.dataset.id));
        } else if (e.target.closest('.product-card')) {
            const button = e.target.closest('.product-card').querySelector('.add-to-cart-button');
            if (button) renderProductDetail(parseInt(button.dataset.id));
        }
    });

    productDetailContent.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart-button')) {
            addToCart(parseInt(e.target.dataset.id));
            productDetailModal.classList.add('hidden');
        }
    });
    
    cartItemsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-from-cart-button')) {
            removeFromCart(parseInt(e.target.dataset.id));
        }
    });

    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('authToken');
        checkLoginState();
    });

    checkoutButton.addEventListener('click', async () => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            alert('You must be logged in to place an order.');
            window.location.href = 'login.html';
            return;
        }
        if (cart.length === 0) {
            alert('Your cart is empty.');
            return;
        }
        try {
            const res = await fetch('http://localhost:3001/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ cart: cart })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to place order.');
            alert('Order placed successfully!');
            cart = [];
            updateCart();
            cartModal.classList.add('hidden');
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    });

    // --- INITIALIZATION ---
    checkLoginState();
    fetchProducts();
    updateCart();
});
