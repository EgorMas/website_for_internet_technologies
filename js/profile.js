const Profile = {
    async init() {
        await this.loadUser();

        if (!App.user) {
            window.location.href = 'auth.html';
            return;
        }

        const nameEl = document.getElementById('profile-name');
        const emailEl = document.getElementById('profile-email');
        if (nameEl) nameEl.textContent = App.user.name;
        if (emailEl) emailEl.textContent = App.user.email;
    },

    async loadUser() {
        try {
            const res = await fetch('/api/me', { credentials: 'same-origin' });
            const data = await res.json();
            App.user = data.user || null;
            App.renderUserBlock();
        } catch (err) {
            App.user = null;
        }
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
    setTimeout(() => Profile.init(), 100);
});