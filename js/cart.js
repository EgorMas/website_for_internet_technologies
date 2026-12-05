const Cart = {
    items: JSON.parse(localStorage.getItem('cart') || '[]'),

    init() {
        this.renderBadge();
        this.renderCart();
        this.initAddButtons();
        this.initOrderForm();
    },

    add(productId, qty = 1) {
        const product = products[productId];
        if (!product) return;
        const existing = this.items.find(i => i.id === productId);
        if (existing) existing.qty += qty;
        else this.items.push({ id: productId, title: product.title, price: product.price, qty: qty });
        this.save();
        showToast(`«${product.title}» x${qty} добавлен в корзину`, 'success');
    },

    remove(productId) {
        this.items = this.items.filter(i => i.id !== productId);
        this.save();
    },

    changeQty(productId, delta) {
        const item = this.items.find(i => i.id === productId);
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) this.remove(productId);
        else this.save();
    },

    clear() {
        this.items = [];
        this.save();
    },

    total() {
        return this.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    },

    count() {
        return this.items.reduce((sum, i) => sum + i.qty, 0);
    },

    save() {
        localStorage.setItem('cart', JSON.stringify(this.items));
        this.renderBadge();
        this.renderCart();
    },

    renderBadge() {
        const badge = document.getElementById('cart-badge');
        if (!badge) return;
        const c = this.count();
        badge.textContent = c;
        badge.style.display = c > 0 ? 'inline-flex' : 'none';
    },

    renderCart() {
        const container = document.getElementById('cart-items');
        if (!container) return;

        if (this.items.length === 0) {
            container.innerHTML = '<p class="cart-empty">Корзина пуста</p>';
            const t = document.getElementById('cart-total');
            if (t) t.textContent = '0 руб.';
            return;
        }

        container.innerHTML = this.items.map(i => `
            <div class="cart-row">
                <div class="cart-row-info">
                    <b>${i.title}</b>
                    <span>${i.price} руб. x ${i.qty}</span>
                </div>
                <div class="cart-row-actions">
                    <button onclick="Cart.changeQty('${i.id}', -1)">-</button>
                    <button onclick="Cart.changeQty('${i.id}', 1)">+</button>
                    <button class="cart-remove" onclick="Cart.remove('${i.id}')">Удалить</button>
                </div>
            </div>
        `).join('');

        const t = document.getElementById('cart-total');
        if (t) t.textContent = this.total() + ' руб.';
    },

    initAddButtons() {
        document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
            btn.addEventListener('click', e => {
                e.preventDefault();
                const id = btn.dataset.addToCart;
                if (!id) return;
                if (!App.user) {
                    showToast('Войдите, чтобы оформить заказ', 'info');
                    setTimeout(() => { window.location.href = 'auth.html'; }, 800);
                    return;
                }

                const qtyInput = document.getElementById('qty-input');
                let qty = 1;
                if (qtyInput) {
                    qty = parseInt(qtyInput.value) || 1;
                }

                this.add(id, qty);
            });
        });
    },

    initOrderForm() {
        const form = document.getElementById('form-order');
        if (!form) return;

        form.addEventListener('submit', async e => {
            e.preventDefault();
            if (this.items.length === 0) {
                showToast('Корзина пуста', 'info');
                return;
            }

            const address = form.address.value.trim();
            const phone = form.phone.value.trim();

            if (address.length < 5 || phone.length < 6) {
                showToast('Заполните адрес и телефон', 'error');
                return;
            }

            if (!App.user) {
                showToast('Войдите, чтобы оформить заказ', 'info');
                setTimeout(() => { window.location.href = 'auth.html'; }, 800);
                return;
            }

            try {
                const res = await fetch('/api/order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify({
                        address,
                        phone,
                        total: this.total()
                    })
                });
                const data = await res.json();

                if (!res.ok) {
                    showToast(data.error || 'Ошибка оформления заказа', 'error');
                    return;
                }

                showToast(`Заказ на ${this.total()} руб. принят! Перезвоним по номеру ${phone}`, 'success');
                this.clear();
                form.reset();
                setTimeout(() => { window.location.href = 'index.html'; }, 1500);
            } catch (err) {
                showToast('Ошибка соединения с сервером', 'error');
            }
        });
    }
};

document.addEventListener('DOMContentLoaded', () => Cart.init());