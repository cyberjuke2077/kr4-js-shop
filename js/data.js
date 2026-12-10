const productCategories = {
  input: 'Клавиатуры и мыши',
  audio: 'Звук',
  video: 'Видео и свет',
  desk: 'Рабочее место',
};

const products = [
  {
    id: 1, title: 'Проводная мышь', category: 'input', price: 1000,
    oldPrice: null, isAvailable: true, image: 'mouse',
    alt: 'Чёрная проводная мышь с красным колесом прокрутки',
    description: 'Компактная USB-мышь для работы и учёбы.',
    specs: [['Подключение', 'USB'], ['Разрешение', '1 000 dpi'], ['Кнопки', '3']],
  },
  {
    id: 2, title: 'Клавиатура', category: 'input', price: 1500,
    oldPrice: null, isAvailable: true, image: 'keyboard',
    alt: 'Светлая полноразмерная клавиатура с цифровым блоком',
    description: 'Полноразмерная USB-клавиатура с цифровым блоком.',
    specs: [['Подключение', 'USB'], ['Клавиши', '104'], ['Длина кабеля', '1,5 м']],
  },
  {
    id: 3, title: 'Наушники с микрофоном', category: 'audio', price: 1600,
    oldPrice: 2000, isAvailable: true, image: 'headset',
    alt: 'Бело-серая гарнитура с одним наушником, микрофоном и пультом',
    description: 'Проводная гарнитура для разговоров и занятий.',
    specs: [['Подключение', 'Проводное'], ['Конструкция', 'Один наушник'], ['Управление', 'Пульт на кабеле']],
  },
  {
    id: 4, title: 'Веб-камера Full HD', category: 'video', price: 2500,
    oldPrice: null, isAvailable: false, image: 'webcam',
    alt: 'Чёрная веб-камера Full HD на подставке',
    description: 'Веб-камера со встроенным микрофоном для видеозвонков.',
    specs: [['Разрешение', '1 920 × 1 080'], ['Частота кадров', '30 кадров/с'], ['Подключение', 'USB']],
  },
  {
    id: 5, title: 'USB-микрофон', category: 'audio', price: 2990,
    oldPrice: null, isAvailable: true, image: 'microphone',
    alt: 'Чёрный USB-микрофон на настольной подставке',
    description: 'Настольный микрофон для созвонов и записи голоса.',
    specs: [['Подключение', 'USB'], ['Размещение', 'Настольное'], ['Цвет', 'Чёрный']],
  },
  {
    id: 6, title: 'Кольцевая лампа', category: 'video', price: 1790,
    oldPrice: null, isAvailable: true, image: 'ring-light',
    alt: 'Белая кольцевая лампа на короткой чёрной треноге',
    description: 'Мягкий свет для видеозвонков и съёмки за столом.',
    specs: [['Диаметр', '20 см'], ['Питание', 'USB'], ['Крепление', 'Настольная тренога']],
  },
  {
    id: 7, title: 'USB-C хаб', category: 'desk', price: 1890,
    oldPrice: null, isAvailable: true, image: 'usb-hub',
    alt: 'Тёмный алюминиевый USB-C хаб с коротким кабелем',
    description: 'Подключает монитор и USB-устройства к ноутбуку.',
    specs: [['Подключение', 'USB-C'], ['Порты', 'HDMI, USB-A, USB-C'], ['Корпус', 'Алюминий']],
  },
  {
    id: 8, title: 'Подставка для ноутбука', category: 'desk', price: 2290,
    oldPrice: null, isAvailable: true, image: 'laptop-stand',
    alt: 'Складная серебристая подставка для ноутбука с наклонными опорами',
    description: 'Складная подставка с регулируемым углом наклона.',
    specs: [['Материал', 'Алюминий'], ['Диагональ ноутбука', 'До 16″'], ['Конструкция', 'Складная']],
  },
];

function findProduct(id) {
  return products.find((product) => product.id === id);
}

function getProductStatus(product) {
  return product.isAvailable ? 'В наличии' : 'Нет в наличии';
}
