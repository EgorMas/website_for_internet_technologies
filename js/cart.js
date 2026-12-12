const Cart = {
    items: [],

    init() {
        this.renderBadge();
        this.renderCart();
        this.initAddButtons();
        this.initOrderForm();

        this.waitForUser().then(() => this.syncFromServer());
    },

    waitForUser() {
        return new Promise(resolve => {
            if (App.userReady) return resolve();
            const check = setInterval(() => {
                if (App.userReady) {
                    clearInterval(check);
                    resolve();
                }
            }, 50);
        });
    },

    async syncFromServer() {
        if (!App.user) {
            const raw = sessionStorage.getItem('guestCart');
            if (raw) {
                try {
                    this.items = JSON.parse(raw);
                } catch (e) {
                    this.items = [];
                }
            } else {
                this.items = [];
            }
            this.renderBadge();
            this.renderCart();
            return;
        }

        try {
            const res = await fetch('/api/cart', {
                credentials: 'same-origin',
                headers: { 'Accept': 'application/json' }
            });
            if (res.ok) {
                const data = await res.json();
                this.items = data.cart.map(item => {
                    const p = products[item.id];
                    return p ? { id: item.id, title: p.title, price: p.price, qty: item.qty } : null;
                }).filter(Boolean);
                this.renderBadge();
                this.renderCart();
            }
        } catch (err) {
            console.error('Cart sync error:', err);
        }
    },

    async add(productId, qty = 1) {
        const product = products[productId];
        if (!product) return;

        const existing = this.items.find(i => i.id === productId);
        const oldQty = existing ? existing.qty : 0;
        if (existing) existing.qty += qty;
        else this.items.push({ id: productId, title: product.title, price: product.price, qty: qty });
        this.renderBadge();
        this.renderCart();

        if (!App.user) {
            sessionStorage.setItem('guestCart', JSON.stringify(this.items));
            showToast(`«${product.title}» добавлен в корзину`, 'success');
            return;
        }

        try {
            const res = await fetch('/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ id: productId, qty: oldQty + qty })
            });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || 'Ошибка сервера');
            }
        } catch (err) {
            console.error('Ошибка добавления в корзину:', err);
            showToast('Ошибка синхронизации корзины', 'error');
            this.syncFromServer();
            return;
        }
        showToast(`«${product.title}» добавлен в корзину`, 'success');
    },

    async remove(productId) {
        this.items = this.items.filter(i => i.id !== productId);
        this.renderBadge();
        this.renderCart();

        if (!App.user) {
            sessionStorage.setItem('guestCart', JSON.stringify(this.items));
            return;
        }

        try {
            await fetch('/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ id: productId, qty: 0 })
            });
        } catch (err) {
            this.syncFromServer();
        }
    },

    async changeQty(productId, delta) {
        const item = this.items.find(i => i.id === productId);
        if (!item) return;

        const newQty = item.qty + delta;
        if (newQty <= 0) return this.remove(productId);

        item.qty = newQty;
        this.renderBadge();
        this.renderCart();

        if (!App.user) {
            sessionStorage.setItem('guestCart', JSON.stringify(this.items));
            return;
        }

        try {
            await fetch('/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ id: productId, qty: newQty })
            });
        } catch (err) {
            this.syncFromServer();
        }
    },

    clear() {
        this.items = [];
        this.renderBadge();
        this.renderCart();

        if (!App.user) {
            sessionStorage.removeItem('guestCart');
            return;
        }
        fetch('/api/cart/clear', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    },

    total() {
        return this.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    },

    count() {
        return this.items.reduce((sum, i) => sum + i.qty, 0);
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
        if (this._addButtonsBound) return;
        this._addButtonsBound = true;

        document.addEventListener('click', e => {
            const btn = e.target.closest('[data-add-to-cart]');
            if (!btn) return;
            e.preventDefault();

            const id = btn.dataset.addToCart;
            if (!id) return;
            if (!Object.prototype.hasOwnProperty.call(products, id)) {
                showToast('Такого блюда нет в меню', 'error');
                return;
            }
            if (!App.userReady) {
                showToast('Проверяем вход, подождите...', 'info');
                return;
            }

            const qtyInput = document.getElementById('qty-input');
            let qty = 1;
            if (qtyInput) qty = parseInt(qtyInput.value) || 1;

            this.add(id, qty);
        });
    },

    initOrderForm() {
        const form = document.getElementById('form-order');
        if (!form) return;

        let submitting = false;
        form.addEventListener('submit', async e => {
            e.preventDefault();
            if (submitting) return;
            if (this.items.length === 0) {
                showToast('Корзина пуста', 'info');
                return;
            }

            const address = form.address.value.trim();
            const phone = form.phone.value.trim();
            const comment = form.comment ? form.comment.value.trim() : '';

            if (address.length < 5) {
                showToast('Заполните корректно адрес', 'error');
                return;
            }
            if (!/^[\d\s\+\-\(\)]{6,20}$/.test(phone) || (phone.match(/\d/g) || []).length < 6) {
                showToast('Телефон должен содержать только цифры и символы + - ( ), минимум 6 цифр', 'error');
                return;
            }
            if (comment.length > 1000) {
                showToast('Комментарий слишком длинный (максимум 1000 символов)', 'error');
                return;
            }
            if (!App.userReady) {
                showToast('Проверяем вход, подождите...', 'info');
                return;
            }
            if (!App.user) {
                showToast('Войдите, чтобы оформить заказ', 'info');
                sessionStorage.setItem('returnTo', 'cart.html');
                sessionStorage.setItem('guestCart', JSON.stringify(this.items));
                setTimeout(() => { window.location.href = 'auth.html'; }, 800);
                return;
            }

            submitting = true;
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.dataset.originalText = submitBtn.textContent;
                submitBtn.textContent = 'Оформляем...';
            }

            try {
                const payload = {
                    address, phone, comment,
                    items: this.items.map(i => ({ id: i.id, qty: i.qty }))
                };

                const res = await fetch('/api/order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify(payload)
                });
                const data = await res.json();

                if (!res.ok) {
                    showToast(data.error || 'Ошибка оформления заказа', 'error');
                    return;
                }

                showToast(`Заказ на ${data.total} руб. принят!`, 'success');
                this.items = [];
                this.renderBadge();
                this.renderCart();
                form.reset();
                setTimeout(() => { window.location.href = 'index.html'; }, 1500);
            } catch (err) {
                showToast('Ошибка соединения с сервером', 'error');
            } finally {
                submitting = false;
                if (submitBtn) {
                    submitBtn.disabled = false;
                    if (submitBtn.dataset.originalText) {
                        submitBtn.textContent = submitBtn.dataset.originalText;
                    }
                }
            }
        });
    }
};

document.addEventListener('DOMContentLoaded', () => Cart.init());