import { useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import './App.css'
import { Icon } from './components/Icon'
import { contact, rentalTerms, reviews, siteStats, vehicles } from './data/vehicles'

const currencyOptions = ['COP', 'USD', 'EUR']
const languageOptions = [
  { code: 'es', label: '🇪🇸 ES', name: 'Español' },
  { code: 'en', label: '🇺🇸 EN', name: 'English' },
  { code: 'it', label: '🇮🇹 IT', name: 'Italiano' },
  { code: 'de', label: '🇩🇪 DE', name: 'Deutsch' },
  { code: 'fr', label: '🇫🇷 FR', name: 'Français' },
]

const currencyLocales = {
  COP: 'es-CO',
  USD: 'en-US',
  EUR: 'de-DE',
}

const googleReferenceMarginCop = 200

const whatsappConversionSendTo = 'AW-18284065807/6W55CPy3uMwcEI_owo5E'
const metaPixelId = import.meta.env.VITE_META_PIXEL_ID
const agendaPin = '9999'
const adminPinStorageKey = 'easy-rent-admin-pin'

function reportWhatsappConversion() {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return
  }

  window.gtag('event', 'conversion', {
    send_to: whatsappConversionSendTo,
    value: 1.0,
    currency: 'COP',
  })
}

function getMetaPixel() {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') {
    return null
  }

  return window.fbq
}

function initMetaPixel() {
  if (typeof window === 'undefined' || !metaPixelId) {
    return
  }

  if (!window.fbq) {
    const fbq = (...args) => {
      if (fbq.callMethod) {
        fbq.callMethod(...args)
        return
      }

      fbq.queue.push(args)
    }
    fbq.push = fbq
    fbq.loaded = true
    fbq.version = '2.0'
    fbq.queue = []
    window.fbq = fbq
    window._fbq = fbq

    const script = document.createElement('script')
    script.async = true
    script.src = 'https://connect.facebook.net/en_US/fbevents.js'
    document.head.appendChild(script)
  }

  if (!window.__easyRentMetaPixelInitialized) {
    window.fbq('init', metaPixelId)
    window.__easyRentMetaPixelInitialized = true
  }
}

function shouldReportMetaRoute() {
  if (typeof window === 'undefined') {
    return false
  }

  return !['/agenda', '/calendario'].some((path) => window.location.pathname.startsWith(path))
}

function reportMetaEvent(eventName, details = {}) {
  if (!shouldReportMetaRoute()) {
    return
  }

  const fbq = getMetaPixel()
  if (!fbq) {
    return
  }

  fbq('track', eventName, details)
}

function reportMetaPageView() {
  reportMetaEvent('PageView')
}

function reportWhatsappContact(details = {}) {
  reportWhatsappConversion()
  reportMetaEvent('Contact', {
    content_category: 'whatsapp',
    ...details,
  })
}

function reportVehicleView(vehicle) {
  if (!vehicle) {
    return
  }

  reportMetaEvent('ViewContent', {
    content_category: 'vehicle',
    content_name: vehicle.name,
    content_ids: [vehicle.slug],
    value: vehicle.pricePerDay,
    currency: rentalTerms.currency,
  })
}

const translations = {
  es: {
    ariaNav: 'Principal',
    navFleet: 'Flota',
    navQuote: 'Cotizador',
    navAgenda: 'Calendario',
    navBenefits: 'Ventajas',
    navRequirements: 'Requisitos',
    navReviews: 'Reseñas',
    quoteWhatsapp: 'Cotizar por WhatsApp',
    quote: 'Cotizar',
    viewFleet: 'Ver flota',
    viewDetails: 'Ver detalles',
    backToFleet: 'Volver a la flota',
    heroEyebrow: 'Renta de carros en Medellín',
    heroTitle: 'Elige el carro ideal para tu viaje en Medellín.',
    heroCopy:
      'Desde compactos automáticos hasta SUVs para familia o viaje premium. Entrega en Medellín y opción de recogida en aeropuerto.',
    heroProofTitle: 'Conoce el vehículo antes de reservar',
    heroProofCopy: 'Podemos enviarte fotos actuales y coordinar una videollamada para ver el carro de primera mano.',
    baseRate: 'Precio 1 día',
    normalDailyRate: 'Tarifa normal diaria',
    priceOneDay: 'Precio 1 día',
    perDay: 'por día',
    perDayShort: '/día',
    total: 'Total',
    fromDays: 'desde {{days}} días',
    daysPlus: '+ {{days}} días',
    minRental: 'Renta mínima de {{days}} días.',
    monthlyPromo: 'Promoción mensual',
    monthlyFreeDayNote:
      'Incluye {{freeDays}} días sin cobro por pico y placa. Se cobran {{billedDays}} de {{totalDays}} días; igual puedes usar el vehículo en horas hábiles esos días.',
    fleetEyebrow: 'Flota disponible',
    fleetTitle: 'Elige el carro con el que vas a disfrutar de Medellín.',
    fleetCopy: 'Opciones económicas, ejecutivas y familiares. Renta mínima de {{days}} días.',
    promotionsTitle: 'Promociones por cantidad de días',
    benefitsEyebrow: 'Ventajas Easy Rent',
    benefitsTitle: 'Todo lo que necesitas para rentar con tranquilidad en Medellín.',
    requirementsEyebrow: 'Requisitos',
    requirementsTitle: 'Requisitos claros para recoger tu vehículo sin complicaciones.',
    reviewsEyebrow: 'Reseñas',
    reviewsTitle: 'Lo que dicen nuestros clientes.',
    reviewsCopy: 'Experiencias reales de personas que ya rentaron con Easy Rent.',
    finalEyebrow: 'Reserva tu vehículo',
    finalTitle: 'Dinos fechas, zona de entrega y el carro que te interesa.',
    finalCopy: 'Te respondemos con disponibilidad, condiciones y detalles de entrega.',
    footerTitle: 'Renta tu carro en Medellín con entrega fácil y atención ágil.',
    location: 'Ubicación',
    openMaps: 'Abrir en Google Maps',
    missingTitle: 'Vehículo no encontrado',
    missingCopy: 'Volvamos a la flota para seguir la búsqueda.',
    home: 'Ir al home',
    idealFor: 'Ideal para',
    includes: 'Incluye',
    features: 'Características',
    maintenanceTitle: 'Mantenimiento garantizado',
    maintenanceCopy:
      'Todos nuestros vehículos se entregan bajo los más altos estándares de mantenimiento preventivo, limpieza y revisión operativa.',
    regularRateNote: 'Tarifa normal de 1 día: {{price}}. Renta mínima de {{days}} días.',
    reservationTitle: 'Reserva con el 10%',
    reservationCopy:
      'Cualquier vehículo se reserva con el 10% del valor. Si quieres verlo de primera mano, puedes solicitar una videollamada antes de rentarlo.',
    exchangeFallback: 'No se pudieron actualizar tasas externas. Mostrando precios en COP.',
    exchangeSource: 'Conversiones calculadas con tasa diaria actualizada.',
    languageLabel: 'Idioma',
    currencyLabel: 'Moneda',
    verified: 'Verificado',
    whatsappDefault: 'Hola, quiero cotizar un vehículo con Easy Rent.',
    whatsappVehicle: 'Hola, quiero {{label}} el {{vehicle}}.',
    benefits: [
      {
        icon: 'map',
        title: 'Entrega en Medellín',
        text: 'Llevamos el vehículo a hotel, apartamento u oficina dentro de Medellín.',
      },
      {
        icon: 'plane',
        title: 'Aeropuerto disponible',
        text: 'Recogida y entrega en aeropuerto disponibles para que llegues directo a tu vehículo.',
      },
      {
        icon: 'shield',
        title: 'Seguro incluido',
        text: 'Conduce con más tranquilidad gracias a una cobertura incluida según condiciones.',
      },
      {
        icon: 'clock',
        title: 'Atención rápida',
        text: 'Te ayudamos a confirmar disponibilidad, horarios y entrega de forma ágil.',
      },
      {
        icon: 'shield',
        title: 'Mantenimiento garantizado',
        text: 'Vehículos revisados bajo altos estándares de mantenimiento, limpieza y operación.',
      },
    ],
    requirements: [
      {
        icon: 'id',
        title: 'Cédula o pasaporte',
        text: 'Documento original vigente y legible. También sirve el ID oficial de tu país.',
      },
      {
        icon: 'license',
        title: 'Licencia de conducir',
        text: 'Debe estar vigente. Aceptamos licencia colombiana o internacional válida.',
      },
      {
        icon: 'card',
        title: 'Depósito de garantía',
        text: 'Se solicita según el vehículo. La mayor parte se devuelve al entregar el carro y el excedente queda sujeto al tiempo de reporte de fotomultas.',
      },
    ],
    stats: siteStats,
    reviews,
  },
  en: {
    ariaNav: 'Main',
    navFleet: 'Fleet',
    navBenefits: 'Benefits',
    navRequirements: 'Requirements',
    navReviews: 'Reviews',
    quoteWhatsapp: 'Quote on WhatsApp',
    quote: 'Quote',
    viewFleet: 'View fleet',
    viewDetails: 'View details',
    backToFleet: 'Back to fleet',
    heroEyebrow: 'Car rental in Medellín',
    heroTitle: 'Choose the right car for your trip in Medellín.',
    heroCopy:
      'From automatic compact cars to SUVs for family travel or a premium stay. Delivery in Medellín and airport pickup available.',
    heroProofTitle: 'See the vehicle before booking',
    heroProofCopy: 'We can send current photos and coordinate a video call so you can see the car first-hand.',
    baseRate: '1-day price',
    normalDailyRate: 'Regular daily rate',
    priceOneDay: '1-day price',
    perDay: 'per day',
    perDayShort: '/day',
    total: 'Total',
    fromDays: 'from {{days}} days',
    daysPlus: '+ {{days}} days',
    minRental: '{{days}}-day minimum rental.',
    monthlyPromo: 'Monthly promotion',
    monthlyFreeDayNote:
      'Includes {{freeDays}} no-charge days for pico y placa restrictions. You pay for {{billedDays}} of {{totalDays}} days; you can still use the vehicle during allowed hours on those days.',
    fleetEyebrow: 'Available fleet',
    fleetTitle: 'Choose the car you will enjoy Medellín with.',
    fleetCopy: 'Economy, executive and family options. {{days}}-day minimum rental.',
    promotionsTitle: 'Promotions by number of days',
    benefitsEyebrow: 'Easy Rent benefits',
    benefitsTitle: 'Everything you need to rent calmly in Medellín.',
    requirementsEyebrow: 'Requirements',
    requirementsTitle: 'Clear requirements to pick up your vehicle smoothly.',
    reviewsEyebrow: 'Reviews',
    reviewsTitle: 'What our customers say.',
    reviewsCopy: 'Real experiences from people who have already rented with Easy Rent.',
    finalEyebrow: 'Book your vehicle',
    finalTitle: 'Tell us dates, delivery area and the car you want.',
    finalCopy: 'We will reply with availability, conditions and delivery details.',
    footerTitle: 'Rent your car in Medellín with easy delivery and quick service.',
    location: 'Location',
    openMaps: 'Open in Google Maps',
    missingTitle: 'Vehicle not found',
    missingCopy: 'Let’s go back to the fleet and keep searching.',
    home: 'Go home',
    idealFor: 'Best for',
    includes: 'Includes',
    features: 'Features',
    maintenanceTitle: 'Guaranteed maintenance',
    maintenanceCopy:
      'Every vehicle is delivered under high standards of preventive maintenance, cleaning and operational inspection.',
    regularRateNote: 'Regular 1-day rate: {{price}}. {{days}}-day minimum rental.',
    reservationTitle: 'Reserve with 10%',
    reservationCopy:
      'Any vehicle can be reserved with 10% of the value. If you want to see it first-hand, you can request a video call before renting.',
    exchangeFallback: 'External exchange rates could not be updated. Showing prices in COP.',
    exchangeSource: 'Conversions calculated with the updated daily rate.',
    languageLabel: 'Language',
    currencyLabel: 'Currency',
    verified: 'Verified',
    whatsappDefault: 'Hi, I want to quote a vehicle with Easy Rent.',
    whatsappVehicle: 'Hi, I want to {{label}} the {{vehicle}}.',
    benefits: [
      {
        icon: 'map',
        title: 'Delivery in Medellín',
        text: 'We bring the vehicle to your hotel, apartment or office in Medellín.',
      },
      {
        icon: 'plane',
        title: 'Airport available',
        text: 'Airport pickup and return are available so you can go straight to your vehicle.',
      },
      {
        icon: 'shield',
        title: 'Insurance included',
        text: 'Drive with more peace of mind thanks to coverage included under commercial conditions.',
      },
      {
        icon: 'clock',
        title: 'Fast service',
        text: 'We help you confirm availability, schedules and delivery quickly.',
      },
      {
        icon: 'shield',
        title: 'Guaranteed maintenance',
        text: 'Vehicles inspected under high maintenance, cleaning and operating standards.',
      },
    ],
    requirements: [
      { icon: 'id', title: 'ID or passport', text: 'Valid and legible original document. Your official country ID also works.' },
      { icon: 'license', title: 'Driver’s license', text: 'It must be valid. We accept Colombian or valid international licenses.' },
      {
        icon: 'card',
        title: 'Security deposit',
        text: 'Required depending on the vehicle. Most is returned when the car is delivered back, and the remainder depends on traffic camera report timing.',
      },
    ],
    stats: [
      { value: 'Medellín', label: 'delivery to hotel, apartment or office' },
      { value: 'Rionegro', label: 'airport pickup and return available' },
    ],
    reviews: [
      {
        name: 'María Fernanda López',
        when: '2 weeks ago',
        quote:
          'Excellent rental service. The process was easy and fast on WhatsApp. The vehicle was spotless and the personal attention made the difference.',
      },
      {
        name: 'Carlos Andrés Ruiz',
        when: '1 month ago',
        quote:
          'I rented a Fortuner for a family trip and we loved it. The vehicle was very clean, delivered on time and prices were clear.',
      },
      {
        name: 'Jorge Luis Ramírez',
        when: '2 months ago',
        quote:
          'I have rented several times with Easy Rent and it is always flawless. You can notice the care of the car and the team’s attention.',
      },
    ],
  },
  it: {
    ariaNav: 'Principale',
    navFleet: 'Flotta',
    navBenefits: 'Vantaggi',
    navRequirements: 'Requisiti',
    navReviews: 'Recensioni',
    quoteWhatsapp: 'Preventivo su WhatsApp',
    quote: 'Preventivo',
    viewFleet: 'Vedi flotta',
    viewDetails: 'Dettagli',
    backToFleet: 'Torna alla flotta',
    heroEyebrow: 'Noleggio auto a Medellín',
    heroTitle: 'Scegli l’auto giusta per il tuo viaggio a Medellín.',
    heroCopy:
      'Dalle compatte automatiche ai SUV per famiglie o soggiorni premium. Consegna a Medellín e ritiro in aeroporto disponibili.',
    heroProofTitle: 'Vedi il veicolo prima di prenotare',
    heroProofCopy: 'Possiamo inviarti foto aggiornate e coordinare una videochiamata per vedere l’auto di persona.',
    baseRate: 'Prezzo 1 giorno',
    normalDailyRate: 'Tariffa giornaliera normale',
    priceOneDay: 'Prezzo 1 giorno',
    perDay: 'al giorno',
    perDayShort: '/giorno',
    total: 'Totale',
    fromDays: 'da {{days}} giorni',
    daysPlus: '+ {{days}} giorni',
    minRental: 'Noleggio minimo di {{days}} giorni.',
    monthlyPromo: 'Promozione mensile',
    monthlyFreeDayNote:
      'Include {{freeDays}} giorni senza addebito per pico y placa. Paghi {{billedDays}} di {{totalDays}} giorni; puoi comunque usare il veicolo negli orari consentiti.',
    fleetEyebrow: 'Flotta disponibile',
    fleetTitle: 'Scegli l’auto con cui goderti Medellín.',
    fleetCopy: 'Opzioni economiche, executive e familiari. Noleggio minimo di {{days}} giorni.',
    promotionsTitle: 'Promozioni per numero di giorni',
    benefitsEyebrow: 'Vantaggi Easy Rent',
    benefitsTitle: 'Tutto ciò che serve per noleggiare con tranquillità a Medellín.',
    requirementsEyebrow: 'Requisiti',
    requirementsTitle: 'Requisiti chiari per ritirare il veicolo senza complicazioni.',
    reviewsEyebrow: 'Recensioni',
    reviewsTitle: 'Cosa dicono i nostri clienti.',
    reviewsCopy: 'Esperienze reali di persone che hanno già noleggiato con Easy Rent.',
    finalEyebrow: 'Prenota il tuo veicolo',
    finalTitle: 'Dicci date, zona di consegna e auto di interesse.',
    finalCopy: 'Rispondiamo con disponibilità, condizioni e dettagli di consegna.',
    footerTitle: 'Noleggia la tua auto a Medellín con consegna facile e assistenza rapida.',
    location: 'Posizione',
    openMaps: 'Apri in Google Maps',
    missingTitle: 'Veicolo non trovato',
    missingCopy: 'Torniamo alla flotta per continuare la ricerca.',
    home: 'Vai alla home',
    idealFor: 'Ideale per',
    includes: 'Include',
    features: 'Caratteristiche',
    maintenanceTitle: 'Manutenzione garantita',
    maintenanceCopy:
      'Ogni veicolo viene consegnato secondo alti standard di manutenzione preventiva, pulizia e controllo operativo.',
    regularRateNote: 'Tariffa normale 1 giorno: {{price}}. Noleggio minimo di {{days}} giorni.',
    reservationTitle: 'Prenota con il 10%',
    reservationCopy:
      'Qualsiasi veicolo si prenota con il 10% del valore. Se vuoi vederlo di persona, puoi richiedere una videochiamata prima del noleggio.',
    exchangeFallback: 'Impossibile aggiornare i tassi esterni. Prezzi mostrati in COP.',
    exchangeSource: 'Conversioni calcolate con il tasso giornaliero aggiornato.',
    languageLabel: 'Lingua',
    currencyLabel: 'Valuta',
    verified: 'Verificato',
    whatsappDefault: 'Ciao, vorrei un preventivo per un veicolo con Easy Rent.',
    whatsappVehicle: 'Ciao, vorrei {{label}} la {{vehicle}}.',
    benefits: [
      { icon: 'map', title: 'Consegna a Medellín', text: 'Portiamo il veicolo in hotel, appartamento o ufficio a Medellín.' },
      { icon: 'plane', title: 'Aeroporto disponibile', text: 'Ritiro e consegna in aeroporto disponibili per arrivare direttamente al veicolo.' },
      { icon: 'shield', title: 'Assicurazione inclusa', text: 'Guida con più tranquillità grazie alla copertura inclusa secondo condizioni commerciali.' },
      { icon: 'clock', title: 'Assistenza rapida', text: 'Ti aiutiamo a confermare disponibilità, orari e consegna rapidamente.' },
      { icon: 'shield', title: 'Manutenzione garantita', text: 'Veicoli controllati secondo alti standard di manutenzione, pulizia e operatività.' },
    ],
    requirements: [
      { icon: 'id', title: 'Documento o passaporto', text: 'Documento originale valido e leggibile. Va bene anche il documento ufficiale del tuo paese.' },
      { icon: 'license', title: 'Patente di guida', text: 'Deve essere valida. Accettiamo patente colombiana o internazionale valida.' },
      { icon: 'card', title: 'Deposito cauzionale', text: 'Richiesto in base al veicolo. La maggior parte viene restituita alla riconsegna; il resto dipende dai tempi dei report multe.' },
    ],
    stats: [
      { value: 'Medellín', label: 'consegna in hotel, appartamento o ufficio' },
      { value: 'Rionegro', label: 'ritiro e consegna in aeroporto disponibili' },
    ],
    reviews: reviews,
  },
  de: {
    ariaNav: 'Hauptnavigation',
    navFleet: 'Flotte',
    navBenefits: 'Vorteile',
    navRequirements: 'Anforderungen',
    navReviews: 'Bewertungen',
    quoteWhatsapp: 'Anfrage per WhatsApp',
    quote: 'Anfragen',
    viewFleet: 'Flotte ansehen',
    viewDetails: 'Details',
    backToFleet: 'Zurück zur Flotte',
    heroEyebrow: 'Autovermietung in Medellín',
    heroTitle: 'Wähle das passende Auto für deine Reise in Medellín.',
    heroCopy:
      'Von automatischen Kompaktwagen bis zu SUVs für Familie oder Premium-Aufenthalt. Lieferung in Medellín und Abholung am Flughafen möglich.',
    heroProofTitle: 'Fahrzeug vor der Buchung ansehen',
    heroProofCopy: 'Wir können aktuelle Fotos senden und einen Videoanruf koordinieren, damit du das Auto vorab siehst.',
    baseRate: 'Preis 1 Tag',
    normalDailyRate: 'Normaler Tagespreis',
    priceOneDay: 'Preis 1 Tag',
    perDay: 'pro Tag',
    perDayShort: '/Tag',
    total: 'Gesamt',
    fromDays: 'ab {{days}} Tagen',
    daysPlus: '+ {{days}} Tage',
    minRental: 'Mindestmiete {{days}} Tage.',
    monthlyPromo: 'Monatsaktion',
    monthlyFreeDayNote:
      'Enthält {{freeDays}} kostenlose Tage wegen Pico-y-Placa-Regelung. Berechnet werden {{billedDays}} von {{totalDays}} Tagen; in erlaubten Zeiten kannst du das Fahrzeug trotzdem nutzen.',
    fleetEyebrow: 'Verfügbare Flotte',
    fleetTitle: 'Wähle das Auto, mit dem du Medellín genießt.',
    fleetCopy: 'Economy-, Executive- und Familienoptionen. Mindestmiete {{days}} Tage.',
    promotionsTitle: 'Aktionen nach Mietdauer',
    benefitsEyebrow: 'Easy Rent Vorteile',
    benefitsTitle: 'Alles, was du für eine entspannte Miete in Medellín brauchst.',
    requirementsEyebrow: 'Anforderungen',
    requirementsTitle: 'Klare Anforderungen für eine unkomplizierte Fahrzeugübergabe.',
    reviewsEyebrow: 'Bewertungen',
    reviewsTitle: 'Was unsere Kunden sagen.',
    reviewsCopy: 'Echte Erfahrungen von Menschen, die bereits bei Easy Rent gemietet haben.',
    finalEyebrow: 'Fahrzeug buchen',
    finalTitle: 'Nenne uns Datum, Lieferzone und dein Wunschauto.',
    finalCopy: 'Wir antworten mit Verfügbarkeit, Bedingungen und Lieferdetails.',
    footerTitle: 'Miete dein Auto in Medellín mit einfacher Lieferung und schnellem Service.',
    location: 'Standort',
    openMaps: 'In Google Maps öffnen',
    missingTitle: 'Fahrzeug nicht gefunden',
    missingCopy: 'Zurück zur Flotte und weiter suchen.',
    home: 'Zur Startseite',
    idealFor: 'Ideal für',
    includes: 'Inklusive',
    features: 'Merkmale',
    maintenanceTitle: 'Garantierte Wartung',
    maintenanceCopy:
      'Jedes Fahrzeug wird nach hohen Standards für vorbeugende Wartung, Reinigung und Funktionsprüfung übergeben.',
    regularRateNote: 'Normaler 1-Tagespreis: {{price}}. Mindestmiete {{days}} Tage.',
    reservationTitle: 'Mit 10% reservieren',
    reservationCopy:
      'Jedes Fahrzeug kann mit 10% des Wertes reserviert werden. Wenn du es vorab sehen möchtest, kannst du vor der Miete einen Videoanruf anfragen.',
    exchangeFallback: 'Externe Wechselkurse konnten nicht aktualisiert werden. Preise werden in COP angezeigt.',
    exchangeSource: 'Umrechnungen mit aktualisiertem Tageskurs berechnet.',
    languageLabel: 'Sprache',
    currencyLabel: 'Währung',
    verified: 'Verifiziert',
    whatsappDefault: 'Hallo, ich möchte ein Fahrzeug bei Easy Rent anfragen.',
    whatsappVehicle: 'Hallo, ich möchte den {{vehicle}} {{label}}.',
    benefits: [
      { icon: 'map', title: 'Lieferung in Medellín', text: 'Wir bringen das Fahrzeug zu Hotel, Apartment oder Büro in Medellín.' },
      { icon: 'plane', title: 'Flughafen verfügbar', text: 'Abholung und Rückgabe am Flughafen sind verfügbar, damit du direkt zum Fahrzeug kommst.' },
      { icon: 'shield', title: 'Versicherung inklusive', text: 'Fahre entspannter dank eingeschlossener Deckung gemäß Geschäftsbedingungen.' },
      { icon: 'clock', title: 'Schneller Service', text: 'Wir helfen schnell bei Verfügbarkeit, Zeiten und Lieferung.' },
      { icon: 'shield', title: 'Garantierte Wartung', text: 'Fahrzeuge nach hohen Standards für Wartung, Reinigung und Betrieb geprüft.' },
    ],
    requirements: [
      { icon: 'id', title: 'Ausweis oder Reisepass', text: 'Gültiges und lesbares Originaldokument. Auch ein offizieller Ausweis deines Landes ist möglich.' },
      { icon: 'license', title: 'Führerschein', text: 'Er muss gültig sein. Wir akzeptieren kolumbianische oder gültige internationale Führerscheine.' },
      { icon: 'card', title: 'Kaution', text: 'Je nach Fahrzeug erforderlich. Der Großteil wird bei Rückgabe erstattet; der Rest hängt von möglichen Verkehrsberichten ab.' },
    ],
    stats: [
      { value: 'Medellín', label: 'Lieferung zu Hotel, Apartment oder Büro' },
      { value: 'Rionegro', label: 'Abholung und Rückgabe am Flughafen verfügbar' },
    ],
    reviews: reviews,
  },
  fr: {
    ariaNav: 'Principal',
    navFleet: 'Flotte',
    navBenefits: 'Avantages',
    navRequirements: 'Conditions',
    navReviews: 'Avis',
    quoteWhatsapp: 'Devis sur WhatsApp',
    quote: 'Devis',
    viewFleet: 'Voir la flotte',
    viewDetails: 'Détails',
    backToFleet: 'Retour à la flotte',
    heroEyebrow: 'Location de voitures à Medellín',
    heroTitle: 'Choisissez la voiture idéale pour votre voyage à Medellín.',
    heroCopy:
      'Des compactes automatiques aux SUV pour famille ou séjour premium. Livraison à Medellín et retrait à l’aéroport disponibles.',
    heroProofTitle: 'Voir le véhicule avant de réserver',
    heroProofCopy: 'Nous pouvons envoyer des photos actuelles et organiser un appel vidéo pour voir la voiture de première main.',
    baseRate: 'Prix 1 jour',
    normalDailyRate: 'Tarif journalier normal',
    priceOneDay: 'Prix 1 jour',
    perDay: 'par jour',
    perDayShort: '/jour',
    total: 'Total',
    fromDays: 'dès {{days}} jours',
    daysPlus: '+ {{days}} jours',
    minRental: 'Location minimale de {{days}} jours.',
    monthlyPromo: 'Promotion mensuelle',
    monthlyFreeDayNote:
      'Inclut {{freeDays}} jours sans frais pour pico y placa. Vous payez {{billedDays}} sur {{totalDays}} jours; vous pouvez quand même utiliser le véhicule aux heures autorisées.',
    fleetEyebrow: 'Flotte disponible',
    fleetTitle: 'Choisissez la voiture avec laquelle profiter de Medellín.',
    fleetCopy: 'Options économiques, exécutives et familiales. Location minimale de {{days}} jours.',
    promotionsTitle: 'Promotions selon le nombre de jours',
    benefitsEyebrow: 'Avantages Easy Rent',
    benefitsTitle: 'Tout ce qu’il faut pour louer sereinement à Medellín.',
    requirementsEyebrow: 'Conditions',
    requirementsTitle: 'Des conditions claires pour récupérer votre véhicule sans complication.',
    reviewsEyebrow: 'Avis',
    reviewsTitle: 'Ce que disent nos clients.',
    reviewsCopy: 'Expériences réelles de personnes ayant déjà loué avec Easy Rent.',
    finalEyebrow: 'Réservez votre véhicule',
    finalTitle: 'Indiquez dates, zone de livraison et voiture souhaitée.',
    finalCopy: 'Nous répondrons avec disponibilité, conditions et détails de livraison.',
    footerTitle: 'Louez votre voiture à Medellín avec livraison facile et service rapide.',
    location: 'Emplacement',
    openMaps: 'Ouvrir dans Google Maps',
    missingTitle: 'Véhicule introuvable',
    missingCopy: 'Revenons à la flotte pour continuer la recherche.',
    home: 'Accueil',
    idealFor: 'Idéal pour',
    includes: 'Inclus',
    features: 'Caractéristiques',
    maintenanceTitle: 'Entretien garanti',
    maintenanceCopy:
      'Chaque véhicule est livré selon des standards élevés d’entretien préventif, de nettoyage et de contrôle opérationnel.',
    regularRateNote: 'Tarif normal 1 jour : {{price}}. Location minimale de {{days}} jours.',
    reservationTitle: 'Réservez avec 10%',
    reservationCopy:
      'Tout véhicule peut être réservé avec 10% de sa valeur. Si vous souhaitez le voir de première main, vous pouvez demander un appel vidéo avant la location.',
    exchangeFallback: 'Impossible de mettre à jour les taux externes. Prix affichés en COP.',
    exchangeSource: 'Conversions calculées avec le taux quotidien mis à jour.',
    languageLabel: 'Langue',
    currencyLabel: 'Devise',
    verified: 'Vérifié',
    whatsappDefault: 'Bonjour, je souhaite un devis pour un véhicule avec Easy Rent.',
    whatsappVehicle: 'Bonjour, je souhaite {{label}} le {{vehicle}}.',
    benefits: [
      { icon: 'map', title: 'Livraison à Medellín', text: 'Nous livrons le véhicule à l’hôtel, appartement ou bureau à Medellín.' },
      { icon: 'plane', title: 'Aéroport disponible', text: 'Retrait et retour à l’aéroport disponibles pour rejoindre directement votre véhicule.' },
      { icon: 'shield', title: 'Assurance incluse', text: 'Conduisez plus sereinement grâce à une couverture incluse selon les conditions commerciales.' },
      { icon: 'clock', title: 'Service rapide', text: 'Nous aidons à confirmer rapidement disponibilité, horaires et livraison.' },
      { icon: 'shield', title: 'Entretien garanti', text: 'Véhicules vérifiés selon des standards élevés d’entretien, nettoyage et fonctionnement.' },
    ],
    requirements: [
      { icon: 'id', title: 'Pièce d’identité ou passeport', text: 'Document original valide et lisible. Une pièce officielle de votre pays convient aussi.' },
      { icon: 'license', title: 'Permis de conduire', text: 'Il doit être valide. Nous acceptons les permis colombiens ou internationaux valides.' },
      { icon: 'card', title: 'Dépôt de garantie', text: 'Demandé selon le véhicule. La majeure partie est rendue à la restitution; le reste dépend des délais de signalement des amendes.' },
    ],
    stats: [
      { value: 'Medellín', label: 'livraison à hôtel, appartement ou bureau' },
      { value: 'Rionegro', label: 'retrait et retour à l’aéroport disponibles' },
    ],
    reviews: reviews,
  },
}

const vehicleTranslations = {
  es: {
    'toyota-fortuner-27': {
      category: 'SUV 7 puestos',
      shortDescription: 'La opción más amplia para familias, grupos y viajes con equipaje.',
      fitTitle: 'Viajes familiares, traslados con equipaje y recorridos más largos.',
      fitCopy:
        'La Fortuner es la propuesta más robusta de la flota. Tiene una presencia fuerte, buena altura y espacio suficiente para moverse con comodidad.',
      fuel: 'Gasolina',
      transmission: 'Automático',
      included: [
        'Atención por WhatsApp para disponibilidad y entrega',
        'Entrega en Medellín según zona',
        'Opción de recogida o entrega en aeropuerto',
        'Seguro incluido según condiciones comerciales',
      ],
      highlights: ['7 puestos', 'Transmisión automática', 'SUV amplia y cómoda', 'Ideal para equipaje'],
    },
    'mazda-cx30-25': {
      category: 'SUV premium',
      shortDescription: 'SUV elegante para quienes quieren presencia, comodidad y mejor acabado.',
      fitTitle: 'Perfecta para viajes ejecutivos, parejas o estancias con enfoque premium.',
      fitCopy:
        'La CX-30 es la opción más refinada visualmente. Es una SUV moderna con mejor percepción de diseño y confort.',
      fuel: 'Gasolina',
      transmission: 'Automático',
      included: ['Atención directa por WhatsApp', 'Entrega en Medellín', 'Tarifa premium con vehículo bien presentado', 'Soporte para recogida y devolución'],
      highlights: ['5 puestos', 'Motor 2.5', 'SUV moderna', 'Interior más premium'],
    },
    'mazda-2-15': {
      category: 'Compacto urbano',
      shortDescription: 'Compacto ágil para ciudad, práctico y con mejor sensación de manejo.',
      fitTitle: 'Ideal para ciudad, trayectos cortos y viajeros que buscan equilibrio.',
      fitCopy:
        'El Mazda 2 combina practicidad, buen diseño y comodidad para quienes quieren moverse por la ciudad con un nivel superior al de un compacto básico.',
      fuel: 'Gasolina',
      transmission: 'Automático',
      included: ['Tarifa diaria clara', 'Atención y cotización rápida por WhatsApp', 'Buena opción para ciudad y estancias cortas', 'Entrega según disponibilidad'],
      highlights: ['5 puestos', 'Motor 1.5', 'Compacto cómodo', 'Buen balance precio-calidad'],
    },
    'kia-picanto-125': {
      category: 'Económico automático',
      shortDescription: 'La puerta de entrada de la flota: pequeño, práctico y fácil de rentar.',
      fitTitle: 'La opción más económica para moverse dentro de Medellín.',
      fitCopy:
        'El Picanto es una opción práctica para quienes buscan economía, facilidad de manejo y movilidad ágil dentro de Medellín.',
      fuel: 'Gasolina',
      transmission: 'Automático',
      included: ['Tarifa de entrada más competitiva de la flota', 'Ideal para ciudad y trayectos cortos', 'Gestión rápida por WhatsApp', 'Entrega dentro de Medellín'],
      highlights: ['5 puestos', 'Automático', 'Bajo consumo', 'Fácil de estacionar'],
    },
  },
  en: {
    'toyota-fortuner-27': {
      category: '7-seat SUV',
      shortDescription: 'The roomiest option for families, groups and trips with luggage.',
      fitTitle: 'Family trips, luggage transfers and longer routes.',
      fitCopy: 'The Fortuner is the most robust option in the fleet, with strong presence, good height and enough room to move comfortably.',
      fuel: 'Gasoline',
      transmission: 'Automatic',
      included: ['WhatsApp support for availability and delivery', 'Delivery in Medellín depending on area', 'Airport pickup or return option', 'Insurance included under commercial conditions'],
      highlights: ['7 seats', 'Automatic transmission', 'Spacious and comfortable SUV', 'Great for luggage'],
    },
    'mazda-cx30-25': {
      category: 'Premium SUV',
      shortDescription: 'An elegant SUV for drivers who want presence, comfort and a refined finish.',
      fitTitle: 'Perfect for business trips, couples or premium stays.',
      fitCopy: 'The CX-30 is the most visually refined option: a modern SUV with a stronger sense of design and comfort.',
      fuel: 'Gasoline',
      transmission: 'Automatic',
      included: ['Direct WhatsApp support', 'Delivery in Medellín', 'Premium rate with a well-presented vehicle', 'Pickup and return support'],
      highlights: ['5 seats', '2.5 engine', 'Modern SUV', 'More premium interior'],
    },
    'mazda-2-15': {
      category: 'Urban compact',
      shortDescription: 'An agile city compact, practical and pleasant to drive.',
      fitTitle: 'Ideal for city routes, short trips and travelers seeking balance.',
      fitCopy: 'The Mazda 2 blends practicality, good design and comfort for people who want a step above a basic compact.',
      fuel: 'Gasoline',
      transmission: 'Automatic',
      included: ['Clear daily rate', 'Fast WhatsApp quote and service', 'Good option for city and short stays', 'Delivery depending on availability'],
      highlights: ['5 seats', '1.5 engine', 'Comfortable compact', 'Good price-quality balance'],
    },
    'kia-picanto-125': {
      category: 'Automatic economy',
      shortDescription: 'The entry point of the fleet: small, practical and easy to rent.',
      fitTitle: 'The most economical option for moving around Medellín.',
      fitCopy: 'The Picanto is a practical option for people looking for economy, easy handling and agile mobility in Medellín.',
      fuel: 'Gasoline',
      transmission: 'Automatic',
      included: ['Most competitive entry rate in the fleet', 'Ideal for city and short routes', 'Fast WhatsApp handling', 'Delivery in Medellín'],
      highlights: ['5 seats', 'Automatic', 'Low consumption', 'Easy to park'],
    },
  },
}

vehicleTranslations.it = {
  'toyota-fortuner-27': {
    category: 'SUV 7 posti',
    shortDescription: 'L’opzione più spaziosa per famiglie, gruppi e viaggi con bagagli.',
    fitTitle: 'Viaggi in famiglia, trasferimenti con bagagli e percorsi più lunghi.',
    fitCopy: 'La Fortuner è l’opzione più robusta della flotta, con presenza forte, buona altezza e spazio per muoversi comodamente.',
    fuel: 'Benzina',
    transmission: 'Automatico',
    included: ['Assistenza WhatsApp per disponibilità e consegna', 'Consegna a Medellín secondo zona', 'Opzione ritiro o consegna in aeroporto', 'Assicurazione inclusa secondo condizioni commerciali'],
    highlights: ['7 posti', 'Cambio automatico', 'SUV spazioso e comodo', 'Ideale per bagagli'],
  },
  'mazda-cx30-25': {
    category: 'SUV premium',
    shortDescription: 'SUV elegante per chi cerca presenza, comfort e finiture migliori.',
    fitTitle: 'Perfetta per viaggi di lavoro, coppie o soggiorni premium.',
    fitCopy: 'La CX-30 è l’opzione visivamente più raffinata: una SUV moderna con migliore percezione di design e comfort.',
    fuel: 'Benzina',
    transmission: 'Automatico',
    included: ['Assistenza diretta su WhatsApp', 'Consegna a Medellín', 'Tariffa premium con veicolo ben presentato', 'Supporto per ritiro e restituzione'],
    highlights: ['5 posti', 'Motore 2.5', 'SUV moderna', 'Interni più premium'],
  },
  'mazda-2-15': {
    category: 'Compatta urbana',
    shortDescription: 'Compatta agile per la città, pratica e piacevole da guidare.',
    fitTitle: 'Ideale per città, tragitti brevi e viaggiatori che cercano equilibrio.',
    fitCopy: 'La Mazda 2 combina praticità, buon design e comfort per chi vuole un livello superiore a una compatta base.',
    fuel: 'Benzina',
    transmission: 'Automatico',
    included: ['Tariffa giornaliera chiara', 'Preventivo rapido via WhatsApp', 'Buona opzione per città e soggiorni brevi', 'Consegna secondo disponibilità'],
    highlights: ['5 posti', 'Motore 1.5', 'Compatta comoda', 'Buon equilibrio prezzo-qualità'],
  },
  'kia-picanto-125': {
    category: 'Economica automatica',
    shortDescription: 'L’ingresso alla flotta: piccola, pratica e facile da noleggiare.',
    fitTitle: 'L’opzione più economica per muoversi dentro Medellín.',
    fitCopy: 'La Picanto è pratica per chi cerca economia, facilità di guida e mobilità agile a Medellín.',
    fuel: 'Benzina',
    transmission: 'Automatico',
    included: ['Tariffa d’ingresso più competitiva della flotta', 'Ideale per città e tragitti brevi', 'Gestione rapida via WhatsApp', 'Consegna dentro Medellín'],
    highlights: ['5 posti', 'Automatica', 'Basso consumo', 'Facile da parcheggiare'],
  },
}

vehicleTranslations.de = {
  'toyota-fortuner-27': {
    category: 'SUV mit 7 Sitzen',
    shortDescription: 'Die geräumigste Option für Familien, Gruppen und Reisen mit Gepäck.',
    fitTitle: 'Familienreisen, Transfers mit Gepäck und längere Strecken.',
    fitCopy: 'Der Fortuner ist die robusteste Option der Flotte, mit starker Präsenz, guter Höhe und viel Platz für komfortables Reisen.',
    fuel: 'Benzin',
    transmission: 'Automatik',
    included: ['WhatsApp-Service für Verfügbarkeit und Lieferung', 'Lieferung in Medellín je nach Zone', 'Abholung oder Rückgabe am Flughafen möglich', 'Versicherung gemäß Geschäftsbedingungen inklusive'],
    highlights: ['7 Sitze', 'Automatikgetriebe', 'Geräumiger und komfortabler SUV', 'Ideal für Gepäck'],
  },
  'mazda-cx30-25': {
    category: 'Premium-SUV',
    shortDescription: 'Ein eleganter SUV für alle, die Präsenz, Komfort und hochwertigere Ausstattung suchen.',
    fitTitle: 'Perfekt für Geschäftsreisen, Paare oder Premium-Aufenthalte.',
    fitCopy: 'Der CX-30 ist die optisch raffinierteste Option: ein moderner SUV mit stärkerem Design- und Komfortgefühl.',
    fuel: 'Benzin',
    transmission: 'Automatik',
    included: ['Direkter WhatsApp-Service', 'Lieferung in Medellín', 'Premium-Tarif mit gepflegtem Fahrzeug', 'Unterstützung bei Abholung und Rückgabe'],
    highlights: ['5 Sitze', 'Motor 2.5', 'Moderner SUV', 'Premium-Innenraum'],
  },
  'mazda-2-15': {
    category: 'Stadt-Kompaktwagen',
    shortDescription: 'Ein wendiger Kompaktwagen für die Stadt, praktisch und angenehm zu fahren.',
    fitTitle: 'Ideal für Stadtfahrten, kurze Strecken und Reisende, die Balance suchen.',
    fitCopy: 'Der Mazda 2 verbindet Praktikabilität, gutes Design und Komfort für alle, die mehr als einen einfachen Kompaktwagen möchten.',
    fuel: 'Benzin',
    transmission: 'Automatik',
    included: ['Klarer Tagestarif', 'Schnelle Anfrage per WhatsApp', 'Gute Option für Stadt und kurze Aufenthalte', 'Lieferung je nach Verfügbarkeit'],
    highlights: ['5 Sitze', 'Motor 1.5', 'Komfortabler Kompaktwagen', 'Gutes Preis-Leistungs-Verhältnis'],
  },
  'kia-picanto-125': {
    category: 'Automatik Economy',
    shortDescription: 'Der Einstieg in die Flotte: klein, praktisch und einfach zu mieten.',
    fitTitle: 'Die günstigste Option, um sich in Medellín zu bewegen.',
    fitCopy: 'Der Picanto ist praktisch für alle, die Wirtschaftlichkeit, einfache Handhabung und wendige Mobilität in Medellín suchen.',
    fuel: 'Benzin',
    transmission: 'Automatik',
    included: ['Wettbewerbsfähigster Einstiegstarif der Flotte', 'Ideal für Stadt und kurze Strecken', 'Schnelle Abwicklung per WhatsApp', 'Lieferung in Medellín'],
    highlights: ['5 Sitze', 'Automatik', 'Niedriger Verbrauch', 'Einfach zu parken'],
  },
}

vehicleTranslations.fr = {
  'toyota-fortuner-27': {
    category: 'SUV 7 places',
    shortDescription: 'L’option la plus spacieuse pour familles, groupes et voyages avec bagages.',
    fitTitle: 'Voyages en famille, transferts avec bagages et trajets plus longs.',
    fitCopy: 'Le Fortuner est l’option la plus robuste de la flotte, avec une forte présence, une bonne hauteur et assez d’espace pour voyager confortablement.',
    fuel: 'Essence',
    transmission: 'Automatique',
    included: ['Assistance WhatsApp pour disponibilité et livraison', 'Livraison à Medellín selon la zone', 'Option retrait ou retour à l’aéroport', 'Assurance incluse selon conditions commerciales'],
    highlights: ['7 places', 'Transmission automatique', 'SUV spacieux et confortable', 'Idéal pour les bagages'],
  },
  'mazda-cx30-25': {
    category: 'SUV premium',
    shortDescription: 'SUV élégant pour ceux qui veulent présence, confort et meilleure finition.',
    fitTitle: 'Parfait pour voyages d’affaires, couples ou séjours premium.',
    fitCopy: 'Le CX-30 est l’option la plus raffinée visuellement : un SUV moderne avec une meilleure perception de design et de confort.',
    fuel: 'Essence',
    transmission: 'Automatique',
    included: ['Assistance directe sur WhatsApp', 'Livraison à Medellín', 'Tarif premium avec véhicule bien présenté', 'Support pour retrait et retour'],
    highlights: ['5 places', 'Moteur 2.5', 'SUV moderne', 'Intérieur plus premium'],
  },
  'mazda-2-15': {
    category: 'Compacte urbaine',
    shortDescription: 'Compacte agile pour la ville, pratique et agréable à conduire.',
    fitTitle: 'Idéale pour la ville, les courts trajets et les voyageurs cherchant l’équilibre.',
    fitCopy: 'La Mazda 2 combine praticité, bon design et confort pour ceux qui veulent mieux qu’une compacte basique.',
    fuel: 'Essence',
    transmission: 'Automatique',
    included: ['Tarif journalier clair', 'Devis rapide sur WhatsApp', 'Bonne option pour ville et courts séjours', 'Livraison selon disponibilité'],
    highlights: ['5 places', 'Moteur 1.5', 'Compacte confortable', 'Bon rapport prix-qualité'],
  },
  'kia-picanto-125': {
    category: 'Économique automatique',
    shortDescription: 'L’entrée de gamme de la flotte : petite, pratique et facile à louer.',
    fitTitle: 'L’option la plus économique pour se déplacer dans Medellín.',
    fitCopy: 'La Picanto est pratique pour ceux qui cherchent économie, conduite facile et mobilité agile à Medellín.',
    fuel: 'Essence',
    transmission: 'Automatique',
    included: ['Tarif d’entrée le plus compétitif de la flotte', 'Idéale pour ville et courts trajets', 'Gestion rapide sur WhatsApp', 'Livraison dans Medellín'],
    highlights: ['5 places', 'Automatique', 'Faible consommation', 'Facile à stationner'],
  },
}

const exchangeRateUrl = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/cop.json'

function interpolate(template, values) {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{{${key}}}`, value),
    template,
  )
}

function useExchangeRates(selectedCurrency, setSelectedCurrency) {
  const [rates, setRates] = useState({ COP: 1 })
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let isMounted = true

    async function loadRates() {
      try {
        const response = await fetch(exchangeRateUrl)

        if (!response.ok) {
          throw new Error('Exchange rate request failed')
        }

        const data = await response.json()
        const applyGoogleReferenceMargin = (copToCurrencyRate) => {
          const copPerCurrency = 1 / copToCurrencyRate
          return 1 / (copPerCurrency + googleReferenceMarginCop)
        }

        const nextRates = {
          COP: 1,
          USD: applyGoogleReferenceMargin(data?.cop?.usd),
          EUR: applyGoogleReferenceMargin(data?.cop?.eur),
        }

        if (!nextRates.USD || !nextRates.EUR) {
          throw new Error('Exchange rate payload incomplete')
        }

        if (isMounted) {
          setRates(nextRates)
          setStatus('ready')
        }
      } catch {
        if (isMounted) {
          setRates({ COP: 1 })
          setStatus('failed')
        }
      }
    }

    loadRates()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (status === 'failed' && selectedCurrency !== 'COP') {
      setSelectedCurrency('COP')
    }
  }, [selectedCurrency, setSelectedCurrency, status])

  return { rates, status }
}

function formatPriceFromCop(value, currency, rates) {
  const convertedValue = value * (rates[currency] ?? 1)
  const formattedValue = new Intl.NumberFormat(currencyLocales[currency], {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(convertedValue)

  return `${formattedValue} ${currency}`
}

function buildPromotions(pricePerDay) {
  return rentalTerms.promotions.map((promotion) => {
    const discountedDayRate = Math.round(pricePerDay * (1 - promotion.discount / 100))
    const freeDays = promotion.minDays >= 30 ? Math.floor(promotion.minDays / 7) : 0
    const billedDays = promotion.minDays - freeDays
    const total = discountedDayRate * billedDays

    return {
      ...promotion,
      billedDays,
      discountedDayRate,
      freeDays,
      total,
    }
  })
}

function getVehicleCopy(vehicle, language) {
  const translatedCopy = vehicleTranslations[language]?.[vehicle.slug]

  if (translatedCopy) {
    return translatedCopy
  }

  if (vehicle.slug === 'toyota-fortuner-blanca-27' && language !== 'es') {
    return vehicleTranslations[language]?.['toyota-fortuner-27'] ?? vehicleTranslations.en['toyota-fortuner-27']
  }

  return {
    category: vehicle.category,
    shortDescription: vehicle.shortDescription,
    fitTitle: vehicle.fitTitle,
    fitCopy: vehicle.fitCopy,
    fuel: vehicle.fuel,
    transmission: vehicle.transmission,
    included: vehicle.included,
    highlights: vehicle.highlights,
  }
}

function buildWhatsappHref(vehicleName, t, label = t.quote.toLowerCase()) {
  const baseMessage = vehicleName
    ? interpolate(t.whatsappVehicle, { label, vehicle: vehicleName })
    : t.whatsappDefault

  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(baseMessage)}`
}

const quoteCalculatorCopy = {
  es: {
    eyebrow: 'Cotizador',
    title: 'Calcula tu renta antes de escribirnos.',
    copy: 'Elige vehículo, fechas y manejo de pico y placa. Te dejamos el mensaje listo para confirmar disponibilidad por WhatsApp.',
    vehicle: 'Vehículo',
    startDate: 'Fecha inicial',
    endDate: 'Fecha final',
    picoMode: 'Pico y placa',
    discountPico: 'Descontar día de pico y placa',
    permitPico: 'Con permiso para día de pico y placa',
    days: 'Días del rango',
    billedDays: 'Días cobrados',
    discount: 'Descuento aplicado',
    dailyRate: 'Tarifa diaria aplicada',
    subtotal: 'Total estimado',
    reserve: 'Reserva 10%',
    noDiscount: 'Sin descuento',
    freeDayNote:
      'Descontamos 1 día por semana por pico y placa. Si prefieres usarlo completo con permiso, se cobran todos los días.',
    permitNote: 'Con permiso de pico y placa se cobran todos los días del rango.',
    minDaysWarning: 'La renta mínima es de {{days}} días.',
    send: 'Enviar cotización por WhatsApp',
  },
}

function getCalculatorCopy(language) {
  return quoteCalculatorCopy[language] ?? quoteCalculatorCopy.es
}

function parseLocalDate(dateValue) {
  if (!dateValue) {
    return null
  }

  const [year, month, day] = dateValue.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function countRentalDays(startDateValue, endDateValue) {
  const startDate = parseLocalDate(startDateValue)
  const endDate = parseLocalDate(endDateValue)

  if (!startDate || !endDate || endDate < startDate) {
    return 0
  }

  const millisecondsPerDay = 24 * 60 * 60 * 1000
  return Math.round((endDate - startDate) / millisecondsPerDay) + 1
}

function datesOverlap(startA, endA, startB, endB) {
  const firstStart = parseLocalDate(startA)
  const firstEnd = parseLocalDate(endA)
  const secondStart = parseLocalDate(startB)
  const secondEnd = parseLocalDate(endB)

  if (!firstStart || !firstEnd || !secondStart || !secondEnd) {
    return false
  }

  return firstStart <= secondEnd && secondStart <= firstEnd
}

function getBestPromotion(days) {
  return rentalTerms.promotions.reduce((bestPromotion, promotion) => {
    if (days >= promotion.minDays && promotion.discount > bestPromotion.discount) {
      return promotion
    }

    return bestPromotion
  }, { minDays: 1, discount: 0 })
}

function buildQuoteCalculation(vehicle, days, picoMode) {
  const promotion = getBestPromotion(days)
  const discountedDayRate = Math.round(vehicle.pricePerDay * (1 - promotion.discount / 100))
  const freeDays = picoMode === 'discount' ? Math.floor(days / 7) : 0
  const billedDays = Math.max(days - freeDays, 0)
  const total = discountedDayRate * billedDays
  const reservation = Math.round(total * 0.1)

  return {
    billedDays,
    discountedDayRate,
    freeDays,
    promotion,
    reservation,
    total,
  }
}

function buildQuoteWhatsappHref({ vehicle, startDate, endDate, days, picoMode, calculation, t }) {
  const picoCopy =
    picoMode === 'discount'
      ? `descontando ${calculation.freeDays} dia(s) por pico y placa`
      : 'con permiso para dia de pico y placa'

  const message = [
    `Hola, quiero cotizar el ${vehicle.name} con Easy Rent.`,
    `Fechas: ${startDate} a ${endDate}.`,
    `Dias del rango: ${days}. Dias cobrados: ${calculation.billedDays}.`,
    `Opcion pico y placa: ${picoCopy}.`,
    `Tarifa base: ${formatPriceFromCop(vehicle.pricePerDay, 'COP', { COP: 1 })}.`,
    `Descuento aplicado: ${calculation.promotion.discount}%. Tarifa diaria: ${formatPriceFromCop(
      calculation.discountedDayRate,
      'COP',
      { COP: 1 },
    )}.`,
    `Total estimado: ${formatPriceFromCop(calculation.total, 'COP', { COP: 1 })}. Reserva 10%: ${formatPriceFromCop(
      calculation.reservation,
      'COP',
      { COP: 1 },
    )}.`,
    'Quiero confirmar disponibilidad y condiciones de entrega.',
  ].join('\n')

  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message || t.whatsappDefault)}`
}

function buildReservationWhatsappHref({
  clientPhone,
  clientName,
  vehicle,
  startDate,
  startTime,
  endDate,
  endTime,
  days,
  picoMode,
  calculation,
  reservationLink,
}) {
  const whatsappTarget = clientPhone.replace(/\D/g, '') || contact.whatsappNumber
  const picoCopy =
    picoMode === 'discount'
      ? `con descuento de ${calculation.freeDays} dia(s) por pico y placa`
      : 'con permiso para dia de pico y placa'
  const greeting = clientName ? `Hola ${clientName},` : 'Hola,'
  const message = [
    `${greeting} te comparto la reserva con Easy Rent A Car.`,
    `Vehiculo: ${vehicle.name}.`,
    `Entrega: ${formatReservationDateTime(startDate, startTime)}.`,
    `Devolucion: ${formatReservationDateTime(endDate, endTime)}.`,
    `Dias del rango: ${days}. Dias cobrados: ${calculation.billedDays}.`,
    `Modalidad: ${picoCopy}.`,
    `Tarifa diaria aplicada: ${formatPriceFromCop(calculation.discountedDayRate, 'COP', { COP: 1 })}.`,
    `Total estimado: ${formatPriceFromCop(calculation.total, 'COP', { COP: 1 })}.`,
    `Pago para reservar el vehiculo (10%): ${formatPriceFromCop(calculation.reservation, 'COP', { COP: 1 })}.`,
    reservationLink ? `Confirma aqui que el vehiculo y las fechas estan bien: ${reservationLink}` : '',
    'La disponibilidad queda sujeta a confirmacion del pago de reserva y datos requeridos.',
  ].filter(Boolean).join('\n')

  return `https://wa.me/${whatsappTarget}?text=${encodeURIComponent(message)}`
}

function buildSavedReservationWhatsappHref(reservation, reservationLink) {
  const whatsappTarget = (reservation.clientPhone || '').replace(/\D/g, '') || contact.whatsappNumber
  const picoCopy =
    reservation.picoMode === 'discount'
      ? `con descuento de ${reservation.freeDays} dia(s) por pico y placa`
      : 'con permiso para dia de pico y placa'
  const greeting = reservation.clientName && reservation.clientName !== 'Cliente por confirmar' ? `Hola ${reservation.clientName},` : 'Hola,'
  const message = [
    `${greeting} te comparto la reserva con Easy Rent A Car.`,
    `Vehiculo: ${reservation.vehicleName}.`,
    `Entrega: ${formatReservationDateTime(reservation.startDate, reservation.startTime)}.`,
    `Devolucion: ${formatReservationDateTime(reservation.endDate, reservation.endTime)}.`,
    `Dias del rango: ${reservation.days}. Dias cobrados: ${reservation.billedDays}.`,
    `Modalidad: ${picoCopy}.`,
    `Tarifa diaria aplicada: ${formatPriceFromCop(reservation.dailyRate, 'COP', { COP: 1 })}.`,
    `Total estimado: ${formatPriceFromCop(reservation.total, 'COP', { COP: 1 })}.`,
    `Pago para reservar el vehiculo (10%): ${formatPriceFromCop(reservation.reservationPayment, 'COP', { COP: 1 })}.`,
    `Confirma aqui que el vehiculo y las fechas estan bien: ${reservationLink}`,
    'La disponibilidad queda sujeta a confirmacion del pago de reserva y datos requeridos.',
  ].join('\n')

  return `https://wa.me/${whatsappTarget}?text=${encodeURIComponent(message)}`
}

function createPublicReservationId() {
  return `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`.toLowerCase()
}

function getDateInputValue(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function addDays(dateValue, amount) {
  const date = parseLocalDate(dateValue)

  if (!date) {
    return ''
  }

  date.setDate(date.getDate() + amount)

  return getDateInputValue(date)
}

function getMonthInputValue(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')

  return `${year}-${month}`
}

function getMonthDays(monthValue) {
  const [year, month] = monthValue.split('-').map(Number)
  const dayCount = new Date(year, month, 0).getDate()

  return Array.from({ length: dayCount }, (_, index) => getDateInputValue(new Date(year, month - 1, index + 1)))
}

function shiftMonth(monthValue, amount) {
  const [year, month] = monthValue.split('-').map(Number)
  const date = new Date(year, month - 1 + amount, 1)

  return getMonthInputValue(date)
}

function formatMonthTitle(monthValue) {
  const [year, month] = monthValue.split('-').map(Number)

  return new Intl.DateTimeFormat('es-CO', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1))
}

function isDateInsideRange(dateValue, startDate, endDate) {
  const date = parseLocalDate(dateValue)
  const start = parseLocalDate(startDate)
  const end = parseLocalDate(endDate)

  if (!date || !start || !end) {
    return false
  }

  return date >= start && date <= end
}

function formatReadableDate(dateValue) {
  const date = parseLocalDate(dateValue)

  if (!date) {
    return dateValue
  }

  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function formatReservationDateTime(dateValue, timeValue) {
  const readableDate = formatReadableDate(dateValue)

  return timeValue ? `${readableDate} a las ${timeValue}` : readableDate
}

function formatCalendarDateTime(dateValue, timeValue) {
  return `${dateValue.replaceAll('-', '')}T${(timeValue || '08:00').replace(':', '')}00`
}

function encodeReservationPayload(payload) {
  const jsonPayload = JSON.stringify(payload)
  const binaryPayload = encodeURIComponent(jsonPayload).replace(/%([0-9A-F]{2})/g, (_, value) =>
    String.fromCharCode(Number.parseInt(value, 16)),
  )

  return window.btoa(binaryPayload).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

function decodeReservationPayload(encodedPayload) {
  const normalizedPayload = encodedPayload.replaceAll('-', '+').replaceAll('_', '/')
  const paddedPayload = normalizedPayload.padEnd(
    normalizedPayload.length + ((4 - (normalizedPayload.length % 4)) % 4),
    '=',
  )
  const jsonPayload = window
    .atob(paddedPayload)
    .split('')
    .map((character) => `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`)
    .join('')

  const payload = JSON.parse(decodeURIComponent(jsonPayload))

  if (payload.v === 'r1') {
    return {
      billedDays: payload.b,
      clientName: payload.cn,
      clientPhone: payload.cp ?? '',
      clientVerified: Boolean(payload.cv),
      dailyRate: payload.dr,
      days: payload.d,
      easyRentVerified: Boolean(payload.ev),
      endDate: payload.ed,
      endTime: payload.et,
      freeDays: payload.f,
      isReservationPaid: Boolean(payload.paid),
      note: payload.n ?? '',
      paymentReceipt: null,
      picoMode: payload.pm,
      reservationPayment: payload.rp,
      startDate: payload.sd,
      startTime: payload.st,
      total: payload.t,
      vehicleName: payload.vn,
      vehicleSlug: payload.vs,
    }
  }

  return payload
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

function buildReservationPayload({
  clientName,
  clientPhone,
  clientVerified,
  easyRentVerified,
  isReservationPaid,
  paymentReceipt,
  vehicle,
  startDate,
  startTime,
  endDate,
  endTime,
  days,
  picoMode,
  calculation,
  note,
}) {
  return {
    billedDays: calculation.billedDays,
    clientName: clientName.trim() || 'Cliente por confirmar',
    clientPhone: clientPhone.trim(),
    clientVerified,
    dailyRate: calculation.discountedDayRate,
    days,
    easyRentVerified,
    endDate,
    endTime,
    freeDays: calculation.freeDays,
    isReservationPaid,
    note: note.trim(),
    paymentReceipt,
    picoMode,
    reservationPayment: calculation.reservation,
    startDate,
    startTime,
    total: calculation.total,
    vehicleName: vehicle.name,
    vehicleSlug: vehicle.slug,
  }
}

function buildPublicReservationUrl(reservationId) {
  if (typeof window === 'undefined') {
    return ''
  }

  return `${window.location.origin}/r/${reservationId}`
}

function normalizeReservationPublicLinks(reservations) {
  let changed = false
  const normalizedReservations = reservations.map((reservation) => {
    const publicId = reservation.publicId || createPublicReservationId()
    const confirmationLink = buildPublicReservationUrl(publicId)

    if (reservation.publicId === publicId && reservation.confirmationLink === confirmationLink) {
      return reservation
    }

    changed = true

    return {
      ...reservation,
      publicId,
      confirmationLink,
    }
  })

  return { changed, reservations: normalizedReservations }
}

function buildConfirmationWhatsappHref(payload) {
  const message = [
    `Hola, confirmo que la reserva esta correcta.`,
    `Vehiculo: ${payload.vehicleName}.`,
    `Entrega: ${formatReservationDateTime(payload.startDate, payload.startTime)}.`,
    `Devolucion: ${formatReservationDateTime(payload.endDate, payload.endTime)}.`,
    `Total: ${formatPriceFromCop(payload.total, 'COP', { COP: 1 })}.`,
    `Reserva 10%: ${formatPriceFromCop(payload.reservationPayment, 'COP', { COP: 1 })}.`,
  ].join('\n')

  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`
}

function buildChangeRequestUrl(request) {
  if (typeof window === 'undefined') {
    return ''
  }

  return `${window.location.origin}/solicitud-cambio/${encodeReservationPayload(request)}`
}

function buildChangeRequestWhatsappHref(request) {
  const requestUrl = buildChangeRequestUrl(request)
  const message = [
    `Hola, quiero solicitar un cambio en mi reserva.`,
    `Vehiculo: ${request.original.vehicleName}.`,
    `Actual: ${formatReservationDateTime(request.original.startDate, request.original.startTime)} a ${formatReservationDateTime(
      request.original.endDate,
      request.original.endTime,
    )}.`,
    `Solicitado: ${formatReservationDateTime(request.requested.startDate, request.requested.startTime)} a ${formatReservationDateTime(
      request.requested.endDate,
      request.requested.endTime,
    )}.`,
    request.note ? `Nota: ${request.note}.` : '',
    `Easy Rent puede registrar la solicitud aqui: ${requestUrl}`,
  ].filter(Boolean).join('\n')

  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`
}

function buildCalendarFile(payload) {
  const hasTimes = Boolean(payload.startTime || payload.endTime)
  const startDate = hasTimes ? formatCalendarDateTime(payload.startDate, payload.startTime) : payload.startDate.replaceAll('-', '')
  const endDate = hasTimes
    ? formatCalendarDateTime(payload.endDate, payload.endTime || payload.startTime)
    : addDays(payload.endDate, 1).replaceAll('-', '')
  const title = `Easy Rent - ${payload.vehicleName}`
  const description = [
    `Reserva Easy Rent A Car`,
    `Vehiculo: ${payload.vehicleName}`,
    `Entrega: ${formatReservationDateTime(payload.startDate, payload.startTime)}`,
    `Devolucion: ${formatReservationDateTime(payload.endDate, payload.endTime)}`,
    `Total: ${formatPriceFromCop(payload.total, 'COP', { COP: 1 })}`,
    `Reserva 10%: ${formatPriceFromCop(payload.reservationPayment, 'COP', { COP: 1 })}`,
  ].join('\\n')

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Easy Rent A Car//Reservas//ES',
    'BEGIN:VEVENT',
    `UID:${payload.vehicleSlug}-${payload.startDate}-${payload.endDate}@easyrentmedellin.com`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    hasTimes ? `DTSTART;TZID=America/Bogota:${startDate}` : `DTSTART;VALUE=DATE:${startDate}`,
    hasTimes ? `DTEND;TZID=America/Bogota:${endDate}` : `DTEND;VALUE=DATE:${endDate}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    'BEGIN:VALARM',
    'TRIGGER:-P5D',
    'ACTION:DISPLAY',
    `DESCRIPTION:Tu entrega de ${payload.vehicleName} con Easy Rent es en 5 dias.`,
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:PT0S',
    'ACTION:DISPLAY',
    `DESCRIPTION:Hoy inicia tu reserva de ${payload.vehicleName} con Easy Rent.`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

function downloadCalendarFile(payload) {
  const blob = new Blob([buildCalendarFile(payload)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = `reserva-easy-rent-${payload.vehicleSlug}-${payload.startDate}.ics`
  anchor.click()
  URL.revokeObjectURL(url)
}

function getReminderItems(reservations) {
  const today = getDateInputValue(new Date())

  return reservations.flatMap((reservation) => {
    const reminderDates = [
      { key: 'five-days', label: 'Entrega en 5 dias', date: addDays(reservation.startDate, -5) },
      { key: 'same-day', label: 'Entrega hoy', date: reservation.startDate },
    ]

    return reminderDates
      .filter((reminder) => reminder.date === today)
      .map((reminder) => ({
        id: `${reservation.id}-${reminder.key}`,
        label: reminder.label,
        reservation,
      }))
  })
}

function useOwnerReservationNotifications(reservations) {
  const dueReminders = useMemo(() => getReminderItems(reservations), [reservations])

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
      return
    }

    const notifiedIds = JSON.parse(window.localStorage.getItem('easy-rent-notified-reminders') ?? '[]')
    const nextNotifiedIds = new Set(Array.isArray(notifiedIds) ? notifiedIds : [])

    dueReminders.forEach((reminder) => {
      if (nextNotifiedIds.has(reminder.id)) {
        return
      }

      new Notification(`Easy Rent: ${reminder.label}`, {
        body: `${reminder.reservation.vehicleName} - ${reminder.reservation.clientName} - ${reminder.reservation.startDate}`,
        icon: '/brand/easy-rent-logo.png',
      })
      nextNotifiedIds.add(reminder.id)
    })

    window.localStorage.setItem('easy-rent-notified-reminders', JSON.stringify([...nextNotifiedIds]))
  }, [dueReminders])

  return dueReminders
}

async function requestBrowserNotifications() {
  if (!('Notification' in window)) {
    return 'unsupported'
  }

  return Notification.requestPermission()
}

async function fetchSharedState(key) {
  const response = await fetch(`/api/state?key=${encodeURIComponent(key)}`)

  if (!response.ok) {
    throw new Error(`No se pudo leer ${key}`)
  }

  const body = await response.json()

  return Array.isArray(body.value) ? body.value : []
}

async function saveSharedState(key, value) {
  const response = await fetch(`/api/state?key=${encodeURIComponent(key)}`, {
    body: JSON.stringify({ value }),
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Pin': window.localStorage.getItem(adminPinStorageKey) || agendaPin,
    },
    method: 'PUT',
  })

  if (!response.ok) {
    throw new Error(`No se pudo guardar ${key}`)
  }
}

async function appendSharedChangeRequest(request) {
  const response = await fetch('/api/state?key=change_requests', {
    body: JSON.stringify({ value: request }),
    headers: {
      'Content-Type': 'application/json',
    },
    method: 'POST',
  })

  if (!response.ok) {
    throw new Error('No se pudo registrar la solicitud')
  }
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash)

      if (target) {
        target.scrollIntoView()
        return
      }
    }

    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}

function PreferenceControls({ language, setLanguage, currency, setCurrency, exchangeStatus, t }) {
  const currencyDisabled = exchangeStatus === 'failed'

  return (
    <div className="preference-controls" aria-label={`${t.languageLabel} y ${t.currencyLabel}`}>
      <label>
        <span>{t.languageLabel}</span>
        <select value={language} onChange={(event) => setLanguage(event.target.value)}>
          {languageOptions.map((option) => (
            <option key={option.code} value={option.code} aria-label={option.name}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>{t.currencyLabel}</span>
        <select value={currency} onChange={(event) => setCurrency(event.target.value)}>
          {currencyOptions.map((option) => (
            <option key={option} value={option} disabled={currencyDisabled && option !== 'COP'}>
              {option}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

function Shell({
  children,
  language,
  setLanguage,
  currency,
  setCurrency,
  exchangeStatus,
  t,
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navLinks = [
    { href: '/#flota', label: t.navFleet },
    { href: '/#cotizador', label: t.navQuote ?? 'Cotizar' },
    { href: '/calendario', label: t.navAgenda ?? 'Calendario' },
    { href: '/#beneficios', label: t.navBenefits },
    { href: '/#requisitos', label: t.navRequirements },
  ]
  const mobileMenuLinks = [
    { href: '/#cotizador', label: 'Cotizador' },
    { href: '/verifica-tu-reserva', label: 'Verifica tu reserva' },
    { href: '/calendario', label: 'Calendario' },
  ]

  return (
    <div className="shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Easy Rent A Car">
          <img className="brand-logo" src="/brand/easy-rent-logo.png" alt="Easy Rent A Car" />
          <span className="brand-copy">
            <strong>Easy Rent</strong>
            <span>Rent a Car</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label={t.ariaNav}>
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
          <a href="/#resenas">{t.navReviews}</a>
        </nav>

        <div className="header-actions">
          <PreferenceControls
            language={language}
            setLanguage={setLanguage}
            currency={currency}
            setCurrency={setCurrency}
            exchangeStatus={exchangeStatus}
            t={t}
          />
          <a
            className="header-cta"
            href={buildWhatsappHref(null, t)}
            target="_blank"
            rel="noreferrer"
            onClick={() => reportWhatsappContact({ content_name: 'header_whatsapp' })}
          >
            {t.quoteWhatsapp}
          </a>
        </div>

        <button
          className={isMobileMenuOpen ? 'menu-toggle is-open' : 'menu-toggle'}
          type="button"
          aria-expanded={isMobileMenuOpen}
          aria-label="Abrir menu"
          onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
        >
          <span />
          <span />
          <span />
        </button>

        {isMobileMenuOpen && (
          <nav className="mobile-menu" aria-label="Menu movil">
            {mobileMenuLinks.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setIsMobileMenuOpen(false)}>
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {exchangeStatus === 'failed' && (
        <p className="exchange-notice" role="status">
          {t.exchangeFallback}
        </p>
      )}

      <main>{children}</main>

      <footer className="site-footer">
        <div className="footer-copy">
          <p className="footer-kicker">Easy Rent A Car</p>
          <h2>{t.footerTitle}</h2>
          <a href={`tel:${contact.phoneLink}`}>{contact.phoneDisplay}</a>
        </div>
        <div className="footer-map-card">
          <div className="footer-map-head">
            <p className="footer-kicker">{t.location}</p>
            <a
              href="https://maps.google.com/?q=Calle+2B+%2381A-513,+Bel%C3%A9n+Loma+de+los+Bernal,+Medell%C3%ADn"
              target="_blank"
              rel="noreferrer"
            >
              {t.openMaps}
            </a>
          </div>
          <iframe
            title="Mapa de Easy Rent en Belén Loma de los Bernal"
            src="https://maps.google.com/maps?q=Calle%202B%20%2381A-513%2C%20Bel%C3%A9n%20Loma%20de%20los%20Bernal%2C%20Medell%C3%ADn&t=&z=16&ie=UTF8&iwloc=&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </footer>

      <a
        className="floating-cta"
        href={buildWhatsappHref(null, t)}
        target="_blank"
        rel="noreferrer"
        onClick={() => reportWhatsappContact({ content_name: 'floating_whatsapp' })}
      >
        <Icon name="whatsapp" />
        <span>WhatsApp 310 471 1489</span>
      </a>

      <a className="sticky-quote-tool" href="/calendario" aria-label="Abrir calendario y cotizador">
        <Icon name="calculator" />
      </a>
    </div>
  )
}

function QuoteCalculator({ currency, rates, t, language }) {
  const copy = getCalculatorCopy(language)
  const today = useMemo(() => new Date(), [])
  const initialStartDate = useMemo(() => getDateInputValue(today), [today])
  const initialEndDate = useMemo(() => {
    const endDate = new Date(today)
    endDate.setDate(endDate.getDate() + rentalTerms.minimumDays - 1)

    return getDateInputValue(endDate)
  }, [today])
  const [vehicleSlug, setVehicleSlug] = useState(vehicles[0].slug)
  const [startDate, setStartDate] = useState(initialStartDate)
  const [endDate, setEndDate] = useState(initialEndDate)
  const [picoMode, setPicoMode] = useState('discount')
  const selectedVehicle = vehicles.find((vehicle) => vehicle.slug === vehicleSlug) ?? vehicles[0]
  const days = countRentalDays(startDate, endDate)
  const hasValidRange = days >= rentalTerms.minimumDays
  const calculation = buildQuoteCalculation(selectedVehicle, Math.max(days, 0), picoMode)
  const whatsappHref = hasValidRange
    ? buildQuoteWhatsappHref({
        vehicle: selectedVehicle,
        startDate,
        endDate,
        days,
        picoMode,
        calculation,
        t,
      })
    : buildWhatsappHref(selectedVehicle.name, t, t.quote.toLowerCase())

  return (
    <section className="quote-section" id="cotizador">
      <div className="section-heading">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h2>{copy.title}</h2>
        <p>{copy.copy}</p>
      </div>

      <div className="quote-calculator">
        <div className="quote-form">
          <label>
            <span>{copy.vehicle}</span>
            <select value={vehicleSlug} onChange={(event) => setVehicleSlug(event.target.value)}>
              {vehicles.map((vehicle) => (
                <option key={vehicle.slug} value={vehicle.slug}>
                  {vehicle.name}
                </option>
              ))}
            </select>
          </label>

          <div className="quote-date-grid">
            <label>
              <span>{copy.startDate}</span>
              <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
            </label>
            <label>
              <span>{copy.endDate}</span>
              <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
            </label>
          </div>

          <fieldset>
            <legend>{copy.picoMode}</legend>
            <label className={picoMode === 'discount' ? 'is-selected' : ''}>
              <input
                type="radio"
                name="pico-mode"
                value="discount"
                checked={picoMode === 'discount'}
                onChange={(event) => setPicoMode(event.target.value)}
              />
              <span>{copy.discountPico}</span>
            </label>
            <label className={picoMode === 'permit' ? 'is-selected' : ''}>
              <input
                type="radio"
                name="pico-mode"
                value="permit"
                checked={picoMode === 'permit'}
                onChange={(event) => setPicoMode(event.target.value)}
              />
              <span>{copy.permitPico}</span>
            </label>
          </fieldset>

          <p className="quote-note">{picoMode === 'discount' ? copy.freeDayNote : copy.permitNote}</p>
        </div>

        <div className="quote-summary" aria-live="polite">
          <div className="quote-summary-head">
            <p>{selectedVehicle.name}</p>
            <strong>{formatPriceFromCop(selectedVehicle.pricePerDay, currency, rates)}</strong>
            <span>{t.priceOneDay}</span>
          </div>

          {!hasValidRange && (
            <p className="quote-warning">
              {interpolate(copy.minDaysWarning, { days: rentalTerms.minimumDays })}
            </p>
          )}

          <dl className="quote-breakdown">
            <div>
              <dt>{copy.days}</dt>
              <dd>{days || '-'}</dd>
            </div>
            <div>
              <dt>{copy.billedDays}</dt>
              <dd>{hasValidRange ? calculation.billedDays : '-'}</dd>
            </div>
            <div>
              <dt>{copy.discount}</dt>
              <dd>{calculation.promotion.discount ? `${calculation.promotion.discount}% OFF` : copy.noDiscount}</dd>
            </div>
            <div>
              <dt>{copy.dailyRate}</dt>
              <dd>{formatPriceFromCop(calculation.discountedDayRate, currency, rates)}</dd>
            </div>
          </dl>

          <div className="quote-total">
            <span>{copy.subtotal}</span>
            <strong>{formatPriceFromCop(calculation.total, currency, rates)}</strong>
          </div>

          <div className="quote-reserve">
            <span>{copy.reserve}</span>
            <strong>{formatPriceFromCop(calculation.reservation, currency, rates)}</strong>
          </div>

          <a
            className={hasValidRange ? 'quote-whatsapp' : 'quote-whatsapp is-disabled'}
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            aria-disabled={!hasValidRange}
            onClick={
              hasValidRange
                ? () =>
                    reportWhatsappContact({
                      content_name: selectedVehicle.name,
                      content_category: 'quote_calculator',
                      content_ids: [selectedVehicle.slug],
                      value: calculation.total,
                      currency: rentalTerms.currency,
                    })
                : (event) => event.preventDefault()
            }
          >
            {copy.send}
          </a>
        </div>
      </div>
    </section>
  )
}

function ReservationAgendaPage(props) {
  const { currency, rates } = props
  const today = useMemo(() => new Date(), [])
  const initialStartDate = useMemo(() => getDateInputValue(today), [today])
  const initialEndDate = useMemo(() => {
    const endDate = new Date(today)
    endDate.setDate(endDate.getDate() + rentalTerms.minimumDays - 1)

    return getDateInputValue(endDate)
  }, [today])
  const [reservations, setReservations] = useState([])
  const [changeRequests, setChangeRequests] = useState([])
  const [vehicleSlug, setVehicleSlug] = useState(vehicles[0].slug)
  const [startDate, setStartDate] = useState(initialStartDate)
  const [endDate, setEndDate] = useState(initialEndDate)
  const [startTime, setStartTime] = useState('08:00')
  const [endTime, setEndTime] = useState('08:00')
  const [picoMode, setPicoMode] = useState('discount')
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [clientVerified, setClientVerified] = useState(false)
  const [easyRentVerified, setEasyRentVerified] = useState(false)
  const [isReservationPaid, setIsReservationPaid] = useState(false)
  const [paymentReceipt, setPaymentReceipt] = useState(null)
  const [paymentReceiptError, setPaymentReceiptError] = useState('')
  const [note, setNote] = useState('')
  const [editingReservationId, setEditingReservationId] = useState('')
  const [draftReservationId, setDraftReservationId] = useState(() => createPublicReservationId())
  const [draftPublicReservationId, setDraftPublicReservationId] = useState(() => createPublicReservationId())
  const [calendarMonth, setCalendarMonth] = useState(() => getMonthInputValue(new Date()))
  const [isCalendarFullscreen, setIsCalendarFullscreen] = useState(false)
  const [syncStatus, setSyncStatus] = useState('Conectando base de datos...')
  const calendarRef = useRef(null)
  const selectedVehicle = vehicles.find((vehicle) => vehicle.slug === vehicleSlug) ?? vehicles[0]
  const days = countRentalDays(startDate, endDate)
  const hasValidRange = days >= rentalTerms.minimumDays
  const calculation = buildQuoteCalculation(selectedVehicle, Math.max(days, 0), picoMode)
  const reservationPayload = buildReservationPayload({
    calculation,
    clientName,
    clientPhone,
    clientVerified,
    easyRentVerified,
    isReservationPaid,
    paymentReceipt,
    days,
    endDate,
    endTime,
    note,
    picoMode,
    startDate,
    startTime,
    vehicle: selectedVehicle,
  })
  const conflictingReservations = reservations.filter(
    (reservation) =>
      reservation.id !== editingReservationId &&
      reservation.vehicleSlug === vehicleSlug &&
      datesOverlap(startDate, endDate, reservation.startDate, reservation.endDate),
  )
  const isAvailable = hasValidRange && conflictingReservations.length === 0
  const dueReminders = useOwnerReservationNotifications(reservations)
  const [notificationStatus, setNotificationStatus] = useState('')
  const calendarDays = useMemo(() => getMonthDays(calendarMonth), [calendarMonth])

  useEffect(() => {
    async function loadReservations() {
      try {
        const sharedReservations = await fetchSharedState('reservations')
        const normalized = normalizeReservationPublicLinks(sharedReservations)

        setReservations(normalized.reservations)
        window.localStorage.setItem('easy-rent-reservations', JSON.stringify(normalized.reservations))
        if (normalized.changed) {
          await saveSharedState('reservations', normalized.reservations)
        }
        setSyncStatus('Base de datos conectada.')
      } catch {
        try {
          const savedReservations = JSON.parse(window.localStorage.getItem('easy-rent-reservations') ?? '[]')
          const normalized = normalizeReservationPublicLinks(Array.isArray(savedReservations) ? savedReservations : [])

          setReservations(normalized.reservations)
          window.localStorage.setItem('easy-rent-reservations', JSON.stringify(normalized.reservations))
        } catch {
          setReservations([])
        }
        setSyncStatus('Sin base de datos conectada. Usando respaldo local temporal.')
      }
    }

    loadReservations()
  }, [])

  useEffect(() => {
    async function loadRequests() {
      try {
        const sharedRequests = await fetchSharedState('change_requests')
        setChangeRequests(sharedRequests)
        window.localStorage.setItem('easy-rent-change-requests', JSON.stringify(sharedRequests))
      } catch {
        try {
          const savedRequests = JSON.parse(window.localStorage.getItem('easy-rent-change-requests') ?? '[]')
          setChangeRequests(Array.isArray(savedRequests) ? savedRequests : [])
        } catch {
          setChangeRequests([])
        }
      }
    }

    loadRequests()
  }, [])

  useEffect(() => {
    window.localStorage.setItem('easy-rent-reservations', JSON.stringify(reservations))
  }, [reservations])

  useEffect(() => {
    window.localStorage.setItem('easy-rent-change-requests', JSON.stringify(changeRequests))
  }, [changeRequests])

  useEffect(() => {
    function syncFullscreenState() {
      setIsCalendarFullscreen(document.fullscreenElement === calendarRef.current)
    }

    document.addEventListener('fullscreenchange', syncFullscreenState)

    return () => document.removeEventListener('fullscreenchange', syncFullscreenState)
  }, [])

  function resetReservationForm() {
    setEditingReservationId('')
    setDraftReservationId(createPublicReservationId())
    setDraftPublicReservationId(createPublicReservationId())
    setVehicleSlug(vehicles[0].slug)
    setStartDate(initialStartDate)
    setEndDate(initialEndDate)
    setStartTime('08:00')
    setEndTime('08:00')
    setPicoMode('discount')
    setClientName('')
    setClientPhone('')
    setClientVerified(false)
    setEasyRentVerified(false)
    setIsReservationPaid(false)
    setPaymentReceipt(null)
    setPaymentReceiptError('')
    setNote('')
  }

  async function persistReservations(nextReservations) {
    window.localStorage.setItem('easy-rent-reservations', JSON.stringify(nextReservations))

    try {
      await saveSharedState('reservations', nextReservations)
      setSyncStatus('Base de datos actualizada.')
    } catch {
      setSyncStatus('No se pudo sincronizar con la base. Quedo guardado localmente.')
    }
  }

  async function persistChangeRequests(nextRequests) {
    window.localStorage.setItem('easy-rent-change-requests', JSON.stringify(nextRequests))

    try {
      await saveSharedState('change_requests', nextRequests)
      setSyncStatus('Solicitudes actualizadas en la base.')
    } catch {
      setSyncStatus('No se pudieron sincronizar solicitudes. Quedaron localmente.')
    }
  }

  async function saveReservation() {
    if (!isAvailable) {
      return
    }

    await upsertCurrentReservation()
    resetReservationForm()
  }

  async function upsertCurrentReservation() {
    const reservationId = editingReservationId || draftReservationId
    const currentReservation = reservations.find((reservation) => reservation.id === reservationId)
    const publicId = currentReservation?.publicId || draftPublicReservationId || reservationId
    const reservation = {
      id: reservationId,
      publicId,
      ...reservationPayload,
      confirmationLink: buildPublicReservationUrl(publicId),
      startDate,
      status: 'Reservado',
    }

    const reservationExists = reservations.some((currentReservation) => currentReservation.id === reservationId)
    const nextReservations = (
      reservationExists
        ? reservations.map((currentReservation) =>
            currentReservation.id === reservationId ? reservation : currentReservation,
          )
        : [...reservations, reservation]
    ).sort((left, right) => left.startDate.localeCompare(right.startDate))

    setReservations(nextReservations)
    await persistReservations(nextReservations)

    return reservation
  }

  async function copyCurrentReservationLink() {
    if (!hasValidRange || !isAvailable) {
      return
    }

    const reservation = await upsertCurrentReservation()
    await copyReservationLink(reservation.confirmationLink)
  }

  async function sendCurrentReservationWhatsapp() {
    if (!hasValidRange || !isAvailable) {
      return
    }

    const whatsappWindow = window.open('', '_blank')
    const reservation = await upsertCurrentReservation()
    const href = buildReservationWhatsappHref({
      clientPhone,
      clientName,
      vehicle: selectedVehicle,
      startDate,
      startTime,
      endDate,
      endTime,
      days,
      picoMode,
      calculation,
      reservationLink: reservation.confirmationLink,
    })

    reportWhatsappContact({
      content_name: selectedVehicle.name,
      content_category: 'reservation_admin',
      content_ids: [selectedVehicle.slug],
    })
    if (whatsappWindow) {
      whatsappWindow.location.href = href
      return
    }

    window.location.href = href
  }

  async function ensureReservationPublicLink(reservation) {
    const publicId = reservation.publicId || createPublicReservationId()
    const confirmationLink = buildPublicReservationUrl(publicId)

    if (reservation.publicId && reservation.confirmationLink === confirmationLink) {
      return { ...reservation, confirmationLink }
    }

    const updatedReservation = {
      ...reservation,
      publicId,
      confirmationLink,
    }
    const nextReservations = reservations.map((currentReservation) =>
      currentReservation.id === reservation.id ? updatedReservation : currentReservation,
    )

    setReservations(nextReservations)
    await persistReservations(nextReservations)

    return updatedReservation
  }

  async function copySavedReservationLink(reservation) {
    const updatedReservation = await ensureReservationPublicLink(reservation)

    await copyReservationLink(updatedReservation.confirmationLink)
  }

  async function removeReservation(reservationId) {
    const nextReservations = reservations.filter((reservation) => reservation.id !== reservationId)

    setReservations(nextReservations)
    await persistReservations(nextReservations)
    if (editingReservationId === reservationId) {
      resetReservationForm()
    }
  }

  function editReservation(reservation) {
    setEditingReservationId(reservation.id)
    setDraftPublicReservationId(reservation.publicId || createPublicReservationId())
    setVehicleSlug(reservation.vehicleSlug)
    setStartDate(reservation.startDate)
    setEndDate(reservation.endDate)
    setStartTime(reservation.startTime || '08:00')
    setEndTime(reservation.endTime || reservation.startTime || '08:00')
    setPicoMode(reservation.picoMode)
    setClientName(reservation.clientName === 'Cliente por confirmar' ? '' : reservation.clientName)
    setClientPhone(reservation.clientPhone || '')
    setClientVerified(Boolean(reservation.clientVerified))
    setEasyRentVerified(Boolean(reservation.easyRentVerified))
    setIsReservationPaid(Boolean(reservation.isReservationPaid))
    setPaymentReceipt(reservation.paymentReceipt ?? null)
    setPaymentReceiptError('')
    setNote(reservation.note || '')
    setCalendarMonth(reservation.startDate.slice(0, 7))
    document.querySelector('#crear-reserva')?.scrollIntoView({ behavior: 'smooth' })
  }

  function findReservationForRequest(request) {
    return reservations.find(
      (reservation) =>
        reservation.vehicleSlug === request.original.vehicleSlug &&
        reservation.clientName === request.original.clientName &&
        reservation.startDate === request.original.startDate &&
        reservation.endDate === request.original.endDate &&
        (reservation.startTime || '') === (request.original.startTime || '') &&
        (reservation.endTime || '') === (request.original.endTime || ''),
    )
  }

  async function approveChangeRequest(request) {
    const matchedReservation = findReservationForRequest(request)

    if (!matchedReservation) {
      return
    }

    const vehicle = vehicles.find((item) => item.slug === matchedReservation.vehicleSlug) ?? vehicles[0]
    const nextDays = countRentalDays(request.requested.startDate, request.requested.endDate)
    const nextCalculation = buildQuoteCalculation(vehicle, Math.max(nextDays, 0), matchedReservation.picoMode)
    const nextPayload = {
      ...matchedReservation,
      billedDays: nextCalculation.billedDays,
      dailyRate: nextCalculation.discountedDayRate,
      days: nextDays,
      endDate: request.requested.endDate,
      endTime: request.requested.endTime,
      freeDays: nextCalculation.freeDays,
      reservationPayment: nextCalculation.reservation,
      startDate: request.requested.startDate,
      startTime: request.requested.startTime,
      total: nextCalculation.total,
    }
    const nextPublicId = matchedReservation.publicId || createPublicReservationId()

    const nextReservations = reservations
      .map((reservation) =>
        reservation.id === matchedReservation.id
          ? {
              ...nextPayload,
              publicId: nextPublicId,
              confirmationLink: buildPublicReservationUrl(nextPublicId),
              status: 'Reservado',
            }
          : reservation,
      )
      .sort((left, right) => left.startDate.localeCompare(right.startDate))
    const nextRequests = changeRequests.filter((item) => item.id !== request.id)

    setReservations(nextReservations)
    setChangeRequests(nextRequests)
    await persistReservations(nextReservations)
    await persistChangeRequests(nextRequests)
  }

  async function rejectChangeRequest(requestId) {
    const nextRequests = changeRequests.filter((request) => request.id !== requestId)

    setChangeRequests(nextRequests)
    await persistChangeRequests(nextRequests)
  }

  async function enableNotifications() {
    const permission = await requestBrowserNotifications()

    if (permission === 'granted') {
      setNotificationStatus('Notificaciones activadas en este dispositivo.')
      return
    }

    if (permission === 'unsupported') {
      setNotificationStatus('Este navegador no soporta notificaciones locales.')
      return
    }

    setNotificationStatus('El navegador no dio permiso para enviar notificaciones.')
  }

  async function copyReservationLink(link) {
    if (!link) {
      return
    }

    await navigator.clipboard.writeText(link)
  }

  async function handlePaymentReceiptChange(event) {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setPaymentReceiptError('El comprobante debe pesar maximo 2 MB.')
      return
    }

    const dataUrl = await readFileAsDataUrl(file)

    setPaymentReceipt({
      dataUrl,
      name: file.name,
      type: file.type,
      uploadedAt: new Date().toISOString(),
    })
    setPaymentReceiptError('')
  }

  async function toggleCalendarFullscreen() {
    if (isCalendarFullscreen) {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      }

      setIsCalendarFullscreen(false)
      return
    }

    try {
      await calendarRef.current?.requestFullscreen()
    } catch {
      setIsCalendarFullscreen(true)
    }
  }

  return (
    <Shell {...props}>
      <section className="agenda-page">
        <div className="section-heading">
          <p className="eyebrow">Calendario personal</p>
          <h1>Calendario, disponibilidad y reservas.</h1>
          <p>
            Calcula la renta, revisa si el vehículo está libre, guarda la reserva y envía al cliente el mensaje de
            WhatsApp con el pago del 10%.
          </p>
          <div className="agenda-tools">
            <button type="button" onClick={enableNotifications}>
              Activar notificaciones
            </button>
            <span>
              Avisos locales 5 dias antes y el mismo dia. Para WhatsApp automatico hace falta integracion externa.
            </span>
          </div>
          <div className="agenda-shortcuts" aria-label="Accesos rapidos del calendario">
            <a href="#crear-reserva">Crear reserva</a>
            <a href="#calendario-flota">Ver calendario</a>
            <a href="#reservas-guardadas">Reservas guardadas</a>
          </div>
          <p className="agenda-status">{syncStatus}</p>
          {notificationStatus && <p className="agenda-status">{notificationStatus}</p>}
        </div>

        {dueReminders.length > 0 && (
          <section className="reminder-strip" aria-live="polite">
            {dueReminders.map((reminder) => (
              <article key={reminder.id}>
                <strong>{reminder.label}</strong>
                <span>
                  {reminder.reservation.vehicleName} - {reminder.reservation.clientName} - {reminder.reservation.startDate}
                </span>
              </article>
            ))}
          </section>
        )}

        {changeRequests.length > 0 && (
          <section className="change-request-panel" aria-live="polite">
            <div className="agenda-board-head">
              <div>
                <h2>Solicitudes de cambio</h2>
                <span>{changeRequests.length} pendientes por revisar</span>
              </div>
            </div>

            <div className="change-request-list">
              {changeRequests.map((request) => {
                const matchedReservation = findReservationForRequest(request)

                return (
                  <article className="change-request-card" key={request.id}>
                    <div>
                      <strong>{request.original.vehicleName}</strong>
                      <span>{request.original.clientName}</span>
                    </div>
                    <dl>
                      <div>
                        <dt>Actual</dt>
                        <dd>
                          {formatReservationDateTime(request.original.startDate, request.original.startTime)} a{' '}
                          {formatReservationDateTime(request.original.endDate, request.original.endTime)}
                        </dd>
                      </div>
                      <div>
                        <dt>Solicitado</dt>
                        <dd>
                          {formatReservationDateTime(request.requested.startDate, request.requested.startTime)} a{' '}
                          {formatReservationDateTime(request.requested.endDate, request.requested.endTime)}
                        </dd>
                      </div>
                    </dl>
                    {request.note && <p>{request.note}</p>}
                    {!matchedReservation && <p className="quote-warning">No encontre una reserva exacta para aplicar este cambio.</p>}
                    <div className="change-request-actions">
                      <button type="button" onClick={() => approveChangeRequest(request)} disabled={!matchedReservation}>
                        Aprobar cambio
                      </button>
                      <button type="button" onClick={() => rejectChangeRequest(request.id)}>
                        Rechazar
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        <div className="agenda-layout" id="crear-reserva">
          <section className="agenda-form-panel">
            <div className="agenda-panel-head">
              <span>Paso 1</span>
              <h2>{editingReservationId ? 'Modificar reserva' : 'Crear nueva reserva'}</h2>
              <p>
                {editingReservationId
                  ? 'Actualiza los datos de la reserva seleccionada y guarda los cambios.'
                  : 'Selecciona vehiculo, cliente y fechas. Si esta libre, guarda la reserva o envia el link al cliente.'}
              </p>
            </div>
            <div className="agenda-field-grid">
              <label>
                <span>Vehículo</span>
                <select value={vehicleSlug} onChange={(event) => setVehicleSlug(event.target.value)}>
                  {vehicles.map((vehicle) => (
                    <option key={vehicle.slug} value={vehicle.slug}>
                      {vehicle.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Cliente</span>
                <input value={clientName} onChange={(event) => setClientName(event.target.value)} placeholder="Nombre" />
              </label>

              <label>
                <span>WhatsApp cliente</span>
                <input
                  value={clientPhone}
                  onChange={(event) => setClientPhone(event.target.value)}
                  placeholder="Ej: 573001112233"
                />
              </label>
            </div>

            <div className="quote-date-grid">
              <label>
                <span>Fecha inicial</span>
                <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
              </label>
              <label>
                <span>Hora entrega</span>
                <input
                  type="time"
                  value={startTime}
                  onChange={(event) => {
                    setStartTime(event.target.value)
                    setEndTime(event.target.value)
                  }}
                />
              </label>
              <label>
                <span>Fecha final</span>
                <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
              </label>
              <label>
                <span>Hora devolucion</span>
                <input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} />
                <small>Por defecto igual a la hora de entrega.</small>
              </label>
            </div>

            <fieldset className="agenda-pico-options">
              <legend>Pico y placa</legend>
              <label className={picoMode === 'discount' ? 'is-selected' : ''}>
                <input
                  type="radio"
                  name="agenda-pico-mode"
                  value="discount"
                  checked={picoMode === 'discount'}
                  onChange={(event) => setPicoMode(event.target.value)}
                />
                <span>Descontar día de pico y placa</span>
              </label>
              <label className={picoMode === 'permit' ? 'is-selected' : ''}>
                <input
                  type="radio"
                  name="agenda-pico-mode"
                  value="permit"
                  checked={picoMode === 'permit'}
                  onChange={(event) => setPicoMode(event.target.value)}
                />
                <span>Con permiso de pico y placa</span>
              </label>
            </fieldset>

            <fieldset className="agenda-verification-options">
              <legend>Verificaciones</legend>
              <label className={clientVerified ? 'is-selected' : ''}>
                <input
                  type="checkbox"
                  checked={clientVerified}
                  onChange={(event) => setClientVerified(event.target.checked)}
                />
                <span>Verificado por cliente</span>
              </label>
              <label className={easyRentVerified ? 'is-selected' : ''}>
                <input
                  type="checkbox"
                  checked={easyRentVerified}
                  onChange={(event) => setEasyRentVerified(event.target.checked)}
                />
                <span>Verificado por Easy Rent</span>
              </label>
            </fieldset>

            <fieldset className="agenda-verification-options">
              <legend>Pago de reserva</legend>
              <label className={!isReservationPaid ? 'is-selected' : ''}>
                <input
                  type="radio"
                  name="reservation-payment-status"
                  checked={!isReservationPaid}
                  onChange={() => setIsReservationPaid(false)}
                />
                <span>No pagada</span>
              </label>
              <label className={isReservationPaid ? 'is-selected' : ''}>
                <input
                  type="radio"
                  name="reservation-payment-status"
                  checked={isReservationPaid}
                  onChange={() => setIsReservationPaid(true)}
                />
                <span>Reserva pagada</span>
              </label>
            </fieldset>

            <div className="receipt-upload">
              <label>
                <span>Comprobante de pago</span>
                <input type="file" accept="image/*,.pdf" onChange={handlePaymentReceiptChange} />
              </label>
              {paymentReceipt && (
                <div className="receipt-preview">
                  <span>{paymentReceipt.name}</span>
                  <a href={paymentReceipt.dataUrl} target="_blank" rel="noreferrer">
                    Ver comprobante
                  </a>
                  <button type="button" onClick={() => setPaymentReceipt(null)}>
                    Quitar
                  </button>
                </div>
              )}
              {paymentReceiptError && <p className="quote-warning">{paymentReceiptError}</p>}
            </div>

            <label>
              <span>Nota interna</span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Entrega, zona, depósito, observaciones..."
              />
            </label>
          </section>

          <aside className="agenda-summary-panel">
            <div className="agenda-panel-head compact">
              <span>Paso 2</span>
              <h2>Confirmar y enviar</h2>
            </div>
            <div className={isAvailable ? 'availability-badge is-available' : 'availability-badge is-busy'}>
              {isAvailable ? 'Disponible' : hasValidRange ? 'Ocupado en esas fechas' : 'Revisa las fechas'}
            </div>

            <div className="quote-summary-head">
              <p>{selectedVehicle.name}</p>
              <strong>{formatPriceFromCop(calculation.total, currency, rates)}</strong>
              <span>Total estimado</span>
            </div>

            <dl className="quote-breakdown">
              <div>
                <dt>Días del rango</dt>
                <dd>{days || '-'}</dd>
              </div>
              <div>
                <dt>Entrega</dt>
                <dd>{startTime || '-'}</dd>
              </div>
              <div>
                <dt>Devolucion</dt>
                <dd>{endTime || '-'}</dd>
              </div>
              <div>
                <dt>Días cobrados</dt>
                <dd>{hasValidRange ? calculation.billedDays : '-'}</dd>
              </div>
              <div>
                <dt>Tarifa diaria</dt>
                <dd>{formatPriceFromCop(calculation.discountedDayRate, currency, rates)}</dd>
              </div>
              <div>
                <dt>Reserva 10%</dt>
                <dd>{formatPriceFromCop(calculation.reservation, currency, rates)}</dd>
              </div>
            </dl>

            {conflictingReservations.length > 0 && (
              <div className="agenda-conflicts">
                <strong>Reservas cruzadas</strong>
                {conflictingReservations.map((reservation) => (
                  <span key={reservation.id}>
                    {reservation.startDate} {reservation.startTime || ''} a {reservation.endDate} {reservation.endTime || ''} · {reservation.clientName}
                  </span>
                ))}
              </div>
            )}

            {!hasValidRange && (
              <p className="quote-warning">{interpolate('La renta mínima es de {{days}} días.', { days: rentalTerms.minimumDays })}</p>
            )}

            <div className="agenda-actions">
              <button type="button" onClick={saveReservation} disabled={!isAvailable}>
                {editingReservationId ? 'Actualizar reserva' : 'Guardar reserva'}
              </button>
              {editingReservationId && (
                <button type="button" onClick={resetReservationForm}>
                  Cancelar edicion
                </button>
              )}
              <button type="button" onClick={copyCurrentReservationLink} disabled={!hasValidRange || !isAvailable}>
                Copiar link de confirmacion
              </button>
              <button
                type="button"
                onClick={sendCurrentReservationWhatsapp}
                disabled={!hasValidRange || !isAvailable}
              >
                Enviar reserva por WhatsApp
              </button>
            </div>
          </aside>
        </div>

        <section
          className={isCalendarFullscreen ? 'fleet-calendar is-calendar-fullscreen' : 'fleet-calendar'}
          id="calendario-flota"
          ref={calendarRef}
        >
          <div className="agenda-board-head">
            <div>
              <h2>Calendario de ocupacion</h2>
              <span>Vista mensual por vehiculo</span>
            </div>
            <div className="calendar-controls">
              <button type="button" onClick={() => setCalendarMonth((month) => shiftMonth(month, -1))}>
                Mes anterior
              </button>
              <strong>{formatMonthTitle(calendarMonth)}</strong>
              <button type="button" onClick={() => setCalendarMonth((month) => shiftMonth(month, 1))}>
                Mes siguiente
              </button>
              <button type="button" onClick={toggleCalendarFullscreen}>
                {isCalendarFullscreen ? 'Salir pantalla completa' : 'Pantalla completa'}
              </button>
            </div>
          </div>

          <div className="calendar-scroll">
            <div className="fleet-calendar-grid" style={{ '--calendar-days': calendarDays.length }}>
              <div className="calendar-vehicle-head">Vehiculo</div>
              {calendarDays.map((day) => (
                <div className="calendar-day-head" key={day}>
                  <strong>{parseLocalDate(day).getDate()}</strong>
                  <span>
                    {new Intl.DateTimeFormat('es-CO', { weekday: 'short' }).format(parseLocalDate(day)).slice(0, 2)}
                  </span>
                </div>
              ))}

              {vehicles.flatMap((vehicle) => {
                const vehicleReservations = reservations.filter((reservation) => reservation.vehicleSlug === vehicle.slug)

                return [
                  <div className="calendar-vehicle-name" key={`${vehicle.slug}-name`}>
                    <strong>{vehicle.name}</strong>
                    <span>{vehicle.category}</span>
                  </div>,
                  ...calendarDays.map((day) => {
                    const reservation = vehicleReservations.find((item) => isDateInsideRange(day, item.startDate, item.endDate))

                    return (
                      <div
                        className={reservation ? 'calendar-day-cell is-busy' : 'calendar-day-cell'}
                        key={`${vehicle.slug}-${day}`}
                        title={
                          reservation
                            ? `${reservation.clientName}: ${reservation.startDate} ${reservation.startTime || ''} a ${reservation.endDate} ${
                                reservation.endTime || ''
                              }`
                            : 'Disponible'
                        }
                      >
                        {reservation ? <span>{reservation.clientName.slice(0, 2).toUpperCase()}</span> : null}
                      </div>
                    )
                  }),
                ]
              })}
            </div>
          </div>

          <div className="calendar-legend">
            <span><i /> Ocupado</span>
            <span><i className="is-free" /> Disponible</span>
          </div>
        </section>

        <section className="agenda-board" id="reservas-guardadas">
          <div className="agenda-board-head">
            <h2>Reservas por vehículo</h2>
            <span>{reservations.length} reservas guardadas en este dispositivo</span>
          </div>

          <div className="agenda-vehicle-grid">
            {vehicles.map((vehicle) => {
              const vehicleReservations = reservations.filter((reservation) => reservation.vehicleSlug === vehicle.slug)

              return (
                <article className="agenda-vehicle-card" key={vehicle.slug}>
                  <h3>{vehicle.name}</h3>
                  {vehicleReservations.length === 0 ? (
                    <p>Sin reservas guardadas.</p>
                  ) : (
                    <div className="reservation-list">
                      {vehicleReservations.map((reservation) => {
                        const reservationLink = buildPublicReservationUrl(reservation.publicId || reservation.id)

                        return (
                        <div className="reservation-row" key={reservation.id}>
                          <div>
                            <strong>
                              {reservation.startDate} {reservation.startTime || ''} a {reservation.endDate} {reservation.endTime || ''}
                            </strong>
                            <span>
                              {reservation.clientName} · {formatPriceFromCop(reservation.total, currency, rates)} · Reserva{' '}
                              {formatPriceFromCop(reservation.reservationPayment, currency, rates)}
                            </span>
                            <div className="verification-tags">
                              <span className={reservation.isReservationPaid ? 'is-verified' : 'is-danger'}>
                                Reserva: {reservation.isReservationPaid ? 'pagada' : 'no pagada'}
                              </span>
                              <span className={reservation.clientVerified ? 'is-verified' : ''}>
                                Cliente: {reservation.clientVerified ? 'verificado' : 'pendiente'}
                              </span>
                              <span className={reservation.easyRentVerified ? 'is-verified' : ''}>
                                Easy Rent: {reservation.easyRentVerified ? 'verificado' : 'pendiente'}
                              </span>
                            </div>
                            {reservation.note && <small>{reservation.note}</small>}
                            {reservation.paymentReceipt && (
                              <small>
                                Comprobante:{' '}
                                <a href={reservation.paymentReceipt.dataUrl} target="_blank" rel="noreferrer">
                                  {reservation.paymentReceipt.name}
                                </a>
                              </small>
                            )}
                            <small>Link cliente: {reservationLink}</small>
                          </div>
                          <div className="reservation-row-actions">
                            <button type="button" onClick={() => editReservation(reservation)}>
                              Editar
                            </button>
                              <a
                                href={buildSavedReservationWhatsappHref(reservation, reservationLink)}
                                target="_blank"
                                rel="noreferrer"
                                onClick={() =>
                                  reportWhatsappContact({
                                    content_name: reservation.vehicleName,
                                    content_category: 'reservation_admin',
                                  })
                                }
                              >
                                Compartir WhatsApp
                              </a>
                            <button type="button" onClick={() => copySavedReservationLink(reservation)}>
                              Copiar link
                            </button>
                            <a href={reservationLink} target="_blank" rel="noreferrer">
                              Ver
                            </a>
                            <button type="button" onClick={() => removeReservation(reservation.id)}>
                              Quitar
                            </button>
                          </div>
                        </div>
                        )
                      })}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      </section>
    </Shell>
  )
}

function ProtectedAgendaPage(props) {
  const [pin, setPin] = useState('')
  const [isUnlocked, setIsUnlocked] = useState(() => window.localStorage.getItem('easy-rent-agenda-unlocked') === 'true')
  const [hasError, setHasError] = useState(false)

  function submitPin(event) {
    event.preventDefault()

    if (pin === agendaPin) {
      window.localStorage.setItem('easy-rent-agenda-unlocked', 'true')
      setIsUnlocked(true)
      setHasError(false)
      return
    }

    setHasError(true)
  }

  if (isUnlocked) {
    return <ReservationAgendaPage {...props} />
  }

  return (
    <Shell {...props}>
      <section className="agenda-lock-page">
        <div className="agenda-lock-panel">
          <p className="eyebrow">Calendario privado</p>
          <h1>Ingresa el PIN de administrador.</h1>
          <form onSubmit={submitPin}>
            <label>
              <span>PIN</span>
              <input
                autoFocus
                inputMode="numeric"
                type="password"
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                placeholder="0000"
              />
            </label>
            {hasError && <p>PIN incorrecto.</p>}
            <button type="submit">Entrar</button>
          </form>
        </div>
      </section>
    </Shell>
  )
}

function ReservationConfirmationPage(props) {
  const { payload } = useParams()
  const [reservation, setReservation] = useState(null)
  const [error, setError] = useState('')
  const [requestedStartDate, setRequestedStartDate] = useState('')
  const [requestedStartTime, setRequestedStartTime] = useState('')
  const [requestedEndDate, setRequestedEndDate] = useState('')
  const [requestedEndTime, setRequestedEndTime] = useState('')
  const [changeNote, setChangeNote] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadReservation() {
      try {
        const legacyReservation = decodeReservationPayload(payload)

        if (isMounted) {
          setReservation(legacyReservation)
          setError('')
        }
        return
      } catch {
        // Links nuevos usan solo el ID; los links antiguos siguen usando el payload codificado.
      }

      try {
        const sharedReservations = await fetchSharedState('reservations')
        const matchedReservation = sharedReservations.find((item) => item.publicId === payload || item.id === payload)

        if (!matchedReservation) {
          throw new Error('Reserva no encontrada')
        }

        if (isMounted) {
          setReservation(matchedReservation)
          setError('')
        }
      } catch {
        try {
          const savedReservations = JSON.parse(window.localStorage.getItem('easy-rent-reservations') ?? '[]')
          const matchedReservation = Array.isArray(savedReservations)
            ? savedReservations.find((item) => item.publicId === payload || item.id === payload)
            : null

          if (!matchedReservation) {
            throw new Error('Reserva no encontrada')
          }

          if (isMounted) {
            setReservation(matchedReservation)
            setError('')
          }
        } catch {
          if (isMounted) {
            setReservation(null)
            setError('No pudimos leer esta reserva. Pide que te compartan el link nuevamente.')
          }
        }
      }
    }

    loadReservation()

    return () => {
      isMounted = false
    }
  }, [payload])

  useEffect(() => {
    if (!reservation) {
      return
    }

    setRequestedStartDate(reservation.startDate)
    setRequestedStartTime(reservation.startTime || '08:00')
    setRequestedEndDate(reservation.endDate)
    setRequestedEndTime(reservation.endTime || reservation.startTime || '08:00')
  }, [reservation])

  if (error) {
    return (
      <Shell {...props}>
        <section className="confirmation-page">
          <p className="eyebrow">Reserva Easy Rent</p>
          <h1>Link no disponible</h1>
          <p>{error}</p>
          <a href={buildWhatsappHref(null, props.t)} target="_blank" rel="noreferrer">
            Escribir por WhatsApp
          </a>
        </section>
      </Shell>
    )
  }

  if (!reservation) {
    return null
  }

  const picoCopy =
    reservation.picoMode === 'discount'
      ? `Descontando ${reservation.freeDays} dia(s) por pico y placa`
      : 'Con permiso para pico y placa'
  const changeRequest = {
    id: `${reservation.vehicleSlug}-${Date.now()}`,
    createdAt: new Date().toISOString(),
    note: changeNote.trim(),
    original: reservation,
    requested: {
      startDate: requestedStartDate,
      startTime: requestedStartTime,
      endDate: requestedEndDate,
      endTime: requestedEndTime,
    },
  }
  const hasChangeRequest = Boolean(requestedStartDate && requestedEndDate)

  return (
    <Shell {...props}>
      <section className="confirmation-page">
        <p className="eyebrow">Reserva Easy Rent</p>
        <h1>Confirma que todo este correcto.</h1>
        <p>
          Revisa vehiculo, fechas y valor. Al confirmar nos llega un mensaje por WhatsApp para continuar con datos y pago
          de reserva.
        </p>

        <div className="confirmation-card">
          <div>
            <span>Vehiculo</span>
            <strong>{reservation.vehicleName}</strong>
          </div>
          <div>
            <span>Entrega</span>
            <strong>{formatReservationDateTime(reservation.startDate, reservation.startTime)}</strong>
          </div>
          <div>
            <span>Devolucion</span>
            <strong>{formatReservationDateTime(reservation.endDate, reservation.endTime)}</strong>
          </div>
          <div>
            <span>Modalidad</span>
            <strong>{picoCopy}</strong>
          </div>
          <div>
            <span>Dias cobrados</span>
            <strong>
              {reservation.billedDays} de {reservation.days}
            </strong>
          </div>
          <div>
            <span>Tarifa diaria</span>
            <strong>{formatPriceFromCop(reservation.dailyRate, 'COP', { COP: 1 })}</strong>
          </div>
          <div>
            <span>Total</span>
            <strong>{formatPriceFromCop(reservation.total, 'COP', { COP: 1 })}</strong>
          </div>
          <div>
            <span>Reserva 10%</span>
            <strong>{formatPriceFromCop(reservation.reservationPayment, 'COP', { COP: 1 })}</strong>
          </div>
          <div>
            <span>Estado de pago</span>
            <strong>{reservation.isReservationPaid ? 'Reserva pagada' : 'Reserva no pagada'}</strong>
          </div>
          {reservation.paymentReceipt && (
            <div>
              <span>Comprobante</span>
              <strong>
                <a href={reservation.paymentReceipt.dataUrl} target="_blank" rel="noreferrer">
                  Ver comprobante
                </a>
              </strong>
            </div>
          )}
          <div>
            <span>Verificado por cliente</span>
            <strong>{reservation.clientVerified ? 'Si' : 'Pendiente'}</strong>
          </div>
          <div>
            <span>Verificado por Easy Rent</span>
            <strong>{reservation.easyRentVerified ? 'Si' : 'Pendiente'}</strong>
          </div>
        </div>

        <div className="confirmation-actions">
          <a href={buildConfirmationWhatsappHref(reservation)} target="_blank" rel="noreferrer">
            Confirmar por WhatsApp
          </a>
          <button type="button" onClick={() => downloadCalendarFile(reservation)}>
            Guardar recordatorio
          </button>
        </div>

        <section className="client-change-request">
          <div className="agenda-panel-head">
            <span>Solicitar cambio</span>
            <h2>Cambiar fecha u hora</h2>
            <p>La solicitud queda pendiente hasta que Easy Rent la apruebe.</p>
          </div>

          <div className="quote-date-grid">
            <label>
              <span>Nueva entrega</span>
              <input type="date" value={requestedStartDate} onChange={(event) => setRequestedStartDate(event.target.value)} />
            </label>
            <label>
              <span>Hora entrega</span>
              <input
                type="time"
                value={requestedStartTime}
                onChange={(event) => {
                  setRequestedStartTime(event.target.value)
                  setRequestedEndTime(event.target.value)
                }}
              />
            </label>
            <label>
              <span>Nueva devolucion</span>
              <input type="date" value={requestedEndDate} onChange={(event) => setRequestedEndDate(event.target.value)} />
            </label>
            <label>
              <span>Hora devolucion</span>
              <input type="time" value={requestedEndTime} onChange={(event) => setRequestedEndTime(event.target.value)} />
              <small>Por defecto igual a la hora de entrega.</small>
            </label>
          </div>

          <label>
            <span>Nota para Easy Rent</span>
            <textarea
              value={changeNote}
              onChange={(event) => setChangeNote(event.target.value)}
              placeholder="Ej: Mi vuelo llega mas tarde..."
            />
          </label>

          <a
            className={hasChangeRequest ? '' : 'is-disabled'}
            href={hasChangeRequest ? buildChangeRequestWhatsappHref(changeRequest) : '#'}
            target="_blank"
            rel="noreferrer"
            onClick={!hasChangeRequest ? (event) => event.preventDefault() : undefined}
          >
            Enviar solicitud por WhatsApp
          </a>
        </section>
      </section>
    </Shell>
  )
}

function VerifyReservationPage(props) {
  return (
    <Shell {...props}>
      <section className="confirmation-page">
        <p className="eyebrow">Verifica tu reserva</p>
        <h1>Abre el link de reserva que recibiste por WhatsApp.</h1>
        <p>
          Cada reserva tiene un enlace unico con el vehiculo, fechas, horas y valor. Si no tienes el link, escribenos y te
          lo reenviamos.
        </p>
        <div className="confirmation-actions">
          <a
            href={buildWhatsappHref(null, props.t)}
            target="_blank"
            rel="noreferrer"
            onClick={() => reportWhatsappContact({ content_name: 'reservation_verification_whatsapp' })}
          >
            Pedir link por WhatsApp
          </a>
          <a href="/#cotizador">Ir al cotizador</a>
        </div>
      </section>
    </Shell>
  )
}

function ChangeRequestCapturePage(props) {
  const { payload } = useParams()
  const [status, setStatus] = useState('Registrando solicitud...')

  useEffect(() => {
    async function saveRequest() {
      try {
        const request = decodeReservationPayload(payload)

        try {
          await appendSharedChangeRequest(request)
          setStatus('Solicitud registrada en la base. Ya puedes revisarla en el calendario.')
          return
        } catch {
          // Fallback below keeps the old single-device behavior until Supabase is connected.
        }

        const savedRequests = JSON.parse(window.localStorage.getItem('easy-rent-change-requests') ?? '[]')
        const currentRequests = Array.isArray(savedRequests) ? savedRequests : []
        const alreadyExists = currentRequests.some((item) => item.id === request.id)
        const nextRequests = alreadyExists ? currentRequests : [request, ...currentRequests]

        window.localStorage.setItem('easy-rent-change-requests', JSON.stringify(nextRequests))
        setStatus('Solicitud registrada localmente. Conecta la base para sincronizarla con todos los dispositivos.')
      } catch {
        setStatus('No pudimos registrar esta solicitud. Pide al cliente que la envie nuevamente.')
      }
    }

    saveRequest()
  }, [payload])

  return (
    <Shell {...props}>
      <section className="confirmation-page">
        <p className="eyebrow">Solicitud de cambio</p>
        <h1>{status}</h1>
        <div className="confirmation-actions">
          <a href="/calendario">Abrir calendario</a>
        </div>
      </section>
    </Shell>
  )
}

function HomePage(props) {
  const { currency, rates, t, language } = props
  const fleetByPrice = useMemo(() => [...vehicles].sort((left, right) => left.pricePerDay - right.pricePerDay), [])

  return (
    <Shell {...props}>
      <section className="hero-section">
        <div className="hero-media">
          <img
            src="/images/home/fleet-hero.jpg"
            alt="Flota principal de Easy Rent con Fortuner, Mazda CX-30, Mazda 2 y Kia Picanto"
          />
        </div>

        <div className="hero-overlay">
          <div className="hero-panel">
            <p className="eyebrow">{t.heroEyebrow}</p>
            <h1>{t.heroTitle}</h1>
            <p className="hero-copy">{t.heroCopy}</p>

            <div className="hero-proof">
              <Icon name="verifiedCheck" />
              <div>
                <strong>{t.heroProofTitle}</strong>
                <span>{t.heroProofCopy}</span>
              </div>
            </div>

            <div className="hero-actions">
              <a
                href={buildWhatsappHref(null, t)}
                target="_blank"
                rel="noreferrer"
                onClick={() => reportWhatsappContact({ content_name: 'hero_whatsapp' })}
              >
                {t.quoteWhatsapp}
              </a>
              <a href="#flota">{t.viewFleet}</a>
            </div>

            <div className="hero-rate-card">
              <span className="rate-label">{t.baseRate}</span>
              <strong>{formatPriceFromCop(fleetByPrice[0].pricePerDay, currency, rates)}</strong>
              <span>{t.perDay}</span>
            </div>

            <div className="hero-price-list" aria-label="Tarifas por vehículo">
              {fleetByPrice.map((vehicle) => (
                <article key={vehicle.slug}>
                  <span>{vehicle.name}</span>
                  <strong>{formatPriceFromCop(vehicle.pricePerDay, currency, rates)}</strong>
                  <small>{t.priceOneDay}</small>
                </article>
              ))}
            </div>
          </div>

          <div className="stats-panel">
            {t.stats.map((stat) => (
              <article key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fleet-section" id="flota">
        <div className="section-heading">
          <p className="eyebrow">{t.fleetEyebrow}</p>
          <h2>{t.fleetTitle}</h2>
          <p>{interpolate(t.fleetCopy, { days: rentalTerms.minimumDays })}</p>
        </div>

        <div className="fleet-grid">
          {vehicles.map((vehicle) => {
            const vehicleCopy = getVehicleCopy(vehicle, language)

            return (
              <VehicleCard
                key={vehicle.slug}
                vehicle={vehicle}
                vehicleCopy={vehicleCopy}
                currency={currency}
                rates={rates}
                t={t}
              />
            )
          })}
        </div>
      </section>

      <QuoteCalculator currency={currency} rates={rates} t={t} language={language} />

      <section className="benefits-section" id="beneficios">
        <div className="section-heading narrow">
          <p className="eyebrow">{t.benefitsEyebrow}</p>
          <h2>{t.benefitsTitle}</h2>
        </div>

        <div className="benefits-grid">
          {t.benefits.map((benefit) => (
            <BenefitCard key={benefit.title} {...benefit} />
          ))}
        </div>
      </section>

      <section className="requirements-section" id="requisitos">
        <div className="section-heading">
          <p className="eyebrow">{t.requirementsEyebrow}</p>
          <h2>{t.requirementsTitle}</h2>
        </div>

        <div className="requirements-grid">
          {t.requirements.map((requirement) => (
            <RequirementCard key={requirement.title} {...requirement} />
          ))}
        </div>
        <p className="requirements-note">{interpolate(t.minRental, { days: rentalTerms.minimumDays })}</p>
        <ReservationNote t={t} />
      </section>

      <section className="reviews-section" id="resenas">
        <div className="section-heading">
          <p className="eyebrow">{t.reviewsEyebrow}</p>
          <h2>{t.reviewsTitle}</h2>
          <p>{t.reviewsCopy}</p>
        </div>

        <div className="review-grid">
          {t.reviews.map((review) => (
            <article className="review-card" key={review.name}>
              <div className="review-head">
                <div>
                  <strong>{review.name}</strong>
                  <span>{review.when}</span>
                </div>
                <GoogleVerifiedBadge t={t} />
              </div>
              <p>{review.quote}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="final-cta">
        <div>
          <p className="eyebrow">{t.finalEyebrow}</p>
          <h2>{t.finalTitle}</h2>
          <p>{t.finalCopy}</p>
        </div>
        <a
          href={buildWhatsappHref(null, t)}
          target="_blank"
          rel="noreferrer"
          onClick={() => reportWhatsappContact({ content_name: 'final_cta_whatsapp' })}
        >
          {t.quoteWhatsapp}
        </a>
      </section>
    </Shell>
  )
}

function VehicleCard({ vehicle, vehicleCopy, currency, rates, t }) {
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const activeImage = vehicle.gallery[activeImageIndex] ?? vehicle.gallery[0]

  function showPreviousImage() {
    setActiveImageIndex((currentIndex) =>
      currentIndex === 0 ? vehicle.gallery.length - 1 : currentIndex - 1,
    )
  }

  function showNextImage() {
    setActiveImageIndex((currentIndex) =>
      currentIndex === vehicle.gallery.length - 1 ? 0 : currentIndex + 1,
    )
  }

  return (
    <article className="vehicle-card">
      <div className="vehicle-image-wrap">
        <img src={activeImage.src} alt={activeImage.alt} />
        {vehicle.gallery.length > 1 && (
          <>
            <div className="vehicle-image-controls" aria-label={`Fotos de ${vehicle.name}`}>
              <button type="button" onClick={showPreviousImage} aria-label="Foto anterior">
                <Icon name="arrowLeft" />
              </button>
              <button type="button" onClick={showNextImage} aria-label="Foto siguiente">
                <Icon name="arrowLeft" />
              </button>
            </div>
            <div className="vehicle-image-dots" aria-hidden="true">
              {vehicle.gallery.map((image, index) => (
                <span key={image.src} className={index === activeImageIndex ? 'is-active' : ''} />
              ))}
            </div>
          </>
        )}
        <div className="vehicle-badges">
          <span>{vehicle.seats} puestos</span>
          <span>{vehicleCopy.transmission}</span>
        </div>
      </div>

      <div className="vehicle-card-body">
        <div>
          <p className="vehicle-type">{vehicleCopy.category}</p>
          <h3>{vehicle.name}</h3>
          <p>{vehicleCopy.shortDescription}</p>
        </div>

        <BasePriceBlock vehicle={vehicle} currency={currency} rates={rates} t={t} />
        <PromotionsList pricePerDay={vehicle.pricePerDay} currency={currency} rates={rates} t={t} />

        <div className="vehicle-actions">
          <Link to={`/vehiculos/${vehicle.slug}`}>{t.viewDetails}</Link>
          <a
            href={buildWhatsappHref(vehicle.name, t, t.quote.toLowerCase())}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              reportWhatsappContact({
                content_name: vehicle.name,
                content_category: 'vehicle',
                content_ids: [vehicle.slug],
                value: vehicle.pricePerDay,
                currency: rentalTerms.currency,
              })
            }
          >
            {t.quote}
          </a>
        </div>
      </div>
    </article>
  )
}

function BasePriceBlock({ vehicle, currency, rates, t }) {
  return (
    <div className="vehicle-price">
      <span>{t.priceOneDay}</span>
      <strong>{formatPriceFromCop(vehicle.pricePerDay, currency, rates)}</strong>
      <span>{t.normalDailyRate}</span>
    </div>
  )
}

function PromotionsList({ pricePerDay, currency, rates, t }) {
  return (
    <div className="promo-list" aria-label={t.promotionsTitle}>
      {buildPromotions(pricePerDay).map((promotion) => (
        <article key={promotion.minDays} className="promo-item">
          <div>
            <strong>{promotion.discount}% OFF</strong>
            <span>{interpolate(t.daysPlus, { days: promotion.minDays })}</span>
          </div>
          <p>
            {formatPriceFromCop(promotion.discountedDayRate, currency, rates)}
            {t.perDayShort}
            <small>
              {t.total} {formatPriceFromCop(promotion.total, currency, rates)}
            </small>
            {promotion.freeDays > 0 && (
              <small className="monthly-free-note">
                {interpolate(t.monthlyFreeDayNote, {
                  billedDays: promotion.billedDays,
                  freeDays: promotion.freeDays,
                  totalDays: promotion.minDays,
                })}
              </small>
            )}
          </p>
        </article>
      ))}
    </div>
  )
}

function BenefitCard({ icon, title, text }) {
  return (
    <article className="benefit-card">
      <div className="icon-chip">
        <Icon name={icon} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  )
}

function RequirementCard({ icon, title, text }) {
  return (
    <article className="requirement-card">
      <div className="icon-chip">
        <Icon name={icon} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  )
}

function ReservationNote({ t, compact = false }) {
  return (
    <article className={compact ? 'reservation-note is-compact' : 'reservation-note'}>
      <div className="icon-chip">
        <Icon name="card" />
      </div>
      <div>
        <h3>{t.reservationTitle}</h3>
        <p>{t.reservationCopy}</p>
      </div>
    </article>
  )
}

function GoogleVerifiedBadge({ t }) {
  return (
    <span className="google-verified-badge" aria-label="Google verified">
      <span className="google-word" aria-hidden="true">
        <span className="g-blue">G</span>
        <span className="g-red">o</span>
        <span className="g-yellow">o</span>
        <span className="g-blue">g</span>
        <span className="g-green">l</span>
        <span className="g-red">e</span>
      </span>
      <span className="google-verified-mark">
        <Icon name="verifiedCheck" />
        {t.verified}
      </span>
    </span>
  )
}

function VehiclePage(props) {
  const { currency, rates, t, language } = props
  const { slug } = useParams()
  const vehicle = vehicles.find((item) => item.slug === slug)
  const vehicleCopy = vehicle ? getVehicleCopy(vehicle, language) : null
  const [selectedImage, setSelectedImage] = useState(vehicle?.gallery[0] ?? null)

  useEffect(() => {
    setSelectedImage(vehicle?.gallery[0] ?? null)
  }, [vehicle])

  useEffect(() => {
    reportVehicleView(vehicle)
  }, [vehicle])

  if (!vehicle) {
    return (
      <Shell {...props}>
        <section className="missing-page">
          <h1>{t.missingTitle}</h1>
          <p>{t.missingCopy}</p>
          <Link to="/">{t.home}</Link>
        </section>
      </Shell>
    )
  }

  return (
    <Shell {...props}>
      <section className="vehicle-hero">
        <div className="vehicle-copy">
          <Link className="back-link" to="/">
            <Icon name="arrowLeft" />
            {t.backToFleet}
          </Link>
          <p className="eyebrow">{vehicleCopy.category}</p>
          <h1>{vehicle.name}</h1>
          <p className="vehicle-subtitle">{vehicleCopy.shortDescription}</p>

          <div className="spec-row">
            <SpecPill icon="seats" label={`${vehicle.seats} puestos`} />
            <SpecPill icon="fuel" label={vehicleCopy.fuel} />
            <SpecPill icon="gear" label={vehicleCopy.transmission} />
            <SpecPill icon="engine" label={`${vehicle.engine} L`} />
          </div>

          <div className="price-panel">
            <BasePriceBlock vehicle={vehicle} currency={currency} rates={rates} t={t} />
            <p>
              {interpolate(t.regularRateNote, {
                price: formatPriceFromCop(vehicle.pricePerDay, currency, rates),
                days: rentalTerms.minimumDays,
              })}
            </p>
            <ReservationNote t={t} compact />
            <a
              href={buildWhatsappHref(vehicle.name, t, t.quote.toLowerCase())}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                reportWhatsappContact({
                  content_name: vehicle.name,
                  content_category: 'vehicle',
                  content_ids: [vehicle.slug],
                  value: vehicle.pricePerDay,
                  currency: rentalTerms.currency,
                })
              }
            >
              {t.quoteWhatsapp}
            </a>
          </div>
        </div>

        <div className="vehicle-gallery">
          <div className="gallery-main">
            <img src={selectedImage.src} alt={selectedImage.alt} />
          </div>

          <div className="gallery-strip">
            {vehicle.gallery.map((image) => (
              <button
                key={image.src}
                type="button"
                className={selectedImage.src === image.src ? 'is-active' : ''}
                onClick={() => setSelectedImage(image)}
              >
                <img src={image.src} alt={image.alt} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="vehicle-details">
        <article className="details-card">
          <p className="eyebrow">{t.idealFor}</p>
          <h2>{vehicleCopy.fitTitle}</h2>
          <p>{vehicleCopy.fitCopy}</p>
        </article>

        <article className="details-card">
          <p className="eyebrow">{t.promotionsTitle}</p>
          <ul className="details-list">
            {buildPromotions(vehicle.pricePerDay).map((promotion) => (
              <li key={promotion.minDays}>
                <Icon name="check" />
                <span>
                  {promotion.discount}% OFF {interpolate(t.fromDays, { days: promotion.minDays })}:{' '}
                  {formatPriceFromCop(promotion.discountedDayRate, currency, rates)}
                  {t.perDayShort} | {t.total} {formatPriceFromCop(promotion.total, currency, rates)}
                  {promotion.freeDays > 0 && (
                    <>
                      {' '}
                      ({interpolate(t.monthlyFreeDayNote, {
                        billedDays: promotion.billedDays,
                        freeDays: promotion.freeDays,
                        totalDays: promotion.minDays,
                      })})
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="details-card">
          <p className="eyebrow">{t.includes}</p>
          <ul className="details-list">
            {vehicleCopy.included.map((item) => (
              <li key={item}>
                <Icon name="check" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="details-card">
          <p className="eyebrow">{t.maintenanceTitle}</p>
          <h2>{t.maintenanceTitle}</h2>
          <p>{t.maintenanceCopy}</p>
        </article>

        <article className="details-card">
          <p className="eyebrow">{t.features}</p>
          <ul className="details-list">
            {vehicleCopy.highlights.map((item) => (
              <li key={item}>
                <Icon name="check" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </Shell>
  )
}

function SpecPill({ icon, label }) {
  return (
    <span className="spec-pill">
      <Icon name={icon} />
      {label}
    </span>
  )
}

function MetaPageViewTracker() {
  const location = useLocation()

  useEffect(() => {
    initMetaPixel()
  }, [])

  useEffect(() => {
    reportMetaPageView()
  }, [location.pathname, location.search])

  return null
}

function App() {
  const [language, setLanguage] = useState('es')
  const [currency, setCurrency] = useState(rentalTerms.currency)
  const { rates, status: exchangeStatus } = useExchangeRates(currency, setCurrency)
  const t = translations[language]
  const routeProps = {
    language,
    setLanguage,
    currency,
    setCurrency,
    exchangeStatus,
    rates,
    t,
  }

  useEffect(() => {
    document.documentElement.lang = language === 'es' ? 'es-CO' : language
  }, [language])

  return (
    <BrowserRouter>
      <ScrollToTop />
      <MetaPageViewTracker />
      <Routes>
        <Route path="/" element={<HomePage {...routeProps} />} />
        <Route path="/agenda" element={<ProtectedAgendaPage {...routeProps} />} />
        <Route path="/calendario" element={<ProtectedAgendaPage {...routeProps} />} />
        <Route path="/r/:payload" element={<ReservationConfirmationPage {...routeProps} />} />
        <Route path="/reserva/:payload" element={<ReservationConfirmationPage {...routeProps} />} />
        <Route path="/solicitud-cambio/:payload" element={<ChangeRequestCapturePage {...routeProps} />} />
        <Route path="/verifica-tu-reserva" element={<VerifyReservationPage {...routeProps} />} />
        <Route path="/vehiculos/:slug" element={<VehiclePage {...routeProps} />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

