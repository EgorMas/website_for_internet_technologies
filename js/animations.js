const Animations = {
    _cardNavBound: false,

    init() {
        document.documentElement.classList.add('js');

        this.initScrollReveal();
        this.initCardNavigation();
    },

    initScrollReveal() {
        const items = document.querySelectorAll('.reveal:not(.reveal--visible)');
        if (items.length === 0) return;

        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal--visible');
                    entry.target.style.transform = 'none';
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        items.forEach(i => observer.observe(i));
    },

    initCardNavigation() {
        if (this._cardNavBound) return;
        this._cardNavBound = true;

        document.addEventListener('click', e => {
            const card = e.target.closest('.gallery-item');
            if (!card) return;

            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button === 1) {
                return;
            }

            const href = card.getAttribute('href');
            if (!href) return;

            e.preventDefault();
            card.style.transition = 'transform 0.35s ease, opacity 0.35s ease';
            card.style.transform = 'scale(0.95)';
            card.style.opacity = '0';
            document.body.style.transition = 'opacity 0.35s ease';
            document.body.style.opacity = '0';
            setTimeout(() => { window.location.href = href; }, 350);
        });
    }
};

window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        document.body.style.opacity = '1';
        document.querySelectorAll('.gallery-item').forEach(card => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
        });
    }
});

document.addEventListener('DOMContentLoaded', () => Animations.init());