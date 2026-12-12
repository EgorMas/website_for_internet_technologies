const Api = {
    init() {
        this.initMap();
    },

    initMap() {
        const el = document.getElementById('map');
        const fallback = document.getElementById('map-fallback');
        if (!el) return;

        if (typeof restaurant === 'undefined' || !restaurant.coordinates) {
            if (fallback) {
                fallback.hidden = false;
                fallback.textContent = 'Адрес: ' + ((typeof restaurant !== 'undefined' && restaurant.address) || 'уточняется');
            }
            el.hidden = true;
            return;
        }

        if (typeof L === 'undefined') {
            if (fallback) {
                fallback.hidden = false;
                fallback.textContent = 'Адрес: ' + restaurant.address;
            }
            el.hidden = true;
            return;
        }

        const lat = restaurant.coordinates.lat;
        const lng = restaurant.coordinates.lng;

        const map = L.map(el, {
            zoomControl: true,
            attributionControl: false
        }).setView([lat, lng], 16);

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            minZoom: 14
        }).addTo(map);

        const icon = L.divIcon({
            className: 'custom-marker',
            html: '<div class="marker-pin">В</div>',
            iconSize: [46, 46],
            iconAnchor: [23, 46]
        });

        L.marker([lat, lng], { icon })
            .addTo(map)
            .bindPopup(`${restaurant.name} — ${restaurant.address}`)
            .openPopup();

        setTimeout(() => map.invalidateSize(), 100);
    }
};

document.addEventListener('DOMContentLoaded', () => Api.init());