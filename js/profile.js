const Profile = {
    async init() {
        if (!App.userReady) {
            await new Promise(resolve => {
                const t = setInterval(() => {
                    if (App.userReady) { clearInterval(t); resolve(); }
                }, 50);
            });
        }

        if (!App.user) {
            window.location.href = 'auth.html';
            return;
        }

        const nameEl = document.getElementById('profile-name');
        const emailEl = document.getElementById('profile-email');
        if (nameEl) nameEl.textContent = App.user.name;
        if (emailEl) emailEl.textContent = App.user.email;

        this.initChangePasswordForm();
        await this.loadOrders();
    },

    initChangePasswordForm() {
        const form = document.getElementById('form-change-password');
        if (!form) return;

        form.addEventListener('submit', async e => {
            e.preventDefault();
            const oldPassword = form.old_password.value;
            const newPassword = form.new_password.value;
            const newPasswordConfirm = form.new_password_confirm.value;
            const error = document.getElementById('password-error');

            error.textContent = '';

            if (newPassword !== newPassword.trim()) {
                error.textContent = 'Пароль не должен начинаться или заканчиваться пробелом';
                showToast(error.textContent, 'error');
                return;
            }
            if (newPassword.length < 6) {
                error.textContent = 'Пароль минимум 6 символов';
                showToast(error.textContent, 'error');
                return;
            }
            if (newPassword.trim() === '') {
                error.textContent = 'Пароль не может состоять только из пробелов';
                showToast(error.textContent, 'error');
                return;
            }
            if (newPassword !== newPasswordConfirm) {
                error.textContent = 'Пароли не совпадают';
                showToast(error.textContent, 'error');
                return;
            }
            if (oldPassword === newPassword) {
                error.textContent = 'Новый пароль не должен совпадать со старым';
                showToast(error.textContent, 'error');
                return;
            }

            try {
                const res = await fetch('/api/change_password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify({
                        old_password: oldPassword,
                        new_password: newPassword,
                        new_password_confirm: newPasswordConfirm
                    })
                });
                const data = await res.json();

                if (!res.ok) {
                    error.textContent = data.error || 'Ошибка смены пароля';
                    showToast(error.textContent, 'error');
                    return;
                }

                form.reset();
                showToast('Пароль успешно изменен', 'success');
            } catch (err) {
                error.textContent = 'Ошибка соединения с сервером';
                showToast(error.textContent, 'error');
            }
        });
    },

    getStatusText(status) {
        const map = {
            'accepted': 'Принят',
            'cooking': 'Готовится',
            'delivering': 'В пути',
            'delivered': 'Доставлен'
        };
        return map[status] || status;
    },

    getStatusColor(status) {
        const map = {
            'accepted': '#3498db',
            'cooking': '#f1c40f',
            'delivering': '#e67e22',
            'delivered': '#27ae60'
        };
        return map[status] || '#888';
    },

    async loadOrders() {
        const container = document.getElementById('orders-list');
        if (!container) return;

        try {
            const res = await fetch('/api/orders', { credentials: 'same-origin' });
            if (!res.ok) throw new Error('Ошибка загрузки');
            const data = await res.json();

            if (!data.orders || data.orders.length === 0) {
                container.innerHTML = '<p style="text-align: center; color: #888;">У вас пока нет заказов.</p>';
                return;
            }

            container.innerHTML = data.orders.map(order => {
                const date = new Date(order.created_at + 'Z');
                const formattedDate = date.toLocaleString('ru-RU', {
                    year: 'numeric', month: 'long', day: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                });
                const statusText = this.getStatusText(order.status);
                const statusColor = this.getStatusColor(order.status);

                return `
                    <div class="order-card" onclick="Profile.showOrder(${order.id})" style="cursor: pointer; border-bottom: 1px solid #eee; padding: 15px 0;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                            <b>Заказ №${order.id}</b>
                            <b style="color: #e67e22;">${order.total} руб.</b>
                        </div>
                        <div style="font-size: 14px; color: #666; margin-bottom: 5px;">
                            ${formattedDate}
                        </div>
                        <div style="font-size: 14px; color: #2c3e50; margin-bottom: 5px;">
                            ${order.address}
                        </div>
                        <div style="font-size: 14px; font-weight: bold; color: ${statusColor};">
                            Статус: ${statusText}
                        </div>
                    </div>
                `;
            }).join('');

        } catch (err) {
            container.innerHTML = '<p style="text-align: center; color: #e74c3c;">Не удалось загрузить заказы.</p>';
        }
    },

    async showOrder(orderId) {
        const modal = document.getElementById('order-modal');
        const title = document.getElementById('order-modal-title');
        const body = document.getElementById('order-modal-body');
        if (!modal || !title || !body) return;

        title.textContent = `Заказ №${orderId}`;
        body.innerHTML = 'Загрузка...';
        modal.classList.add('active');

        try {
            const res = await fetch(`/api/orders/${orderId}`, { credentials: 'same-origin' });
            if (!res.ok) throw new Error('Не найден');
            const data = await res.json();
            const order = data.order;

            const date = new Date(order.created_at + 'Z');
            const formattedDate = date.toLocaleString('ru-RU', {
                year: 'numeric', month: 'long', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
            const statusText = this.getStatusText(order.status);
            const statusColor = this.getStatusColor(order.status);

            let itemsHtml = order.items.map(item => {
                const product = products[item.id];
                const name = product ? product.title : item.id;
                return `<div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #eee; padding: 5px 0;">
                    <span>${name} x${item.qty}</span>
                    <span>${item.price * item.qty} руб.</span>
                </div>`;
            }).join('');

            body.innerHTML = `
                <p style="margin-bottom: 10px;"><b>Дата:</b> ${formattedDate}</p>
                <p style="margin-bottom: 10px;"><b>Статус:</b> <span style="color: ${statusColor}; font-weight: bold;">${statusText}</span></p>
                <p style="margin-bottom: 10px;"><b>Адрес:</b> ${order.address}</p>
                <p style="margin-bottom: 10px;"><b>Телефон:</b> ${order.phone}</p>
                ${order.comment ? `<p style="margin-bottom: 10px;"><b>Комментарий:</b> ${order.comment}</p>` : ''}
                <div style="margin-top: 15px; margin-bottom: 10px;">
                    <b>Состав:</b>
                    <div style="margin-top: 5px; font-size: 14px;">${itemsHtml}</div>
                </div>
                <div style="text-align: right; font-size: 18px; font-weight: bold; color: #e67e22; margin-top: 10px;">
                    Итого: ${order.total} руб.
                </div>
            `;
        } catch (err) {
            body.innerHTML = '<p style="color: #e74c3c;">Не удалось загрузить детали заказа.</p>';
        }
    },

    closeOrderModal() {
        const modal = document.getElementById('order-modal');
        if (modal) modal.classList.remove('active');
    },

    deleteAccount() {
        const modal = document.getElementById('delete-modal');
        if (modal) modal.classList.add('active');
    },

    closeModal() {
        const modal = document.getElementById('delete-modal');
        if (modal) modal.classList.remove('active');
    },

    async confirmDelete() {
        this.closeModal();
        try {
            const res = await fetch('/api/delete_account', {
                method: 'POST',
                credentials: 'same-origin'
            });
            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || 'Ошибка удаления аккаунта', 'error');
                return;
            }

            App.setUser(null);
            Cart.clear();
            showToast('Аккаунт успешно удален', 'success');
            setTimeout(() => { window.location.href = 'index.html'; }, 1500);
        } catch (err) {
            showToast('Ошибка соединения с сервером', 'error');
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Profile.init();
});