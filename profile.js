document.addEventListener('DOMContentLoaded', async () => {
    const orderHistoryContainer = document.getElementById('order-history-container');
    const loadingMessage = document.getElementById('loading-message');
    const token = localStorage.getItem('authToken');

    if (!token) {
        // If the user is not logged in, redirect them to the login page
        window.location.href = 'login.html';
        return;
    }

    try {
        const res = await fetch('http://localhost:3001/api/my-orders', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            // If token is invalid or expired, server will send 401/403
            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem('authToken');
                window.location.href = 'login.html';
            }
            throw new Error('Could not fetch order history.');
        }

        const orders = await res.json();
        loadingMessage.classList.add('hidden'); // Hide loading message

        if (orders.length === 0) {
            orderHistoryContainer.innerHTML = '<p>You have not placed any orders yet.</p>';
            return;
        }

        // Render each order
        orders.forEach(order => {
            const orderCard = document.createElement('div');
            orderCard.className = 'bg-white rounded-lg shadow-md p-6';

            const orderDate = new Date(order.createdAt).toLocaleDateString();
            let itemsHtml = '<ul class="list-disc list-inside mt-2 space-y-1">';
            
            order.OrderItems.forEach(item => {
                itemsHtml += `<li>${item.quantity} x ${item.Product.name} at $${item.price.toFixed(2)} each</li>`;
            });
            itemsHtml += '</ul>';

            orderCard.innerHTML = `
                <div class="flex justify-between items-center">
                    <h2 class="text-lg font-semibold">Order #${order.id}</h2>
                    <p class="text-gray-600">${orderDate}</p>
                </div>
                <div class="mt-4">
                    <p class="font-semibold">Items:</p>
                    ${itemsHtml}
                </div>
                <div class="text-right font-bold text-lg mt-4">
                    Total: $${order.total.toFixed(2)}
                </div>
            `;
            orderHistoryContainer.appendChild(orderCard);
        });

    } catch (error) {
        loadingMessage.textContent = `Error: ${error.message}`;
        console.error(error);
    }
});
