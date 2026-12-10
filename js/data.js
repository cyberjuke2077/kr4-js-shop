const productCategories = {
  input: 'Клавиатуры и мыши',
  audio: 'Звук',
  video: 'Видео и свет',
  desk: 'Рабочее место',
};

const productKinds = {
  keyboard: 'Клавиатура',
  mouse: 'Мышь',
  headphones: 'Наушники',
  microphone: 'Микрофон',
  camera: 'Веб-камера',
  light: 'Освещение',
  hub: 'USB-C хаб',
  stand: 'Подставка для ноутбука',
  mat: 'Настольный коврик',
};

const products = [
  {
    id: 1, title: 'Проводная мышь', category: 'input', kind: 'mouse', price: 1000,
    oldPrice: null, isAvailable: true, image: 'mouse',
    alt: 'Чёрная проводная мышь с красным колесом прокрутки',
    description: 'Компактная USB-мышь для работы и учёбы.',
    specs: [['Подключение', 'USB'], ['Разрешение', '1 000 dpi'], ['Кнопки', '3']],
  },
  {
    id: 2, title: 'Клавиатура', category: 'input', kind: 'keyboard', price: 1500,
    oldPrice: null, isAvailable: true, image: 'keyboard',
    alt: 'Светлая полноразмерная клавиатура с цифровым блоком',
    description: 'Полноразмерная USB-клавиатура с цифровым блоком.',
    specs: [['Подключение', 'USB'], ['Клавиши', '104'], ['Длина кабеля', '1,5 м']],
  },
  {
    id: 3, title: 'Наушники с микрофоном', category: 'audio', kind: 'headphones', price: 1600,
    oldPrice: 2000, isAvailable: true, image: 'headset',
    alt: 'Бело-серая гарнитура с одним наушником, микрофоном и пультом',
    description: 'Проводная гарнитура для разговоров и занятий.',
    specs: [['Подключение', 'Проводное'], ['Конструкция', 'Один наушник'], ['Управление', 'Пульт на кабеле']],
  },
  {
    id: 4, title: 'Веб-камера Full HD', category: 'video', kind: 'camera', price: 2500,
    oldPrice: null, isAvailable: false, image: 'webcam',
    alt: 'Чёрная веб-камера Full HD на подставке',
    description: 'Веб-камера со встроенным микрофоном для видеозвонков.',
    specs: [['Разрешение', '1 920 × 1 080'], ['Частота кадров', '30 кадров/с'], ['Подключение', 'USB']],
  },
  {
    id: 5, title: 'USB-микрофон', category: 'audio', kind: 'microphone', price: 2990,
    oldPrice: null, isAvailable: true, image: 'microphone',
    alt: 'Чёрный USB-микрофон на настольной подставке',
    description: 'Настольный микрофон для созвонов и записи голоса.',
    specs: [['Подключение', 'USB'], ['Размещение', 'Настольное'], ['Цвет', 'Чёрный']],
  },
  {
    id: 6, title: 'Кольцевая лампа', category: 'video', kind: 'light', price: 1790,
    oldPrice: null, isAvailable: true, image: 'ring-light',
    alt: 'Белая кольцевая лампа на короткой чёрной треноге',
    description: 'Мягкий свет для видеозвонков и съёмки за столом.',
    specs: [['Диаметр', '20 см'], ['Питание', 'USB'], ['Крепление', 'Настольная тренога']],
  },
  {
    id: 7, title: 'USB-C хаб', category: 'desk', kind: 'hub', price: 1890,
    oldPrice: null, isAvailable: true, image: 'usb-hub',
    alt: 'Тёмный алюминиевый USB-C хаб с коротким кабелем',
    description: 'Подключает монитор и USB-устройства к ноутбуку.',
    specs: [['Подключение', 'USB-C'], ['Порты', 'HDMI, USB-A, USB-C'], ['Корпус', 'Алюминий']],
  },
  {
    id: 8, title: 'Подставка для ноутбука', category: 'desk', kind: 'stand', price: 2290,
    oldPrice: null, isAvailable: true, image: 'laptop-stand',
    alt: 'Складная серебристая подставка для ноутбука с наклонными опорами',
    description: 'Складная подставка с регулируемым углом наклона.',
    specs: [['Материал', 'Алюминий'], ['Диагональ ноутбука', 'До 16″'], ['Конструкция', 'Складная']],
  },
  {
    id: 9, title: 'Беспроводная мышь', category: 'input', kind: 'mouse', price: 1790,
    oldPrice: null, isAvailable: true, image: 'wireless-mouse',
    alt: 'Светло-серая беспроводная мышь с тёмным колесом прокрутки',
    description: 'Компактная мышь с тихими кнопками для работы за ноутбуком.',
    specs: [['Подключение', 'Bluetooth'], ['Разрешение', '1 600 dpi'], ['Кнопки', '3']],
  },
  {
    id: 10, title: 'Беспроводные наушники', category: 'audio', kind: 'headphones', price: 3690,
    oldPrice: null, isAvailable: true, image: 'wireless-headphones',
    alt: 'Тёмно-синие беспроводные наушники с мягкими амбушюрами',
    description: 'Полноразмерные наушники для музыки и разговоров.',
    specs: [['Подключение', 'Bluetooth'], ['Время работы', 'До 28 ч'], ['Зарядка', 'USB-C']],
  },
  {
    id: 11, title: 'Веб-камера 2K', category: 'video', kind: 'camera', price: 3490,
    oldPrice: null, isAvailable: true, image: 'webcam-2k',
    alt: 'Чёрная веб-камера с круглым объективом и клипсой для монитора',
    description: 'Камера для видеозвонков с креплением на монитор.',
    specs: [['Разрешение', '2 560 × 1 440'], ['Частота кадров', '30 кадров/с'], ['Подключение', 'USB-C']],
  },
  {
    id: 12, title: 'Настольный коврик', category: 'desk', kind: 'mat', price: 1190,
    oldPrice: null, isAvailable: true, image: 'desk-mat',
    alt: 'Графитовый тканевый коврик с прошитыми краями',
    description: 'Широкий коврик для клавиатуры и мыши.',
    specs: [['Размер', '80 × 35 см'], ['Поверхность', 'Ткань'], ['Цвет', 'Графитовый']],
  },
];

function findProduct(id) {
  return products.find((product) => product.id === id);
}

function getProductStatus(product) {
  return product.isAvailable ? 'В наличии' : 'Нет в наличии';
}
