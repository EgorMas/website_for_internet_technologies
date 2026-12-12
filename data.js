const products = {
    borsch: {
        title: "Борщ",
        cuisine: "Русская",
        category: "Супы",
        image: "images/borsch.jpg",
        description: "Сытный красный суп на говяжьем бульоне со свёклой, капустой, картофелем и морковью.",
        price: 180,
        priceLabel: "180 ₽",
        unit: "порция 350 мл",
        time: 20,
        rating: 4.8,
        prepTime: "20 мин",
        userRating: 4.8,
        composition: [
            "Говяжья лопатка — 80 г",
            "Свёкла столовая — 60 г",
            "Капуста белокочанная — 60 г",
            "Картофель — 70 г",
            "Морковь, лук репчатый",
            "Томатная паста, чеснок",
            "Сметана 20%, зелень"
        ],
        nutrition: { weight: "350 мл", kcal: "310 ккал", protein: "12 г", fat: "14 г", carbs: "32 г" }
    },

    schi: {
        title: "Щи",
        cuisine: "Русская",
        category: "Супы",
        image: "images/schi.jpg",
        description: "Традиционный русский суп на курином бульоне с квашеной капустой и картофелем.",
        price: 160,
        priceLabel: "160 ₽",
        unit: "порция 350 мл",
        time: 15,
        rating: 4.7,
        prepTime: "15 мин",
        userRating: 4.7,
        composition: [
            "Куриный бульон — 300 мл",
            "Капуста квашеная — 70 г",
            "Картофель — 60 г",
            "Морковь, лук репчатый",
            "Лавровый лист, перец горошком",
            "Зелень петрушки, сметана"
        ],
        nutrition: { weight: "350 мл", kcal: "240 ккал", protein: "10 г", fat: "9 г", carbs: "26 г" }
    },

    grechka: {
        title: "Гречневая каша",
        cuisine: "Русская",
        category: "Гарниры",
        image: "images/grechka.jpg",
        description: "Рассыпчатая гречневая каша на воде со сливочным маслом.",
        price: 90,
        priceLabel: "90 ₽",
        unit: "порция 250 г",
        time: 10,
        rating: 4.6,
        prepTime: "10 мин",
        userRating: 4.6,
        composition: [
            "Крупа гречневая — 150 г",
            "Вода питьевая",
            "Масло сливочное 82,5% — 15 г",
            "Соль поваренная"
        ],
        nutrition: { weight: "250 г", kcal: "280 ккал", protein: "8 г", fat: "10 г", carbs: "42 г" }
    },

    blin: {
        title: "Блин с маслом",
        cuisine: "Русская",
        category: "Выпечка",
        image: "images/blin.jpg",
        description: "Тонкий домашний блинчик на молоке, смазанный топлёным маслом.",
        price: 50,
        priceLabel: "50 ₽",
        unit: "1 блин (≈ 70 г)",
        time: 5,
        rating: 4.9,
        prepTime: "5 мин",
        userRating: 4.9,
        composition: [
            "Мука пшеничная в/с — 40 г",
            "Молоко 3,2% — 80 мл",
            "Яйцо куриное — 1/2 шт",
            "Сахар, соль",
            "Масло сливочное топлёное — 10 г"
        ],
        nutrition: { weight: "≈ 70 г", kcal: "195 ккал", protein: "5 г", fat: "9 г", carbs: "24 г" }
    },

    kompot: {
        title: "Компот из ягод",
        cuisine: "Русская",
        category: "Напитки",
        image: "images/kompot.jpg",
        description: "Прохладный напиток из свежих и замороженных ягод.",
        price: 80,
        priceLabel: "80 ₽",
        unit: "300 мл",
        time: 5,
        rating: 4.7,
        prepTime: "5 мин",
        userRating: 4.7,
        composition: [
            "Вишня — 40 г",
            "Смородина чёрная — 30 г",
            "Клубника — 30 г",
            "Малина — 20 г",
            "Сахар — 25 г",
            "Вода питьевая"
        ],
        nutrition: { weight: "300 мл", kcal: "115 ккал", protein: "0,5 г", fat: "0 г", carbs: "28 г" }
    },

    kvas: {
        title: "Квас",
        cuisine: "Русская",
        category: "Напитки",
        image: "images/kvas.jpg",
        description: "Напиток традиционного брожения на ржаном хлебе.",
        price: 70,
        priceLabel: "70 ₽",
        unit: "0,5 л",
        time: 3,
        rating: 4.5,
        prepTime: "3 мин",
        userRating: 4.5,
        composition: [
            "Хлеб ржаной — 80 г",
            "Сахар — 20 г",
            "Дрожжи прессованные",
            "Изюм — 10 г",
            "Вода питьевая"
        ],
        nutrition: { weight: "0,5 л", kcal: "120 ккал", protein: "0,8 г", fat: "0 г", carbs: "27 г" }
    },

    pelmeni: {
        title: "Пельмени домашние",
        cuisine: "Русская",
        category: "Горячее",
        image: "images/pelmeni.jpg",
        description: "Из свинины и говядины ручной лепки.",
        price: 350,
        priceLabel: "350 ₽",
        unit: "порция 250 г",
        time: 15,
        rating: 4.9,
        prepTime: "15 мин",
        userRating: 4.9,
        composition: [
            "Тесто пельменное — 120 г",
            "Фарш говяжий — 60 г",
            "Фарш свиной — 40 г",
            "Лук репчатый",
            "Сметана 20%"
        ],
        nutrition: { weight: "250 г", kcal: "420 ккал", protein: "18 г", fat: "16 г", carbs: "38 г" }
    },

    tom_yam: {
        title: "Том Ям",
        cuisine: "Азиатская",
        category: "Супы",
        image: "images/tom_yam.jpg",
        description: "Острый кисло-сладкий суп с креветками и кокосовым молоком.",
        price: 420,
        priceLabel: "420 ₽",
        unit: "порция 350 мл",
        time: 20,
        rating: 4.9,
        prepTime: "20 мин",
        userRating: 4.9,
        composition: [
            "Креветки — 100 г",
            "Кокосовое молоко — 150 мл",
            "Лемонграсс, галангал",
            "Листья лайма",
            "Шампиньоны",
            "Перец чили"
        ],
        nutrition: { weight: "350 мл", kcal: "210 ккал", protein: "20 г", fat: "12 г", carbs: "14 г" }
    },

    spring_rolls: {
        title: "Спринг-роллы",
        cuisine: "Азиатская",
        category: "Закуски",
        image: "images/spring_rolls.jpg",
        description: "Рисовая бумага с овощами и креветками.",
        price: 280,
        priceLabel: "280 ₽",
        unit: "порция (4 шт)",
        time: 10,
        rating: 4.6,
        prepTime: "10 мин",
        userRating: 4.6,
        composition: [
            "Рисовая бумага — 40 г",
            "Креветки — 60 г",
            "Овощи (морковь, огурец, салат)",
            "Соус"
        ],
        nutrition: { weight: "180 г", kcal: "180 ккал", protein: "10 г", fat: "4 г", carbs: "24 г" }
    },

    kung_pao: {
        title: "Курица Кунг Пао",
        cuisine: "Азиатская",
        category: "Горячее",
        image: "images/kung_pao.jpg",
        description: "Обжаренное филе с арахисом и острым соусом.",
        price: 480,
        priceLabel: "480 ₽",
        unit: "порция 300 г",
        time: 20,
        rating: 4.8,
        prepTime: "20 мин",
        userRating: 4.8,
        composition: [
            "Куриное филе — 150 г",
            "Арахис — 30 г",
            "Перец чили",
            "Соус соевый",
            "Лук, чеснок, имбирь"
        ],
        nutrition: { weight: "300 г", kcal: "550 ккал", protein: "32 г", fat: "30 г", carbs: "28 г" }
    },

    caesar: {
        title: "Салат Цезарь",
        cuisine: "Европейская",
        category: "Салаты",
        image: "images/caesar.jpg",
        description: "С куриным филе, пармезаном и фирменным соусом.",
        price: 390,
        priceLabel: "390 ₽",
        unit: "порция 220 г",
        time: 10,
        rating: 4.8,
        prepTime: "10 мин",
        userRating: 4.8,
        composition: [
            "Салат романо — 100 г",
            "Куриное филе — 80 г",
            "Пармезан — 20 г",
            "Сухарики",
            "Соус Цезарь"
        ],
        nutrition: { weight: "220 г", kcal: "310 ккал", protein: "22 г", fat: "16 г", carbs: "18 г" }
    },

    pizza_margherita: {
        title: "Пицца Маргарита",
        cuisine: "Европейская",
        category: "Горячее",
        image: "images/pizza.jpg",
        description: "На тонком тесте с томатами и моцареллой.",
        price: 550,
        priceLabel: "550 ₽",
        unit: "30 см",
        time: 20,
        rating: 4.9,
        prepTime: "20 мин",
        userRating: 4.9,
        composition: [
            "Тесто — 200 г",
            "Томатный соус — 80 г",
            "Моцарелла — 100 г",
            "Базилик",
            "Оливковое масло"
        ],
        nutrition: { weight: "450 г", kcal: "620 ккал", protein: "28 г", fat: "22 г", carbs: "78 г" }
    },

    sushi_set: {
        title: "Филадельфия Сет",
        cuisine: "Японская",
        category: "Суши и роллы",
        image: "images/sushi.jpg",
        description: "Классический сет с лососем, сливочным сыром и огурцом.",
        price: 890,
        priceLabel: "890 ₽",
        unit: "24 шт",
        time: 25,
        rating: 5.0,
        prepTime: "25 мин",
        userRating: 5.0,
        composition: [
            "Рис — 250 г",
            "Лосось — 100 г",
            "Сливочный сыр",
            "Огурец",
            "Нори"
        ],
        nutrition: { weight: "480 г", kcal: "450 ккал", protein: "24 г", fat: "14 г", carbs: "58 г" }
    },

    ramen: {
        title: "Рамен со свининой",
        cuisine: "Японская",
        category: "Супы",
        image: "images/ramen.jpg",
        description: "Насыщенный бульон с лапшой, яйцом и тясю.",
        price: 450,
        priceLabel: "450 ₽",
        unit: "порция 500 мл",
        time: 25,
        rating: 4.9,
        prepTime: "25 мин",
        userRating: 4.9,
        composition: [
            "Лапша — 100 г",
            "Свинина — 80 г",
            "Яйцо",
            "Бульон — 300 мл",
            "Зелёный лук",
            "Нори"
        ],
        nutrition: { weight: "500 мл", kcal: "580 ккал", protein: "28 г", fat: "22 г", carbs: "68 г" }
    },

    tempura: {
        title: "Темпура с креветками",
        cuisine: "Японская",
        category: "Закуски",
        image: "images/tempura.jpg",
        description: "Хрустящие креветки в кляре с соевым соусом.",
        price: 390,
        priceLabel: "390 ₽",
        unit: "порция (5 шт)",
        time: 15,
        rating: 4.7,
        prepTime: "15 мин",
        userRating: 4.7,
        composition: [
            "Креветки — 100 г",
            "Кляр",
            "Масло для фритюра",
            "Соус соевый"
        ],
        nutrition: { weight: "200 г", kcal: "320 ккал", protein: "18 г", fat: "18 г", carbs: "22 г" }
    }
};

const restaurant = {
    name: "Вкусно и запятая",
    phone: "+7 (800) 555-35-35",
    email: "its_not_my_email@mail.ru",
    address: "г. Санкт-Петербург, Невский пр-т, д. 28",
    workHours: "Ежедневно с 10:00 до 22:00",
    openHour: 10,
    closeHour: 22,
    slogan: "Вкусно и запятая. Точка!",
    coordinates: { lat: 59.935863, lng: 30.325884 }
};


const dishOfTheDay = "ramen";