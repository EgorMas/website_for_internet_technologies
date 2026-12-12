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