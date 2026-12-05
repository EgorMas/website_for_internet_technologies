const Api = {
    init() {
        this.initMap();
    },

    initMap() {
        const el = document.getElementById('map');
        if (!el || typeof L === 'undefined') return;

        const lat = 59.9358;
        const lng = 30.3259;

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
            .bindPopup('Вкусно и запятая — Невский проспект, д. 28')
            .openPopup();
    }
};

document.addEventListener('DOMContentLoaded', () => Api.init());
