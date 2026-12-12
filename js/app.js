const App = {
    user: null,
    allProducts: [],
    filteredProducts: [],
    displayedCount: 0,
    itemsPerBatch: 6,
    observer: null,

    async init() {
        this.user = null;
        this.userReady = false;
        this.renderUserBlock();

        await this.loadUser();

        this.renderRestaurantInfo();
        this.initSmoothScroll();
        this.loadProducts();
        this.initMenuFilters();
        this.initInfiniteScroll();
        this.renderGallery(true);
        this.renderRandomMeal();
    },

    async loadUser() {
        try {
            const res = await fetch('/api/me', { credentials: 'same-origin' });
            if (!res.ok) {
                return;
            }
            const data = await res.json();
            this.setUser(data.user || null);
        } catch (err) {
            return;
        } finally {
            this.userReady = true;
        }
    },

    renderUserBlock() {
        const box = document.getElementById('user-box');
        if (!box) return;
        if (this.user) {
            box.innerHTML = `<a href="profile.html" class="btn-auth">Профиль</a>`;
        } else {
            box.innerHTML = `<a href="auth.html" class="btn-auth">Войти</a>`;
        }
    },

    async logout() {
        let ok = false;
        try {
            const res = await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' });
            ok = res.ok;
        } catch (err) {
            ok = false;
        }

        if (!ok) {
            showToast('Не удалось выйти: нет связи с сервером. Попробуйте ещё позже.', 'error');
            return;
        }

        this.setUser(null);
        Cart.clear();
        showToast('Вы вышли из аккаунта', 'info');
        setTimeout(() => { window.location.href = 'index.html'; }, 400);
    },

    setUser(user) {
        this.user = user;
        if (user) localStorage.setItem('user', JSON.stringify(user));
        else localStorage.removeItem('user');
        this.renderUserBlock();
    },

    renderRestaurantInfo() {
        if (typeof restaurant === 'undefined') return;
        const set = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };
        set('f-phone', restaurant.phone);
        set('f-address', restaurant.address);
        set('f-hours', restaurant.workHours);
        set('f-email', restaurant.email);
        set('f-name', restaurant.name);
    },

    initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', e => {
                const id = link.getAttribute('href').slice(1);
                const el = document.getElementById(id);
                if (!el) return;

                e.preventDefault();

                const header = document.querySelector('header');
                const offset = header ? header.getBoundingClientRect().height : 0;

                const top = el.getBoundingClientRect().top + window.scrollY - offset;

                window.scrollTo({ top, behavior: 'smooth' });
            });
        });
    },

    loadProducts() {
        this.allProducts = Object.keys(products).map(id => ({ id, ...products[id] }));
        this.filteredProducts = [...this.allProducts];
    },

    parseKcal(kcalStr) {
        if (!kcalStr) return 0;
        const match = String(kcalStr).match(/(\d+)/);
        return match ? parseInt(match[1], 10) : 0;
    },

    renderGallery(reset = false) {
        const gallery = document.getElementById('gallery');
        if (!gallery) return;

        if (reset) {
            gallery.innerHTML = '';
            this.displayedCount = 0;
        }

        if (this.filteredProducts.length === 0) {
            gallery.innerHTML = '<p class="no-results">Ничего не найдено</p>';
            this.hideLoader();
            return;
        }

        const batch = this.filteredProducts.slice(
            this.displayedCount,
            this.displayedCount + this.itemsPerBatch
        );
        if (batch.length === 0) {
            this.hideLoader();
            return;
        }

        const fragment = document.createDocumentFragment();
        batch.forEach(product => {
            const a = document.createElement('a');
            a.href = `product.html?id=${product.id}`;
            a.className = 'gallery-item';
            a.dataset.category = product.category;
            a.dataset.cuisine = product.cuisine;
            a.dataset.kcal = this.parseKcal(product.nutrition && product.nutrition.kcal);
            a.innerHTML = `
                <img src="${product.image}" alt="${product.title}">
                <div class="caption">
                    ${product.title}
                    <span class="price-tag">${product.priceLabel} / ${product.unit}</span>
                    <span class="meta-tag">${product.time} мин · ★ ${product.rating}</span>
                </div>
            `;
            fragment.appendChild(a);
        });

        gallery.appendChild(fragment);
        this.displayedCount += batch.length;

        if (this.displayedCount >= this.filteredProducts.length) {
            this.hideLoader();
            return;
        }

        this.showLoader();
        requestAnimationFrame(() => {
            const loader = document.getElementById('loader');
            if (!loader) return;
            if (loader.style.display === 'none') return;
            const rect = loader.getBoundingClientRect();
            if (rect.top < window.innerHeight + 300) {
                this.renderGallery();
            }
        });
    },

    initInfiniteScroll() {
        const loader = document.getElementById('loader');
        if (!loader) return;
        if (this.observer) this.observer.disconnect();

        this.observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting && this.displayedCount < this.filteredProducts.length) {
                    this.renderGallery();
                }
            });
        }, { rootMargin: '300px 0px', threshold: 0 });

        this.observer.observe(loader);
    },

    showLoader() {
        const loader = document.getElementById('loader');
        if (loader) loader.style.display = 'flex';
    },

    hideLoader() {
        const loader = document.getElementById('loader');
        if (loader) loader.style.display = 'none';
    },

    renderRandomMeal() {
        const container = document.getElementById('random-meal-container');
        if (!container || !this.allProducts.length) return;

        let id = (typeof dishOfTheDay !== 'undefined') ? dishOfTheDay : null;
        
        if (!id || !Object.prototype.hasOwnProperty.call(products, id)) {
            id = this.allProducts[0].id;
        }
        
        const product = products[id];

        container.innerHTML = `
            <div class="random-meal">
                <img src="${product.image}" alt="${product.title}" class="random-meal__img">
                <div class="random-meal__info">
                    <h3 class="random-meal__title">
                        <a href="product.html?id=${id}" class="random-meal__link">${product.title}</a>
                    </h3>
                    <p class="random-meal__meta">${product.description}</p>
                    <p class="random-meal__meta"><b>${product.priceLabel}</b> / ${product.unit}</p>
                    <p class="random-meal__meta">${product.time} мин · ★ ${product.rating}</p>
                    <button class="btn btn-cart-add" data-add-to-cart="${id}" style="margin-top: 10px;">Добавить в корзину</button>
                </div>
            </div>
        `;
    },

    initMenuFilters() {
        const searchInput = document.getElementById('search-input');
        const cuisineFilter = document.getElementById('cuisine-filter');
        const categoryFilter = document.getElementById('category-filter');
        const kcalMinInput = document.getElementById('kcal-min-input');
        const kcalMaxInput = document.getElementById('kcal-max-input');

        if (!searchInput || !cuisineFilter || !categoryFilter || !kcalMinInput || !kcalMaxInput) return;

        const applyFilters = () => {
            const query = searchInput.value.trim().toLowerCase();
            const cuisine = cuisineFilter.value;
            const category = categoryFilter.value;

            const parseKcalBound = (raw, fallback) => {
                const v = String(raw).trim();
                if (v === '') return fallback;
                const n = parseInt(v, 10);
                return Number.isNaN(n) ? fallback : n;
            };

            const kcalMin = parseKcalBound(kcalMinInput.value, 0);
            const kcalMax = parseKcalBound(kcalMaxInput.value, Infinity);

            if (kcalMin > kcalMax) {
                this.filteredProducts = [];
                this.renderGallery(true);
                const gallery = document.getElementById('gallery');
                if (gallery) {
                    gallery.innerHTML =
                        '<p class="no-results">Минимум калорий больше максимума — несуществующий диапазон.</p>';
                }
                this.hideLoader();
                return;
            }

            this.filteredProducts = this.allProducts.filter(p => {
                const matchesQuery = !query || p.title.toLowerCase().includes(query);
                const matchesCuisine = cuisine === 'all' || p.cuisine === cuisine;
                const matchesCategory = category === 'all' || p.category === category;
                const productKcal = this.parseKcal(p.nutrition && p.nutrition.kcal);
                const matchesKcal = productKcal >= kcalMin && productKcal <= kcalMax;
                return matchesQuery && matchesCuisine && matchesCategory && matchesKcal;
            });

            this.renderGallery(true);
        };
        const debounce = (fn, delay) => {
            let t;
            return () => { clearTimeout(t); t = setTimeout(fn, delay); };
        };

        const debouncedApply = debounce(applyFilters, 200);
        const debouncedKcal = debounce(applyFilters, 300);

        searchInput.addEventListener('input', () => {
            debouncedApply();
        });

        cuisineFilter.addEventListener('change', applyFilters);
        categoryFilter.addEventListener('change', applyFilters);
        kcalMinInput.addEventListener('input', debouncedKcal);
        kcalMaxInput.addEventListener('input', debouncedKcal);
    }
};

function showToast(message, type = 'success') {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-live', 'assertive');
        document.body.appendChild(toast);
    }
    toast.className = 'toast toast--' + type;
    toast.textContent = message;
    void toast.offsetWidth;
    toast.classList.add('toast--show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('toast--show'), 2800);
}

document.addEventListener('DOMContentLoaded', () => App.init());