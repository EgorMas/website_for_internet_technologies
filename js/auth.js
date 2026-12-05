const Auth = {
    init() {
        if (App.user) {
            window.location.href = 'profile.html';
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
        if (!/^\S+@\S+\.\S+$/.test(email)) {
            error.textContent = 'Некорректный email';
            showToast(error.textContent, 'error');
            return;
        }
        if (password.length < 4) {
            error.textContent = 'Пароль минимум 4 символа';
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
            showToast(`Добро пожаловать, ${data.user.name}!`, 'success');
            setTimeout(() => { window.location.href = 'profile.html'; }, 800);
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
            showToast(`С возвращением, ${data.user.name}!`, 'success');
            setTimeout(() => { window.location.href = 'profile.html'; }, 800);
        } catch (err) {
            error.textContent = 'Ошибка соединения с сервером';
            showToast(error.textContent, 'error');
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => Auth.init(), 100);
});