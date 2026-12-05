const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const product = products[id] || products.borsch;

if (product) {
    document.title = product.title + " — Вкусно и запятая";

    const img = document.getElementById("p-image");
    img.src = product.image;
    img.alt = product.title;

    document.getElementById("p-title").textContent = product.title;
    document.getElementById("p-description").textContent = product.description;
    document.getElementById("p-price").textContent = product.priceLabel;
    document.getElementById("p-unit").textContent = " / " + product.unit;

    const list = document.getElementById("p-composition");
    if (list && product.composition) {
        list.innerHTML = "";
        product.composition.forEach(item => {
            const li = document.createElement("li");
            li.textContent = item;
            list.appendChild(li);
        });
    }

    const nutr = document.getElementById("p-nutrition");
    if (nutr && product.nutrition) {
        const n = product.nutrition;
        nutr.innerHTML = `
            <li>Масса / объём: <b>${n.weight}</b></li>
            <li>Калорийность: <b>${n.kcal}</b></li>
            <li>Белки: <b>${n.protein}</b></li>
            <li>Жиры: <b>${n.fat}</b></li>
            <li>Углеводы: <b>${n.carbs}</b></li>
        `;
    }

    const btnAdd = document.getElementById("btn-add-cart");
    if (btnAdd) btnAdd.dataset.addToCart = id || "borsch";

    const qtyInput = document.getElementById("qty-input");
    const btnMinus = document.getElementById("qty-minus");
    const btnPlus = document.getElementById("qty-plus");

    if (qtyInput && btnMinus && btnPlus) {
        btnMinus.addEventListener("click", () => {
            let val = parseInt(qtyInput.value);
            if (val > 1) qtyInput.value = val - 1;
        });
        btnPlus.addEventListener("click", () => {
            let val = parseInt(qtyInput.value);
            qtyInput.value = val + 1;
        });
    }
}