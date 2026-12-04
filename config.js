/** Редактируйте значения здесь. Инструкция по адаптации — в README.md. */
window.STUDIO_CONFIG = {
  brand: { name: 'NUDE', detail: 'NAIL STUDIO' },
  contacts: {
    city: 'Казань',
    address: '',
    hours: 'Ежедневно, 10:00–20:00',
    demo: true
  },
  booking: {
    // Имя публичного пользователя Telegram без @. Пустое значение включает деморежим.
    telegramUsername: ''
  },
  services: [
    { id: 'natural', title: 'Маникюр без покрытия', price: 900 },
    { id: 'gel', title: 'Маникюр с гель-лаком', price: 1800 },
    { id: 'strength', title: 'Укрепление ногтей', price: 500 },
    { id: 'extensions', title: 'Наращивание', price: 2800, from: true },
    { id: 'pedicure', title: 'Педикюр', price: 2200, from: true },
    { id: 'design', title: 'Дизайн ногтей', price: 200, from: true }
  ],
  masters: [
    { id: 'alisa', name: 'Алиса', specialty: 'Нюдовые покрытия и чистая форма', image: './assets/alisa.webp' },
    { id: 'maria', name: 'Мария', specialty: 'Френч и графичный дизайн', image: './assets/maria.webp' },
    { id: 'sofia', name: 'София', specialty: 'Однотонное покрытие и укрепление', image: './assets/sofia.webp' }
  ],
  categories: [
    { id: 'all', label: 'Все работы' },
    { id: 'nude', label: 'Нюд' },
    { id: 'french', label: 'Френч' },
    { id: 'design', label: 'Дизайн' },
    { id: 'solid', label: 'Однотонное покрытие' }
  ],
  gallery: [
    { category: 'nude', title: 'Розовая вуаль', image: './assets/nude.webp', alt: 'Полупрозрачное розовое покрытие на миндалевидных ногтях' },
    { category: 'french', title: 'Тонкий френч', image: './assets/french.webp', alt: 'Френч с тонкими белыми кончиками на нюдовой базе' },
    { category: 'design', title: 'Бордовая линия', image: './assets/design.webp', alt: 'Бордовые линии на полупрозрачном розовом покрытии' },
    { category: 'solid', title: 'Чёрная вишня', image: './assets/solid.webp', alt: 'Глянцевый тёмно-вишнёвый маникюр' }
  ]
};

