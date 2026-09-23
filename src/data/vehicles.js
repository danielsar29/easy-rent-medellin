export const contact = {
  whatsappNumber: '573104711489',
  phoneDisplay: '+57 310 471 1489',
  phoneLink: '+573104711489',
}

export const rentalTerms = {
  minimumDays: 2,
  locale: 'es-CO',
  currency: 'COP',
  currencyLabel: 'COP',
  promotions: [
    { minDays: 5, discount: 5 },
    { minDays: 12, discount: 10 },
    { minDays: 20, discount: 15 },
    { minDays: 30, discount: 20 },
  ],
}

export const siteStats = [
  { value: 'Medellín', label: 'entrega en hotel, apartamento u oficina' },
  { value: 'Rionegro', label: 'recogida y entrega en aeropuerto disponible' },
]

export const reviews = [
  {
    name: 'María Fernanda López',
    when: 'Hace 2 semanas',
    quote:
      'Excelente servicio de renta. El proceso fue fácil y rápido por WhatsApp. El vehículo estaba impecable y la atención personalizada hizo la diferencia.',
  },
  {
    name: 'Carlos Andrés Ruiz',
    when: 'Hace 1 mes',
    quote:
      'Renté una Fortuner para un viaje familiar y quedamos encantados. El vehículo estaba muy limpio, con entrega puntual y precios claros.',
  },
  {
    name: 'Jorge Luis Ramírez',
    when: 'Hace 2 meses',
    quote:
      'He rentado varias veces con Easy Rent y siempre impecable. Se nota el cuidado del carro y la atención del equipo.',
  },
]

export const vehicles = [
  {
    slug: 'toyota-fortuner-27',
    name: 'Toyota Fortuner 2.7',
    category: 'SUV 7 puestos',
    shortDescription: 'La opción más amplia para familias, grupos y viajes con equipaje.',
    fitTitle: 'Viajes familiares, traslados con equipaje y recorridos más largos.',
    fitCopy:
      'La Fortuner es la propuesta más robusta de la flota. Tiene una presencia fuerte, buena altura y espacio suficiente para moverse con comodidad.',
    fuel: 'Gasolina',
    transmission: 'Automático',
    seats: 7,
    engine: '2.7',
    pricePerDay: 360000,
    priceHeadline: 'Tarifa por día',
    cardImage: '/images/vehicles/fortuner/exterior-front.jpg',
    imageAlt: 'Toyota Fortuner negra en showroom de Easy Rent',
    gallery: [
      {
        src: '/images/vehicles/fortuner/exterior-front.jpg',
        alt: 'Toyota Fortuner vista frontal',
      },
      {
        src: '/images/vehicles/fortuner/exterior-rear.jpg',
        alt: 'Toyota Fortuner vista trasera',
      },
      {
        src: '/images/vehicles/fortuner/interior-wheel.jpg',
        alt: 'Toyota Fortuner vista del volante',
      },
      {
        src: '/images/vehicles/fortuner/interior-dashboard.jpg',
        alt: 'Toyota Fortuner tablero interior',
      },
      {
        src: '/images/vehicles/fortuner/interior-seats.jpg',
        alt: 'Toyota Fortuner asientos posteriores',
      },
    ],
    included: [
      'Atención por WhatsApp para disponibilidad y entrega',
      'Entrega en Medellín según zona',
      'Opción de recogida o entrega en aeropuerto',
      'Seguro incluido según condiciones comerciales',
    ],
    highlights: ['7 puestos', 'Transmisión automática', 'SUV amplia y cómoda', 'Ideal para equipaje'],
  },
  {
    slug: 'toyota-fortuner-blanca-27',
    name: 'Toyota Fortuner 2.7 Blanca',
    category: 'SUV 7 puestos',
    shortDescription: 'La misma Fortuner amplia y robusta, ahora en color blanco con interior beige.',
    fitTitle: 'Viajes familiares, traslados con equipaje y recorridos más largos.',
    fitCopy:
      'La Fortuner blanca mantiene la misma capacidad, comodidad y presencia de la Fortuner principal, con una imagen más luminosa y elegante.',
    fuel: 'Gasolina',
    transmission: 'Automático',
    seats: 7,
    engine: '2.7',
    pricePerDay: 360000,
    priceHeadline: 'Tarifa por día',
    cardImage: '/images/vehicles/fortuner-white/exterior-front.jpg',
    imageAlt: 'Toyota Fortuner blanca en showroom de Easy Rent',
    gallery: [
      {
        src: '/images/vehicles/fortuner-white/exterior-front.jpg',
        alt: 'Toyota Fortuner blanca vista frontal',
      },
      {
        src: '/images/vehicles/fortuner-white/exterior-side.jpg',
        alt: 'Toyota Fortuner blanca vista lateral',
      },
      {
        src: '/images/vehicles/fortuner-white/exterior-rear.jpg',
        alt: 'Toyota Fortuner blanca vista trasera',
      },
      {
        src: '/images/vehicles/fortuner-white/interior-seats.jpg',
        alt: 'Toyota Fortuner blanca interior de asientos',
      },
      {
        src: '/images/vehicles/fortuner-white/interior-dashboard.jpg',
        alt: 'Toyota Fortuner blanca tablero interior',
      },
      {
        src: '/images/vehicles/fortuner-white/interior-wheel.jpg',
        alt: 'Toyota Fortuner blanca vista del volante',
      },
      {
        src: '/images/vehicles/fortuner-white/trunk.jpg',
        alt: 'Toyota Fortuner blanca baúl y tercera fila',
      },
    ],
    included: [
      'Atención por WhatsApp para disponibilidad y entrega',
      'Entrega en Medellín según zona',
      'Opción de recogida o entrega en aeropuerto',
      'Seguro incluido según condiciones comerciales',
    ],
    highlights: ['7 puestos', 'Transmisión automática', 'SUV amplia y cómoda', 'Ideal para equipaje'],
  },
  {
    slug: 'mazda-cx30-25',
    name: 'Mazda CX-30 2.5',
    category: 'SUV premium',
    shortDescription: 'SUV elegante para quienes quieren presencia, comodidad y mejor acabado.',
    fitTitle: 'Perfecta para viajes ejecutivos, parejas o estancias con enfoque premium.',
    fitCopy:
      'La CX-30 es la opción más refinada visualmente. El sitio la va a vender como una SUV moderna con mejor percepción de diseño y confort.',
    fuel: 'Gasolina',
    transmission: 'Automático',
    seats: 5,
    engine: '2.5',
    pricePerDay: 405000,
    priceHeadline: 'Tarifa por día',
    cardImage: '/images/vehicles/cx30/exterior-front.jpg',
    imageAlt: 'Mazda CX-30 blanca en showroom de Easy Rent',
    gallery: [
      {
        src: '/images/vehicles/cx30/exterior-front.jpg',
        alt: 'Mazda CX-30 vista frontal',
      },
      {
        src: '/images/vehicles/cx30/exterior-side.jpg',
        alt: 'Mazda CX-30 vista lateral',
      },
      {
        src: '/images/vehicles/cx30/exterior-rear.jpg',
        alt: 'Mazda CX-30 vista trasera',
      },
      {
        src: '/images/vehicles/cx30/interior-dashboard.jpg',
        alt: 'Mazda CX-30 tablero interior',
      },
    ],
    included: [
      'Atención directa por WhatsApp',
      'Entrega en Medellín',
      'Tarifa premium con vehículo bien presentado',
      'Soporte para recogida y devolución',
    ],
    highlights: ['5 puestos', 'Motor 2.5', 'SUV moderna', 'Interior más premium'],
  },
  {
    slug: 'mazda-2-15',
    name: 'Mazda 2 1.5',
    category: 'Compacto urbano',
    shortDescription: 'Compacto ágil para ciudad, práctico y con mejor sensación de manejo.',
    fitTitle: 'Ideal para ciudad, trayectos cortos y viajeros que buscan equilibrio.',
    fitCopy:
      'El Mazda 2 combina practicidad, buen diseño y comodidad para quienes quieren moverse por la ciudad con un nivel superior al de un compacto básico.',
    fuel: 'Gasolina',
    transmission: 'Automático',
    seats: 5,
    engine: '1.5',
    pricePerDay: 225000,
    priceHeadline: 'Tarifa por día',
    cardImage: '/images/vehicles/mazda2/exterior-front.jpg',
    imageAlt: 'Mazda 2 plateado en showroom de Easy Rent',
    gallery: [
      {
        src: '/images/vehicles/mazda2/exterior-front.jpg',
        alt: 'Mazda 2 vista frontal',
      },
      {
        src: '/images/vehicles/mazda2/exterior-rear.jpg',
        alt: 'Mazda 2 vista trasera',
      },
      {
        src: '/images/vehicles/mazda2/interior-dashboard.jpg',
        alt: 'Mazda 2 tablero interior',
      },
    ],
    included: [
      'Tarifa diaria clara',
      'Atención y cotización rápida por WhatsApp',
      'Buena opción para ciudad y estancias cortas',
      'Entrega según disponibilidad',
    ],
    highlights: ['5 puestos', 'Motor 1.5', 'Compacto cómodo', 'Buen balance precio-calidad'],
  },
  {
    slug: 'kia-picanto-125',
    name: 'Kia Picanto 1.25',
    category: 'Económico automático',
    shortDescription: 'La puerta de entrada de la flota: pequeño, práctico y fácil de rentar.',
    fitTitle: 'La opción más económica para moverse dentro de Medellín.',
    fitCopy:
      'El Picanto es una opción práctica para quienes buscan economía, facilidad de manejo y movilidad ágil dentro de Medellín.',
    fuel: 'Gasolina',
    transmission: 'Automático',
    seats: 5,
    engine: '1.25',
    pricePerDay: 162000,
    priceHeadline: 'Tarifa por día',
    cardImage: '/images/vehicles/picanto/exterior-front.jpg',
    imageAlt: 'Kia Picanto negro en showroom de Easy Rent',
    gallery: [
      {
        src: '/images/vehicles/picanto/exterior-front.jpg',
        alt: 'Kia Picanto vista frontal',
      },
      {
        src: '/images/vehicles/picanto/exterior-angle.jpg',
        alt: 'Kia Picanto vista lateral delantera',
      },
      {
        src: '/images/vehicles/picanto/interior-dashboard.jpg',
        alt: 'Kia Picanto tablero interior',
      },
    ],
    included: [
      'Tarifa de entrada más competitiva de la flota',
      'Ideal para ciudad y trayectos cortos',
      'Gestión rápida por WhatsApp',
      'Entrega dentro de Medellín',
    ],
    highlights: ['5 puestos', 'Automático', 'Bajo consumo', 'Fácil de estacionar'],
  },
]

