const Auth = {
    async init() {
        if (!App.userReady) {
            await new Promise(resolve => {
                const t = setInterval(() => {
                    if (App.userReady) { clearInterval(t); resolve(); }
                }, 50);
            });
        }

        if (App.user) {
            const returnTo = sessionStorage.getItem('returnTo');
            window.location.href = returnTo || 'profile.html';
            return;
        }

        const loginForm = document.getElementById('form-login');
        const registerForm = document.getElementById('form-register');
        if (loginForm) loginForm.addEventListener('submit', e => this.login(e));
        if (registerForm) registerForm.addEventListener('submit', e => this.register(e));
        this.initTabs();
    },

    initTabs() {
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.auth-panel').forEach(p => p.classList.remove('active'));
                tab.classList.add('active');
                document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
            });
        });
    },

    async register(e) {
        e.preventDefault();
        const name = e.target.name.value.trim();
        const email = e.target.email.value.trim().toLowerCase();
        const password = e.target.password.value;
        const passwordConfirm = e.target.password_confirm.value;
        const error = document.getElementById('reg-error');

        if (name.length < 2) {
            error.textContent = 'Введите имя (минимум 2 символа)';
            showToast(error.textContent, 'error');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            error.textContent = 'Некорректный email';
            showToast(error.textContent, 'error');
            return;
        }
        if (password !== password.trim()) {
            error.textContent = 'Пароль не должен начинаться или заканчиваться пробелом';
            showToast(error.textContent, 'error');
            return;
        }
        if (password.length < 6) {
            error.textContent = 'Пароль минимум 6 символов';
            showToast(error.textContent, 'error');
            return;
        }
        if (password.trim() === '') {
            error.textContent = 'Пароль не может состоять только из пробелов';
            showToast(error.textContent, 'error');
            return;
        }
        if (password !== passwordConfirm) {
            error.textContent = 'Пароли не совпадают';
            showToast(error.textContent, 'error');
            return;
        }

        try {
            const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ name, email, password })
            });
            const data = await res.json();

            if (!res.ok) {
                error.textContent = data.error || 'Ошибка регистрации';
                showToast(error.textContent, 'error');
                return;
            }

            error.textContent = '';
            App.setUser(data.user);
            await this.restoreGuestCart();

            const returnTo = sessionStorage.getItem('returnTo') || 'profile.html';
            sessionStorage.removeItem('returnTo');

            showToast(`Добро пожаловать, ${data.user.name}!`, 'success');
            setTimeout(() => { window.location.href = returnTo; }, 800);
        } catch (err) {
            error.textContent = 'Ошибка соединения с сервером';
            showToast(error.textContent, 'error');
        }
    },

    async login(e) {
        e.preventDefault();
        const email = e.target.email.value.trim().toLowerCase();
        const password = e.target.password.value;
        const error = document.getElementById('login-error');

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            error.textContent = 'Некорректный email';
            showToast(error.textContent, 'error');
            return;
        }

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (!res.ok) {
                error.textContent = data.error || 'Неверный email или пароль';
                showToast(error.textContent, 'error');
                return;
            }

            error.textContent = '';
            App.setUser(data.user);
            await this.restoreGuestCart();

            const returnTo = sessionStorage.getItem('returnTo') || 'profile.html';
            sessionStorage.removeItem('returnTo');

            showToast(`С возвращением, ${data.user.name}!`, 'success');
            setTimeout(() => { window.location.href = returnTo; }, 800);
        } catch (err) {
            error.textContent = 'Ошибка соединения с сервером';
            showToast(error.textContent, 'error');
        }
    },

    async restoreGuestCart() {
        const raw = sessionStorage.getItem('guestCart');
        if (!raw) return;

        let items;
        try {
            items = JSON.parse(raw);
        } catch (e) {
            items = [];
        }
        sessionStorage.removeItem('guestCart');

        if (!Array.isArray(items) || items.length === 0) return;

        for (const item of items) {
            try {
                await fetch('/api/cart', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify({ id: item.id, qty: item.qty })
                });
            } catch (err) {
                // молча пропускаем, чтобы не блокировать переход
            }
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Auth.init();
});