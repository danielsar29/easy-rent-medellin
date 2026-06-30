import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import './App.css'
import { Icon } from './components/Icon'
import { contact, rentalTerms, reviews, siteStats, vehicles } from './data/vehicles'

const formatCop = new Intl.NumberFormat('es-CO')

function formatPrice(value) {
  return `$${formatCop.format(value)}`
}

function buildPromotions(pricePerDay) {
  return rentalTerms.promotions.map((promotion) => {
    const discountedDayRate = Math.round(pricePerDay * (1 - promotion.discount / 100))
    const total = discountedDayRate * promotion.minDays

    return {
      ...promotion,
      discountedDayRate,
      total,
    }
  })
}

function getEntryPromotion(pricePerDay) {
  const bestPromotion = rentalTerms.promotions.reduce((best, current) =>
    current.discount > best.discount ? current : best,
  )

  const discountedDayRate = Math.round(pricePerDay * (1 - bestPromotion.discount / 100))

  return {
    ...bestPromotion,
    discountedDayRate,
    total: discountedDayRate * bestPromotion.minDays,
  }
}

function buildWhatsappHref(vehicleName, label = 'cotizar') {
  const baseMessage = vehicleName
    ? `Hola, quiero ${label} el ${vehicleName}.`
    : 'Hola, quiero cotizar un vehículo con Easy Rent.'

  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(baseMessage)}`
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

function Shell({ children }) {
  return (
    <div className="shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Easy Rent A Car">
          <img className="brand-logo" src="/brand/easy-rent-logo.jpg" alt="Easy Rent A Car" />
          <span className="brand-copy">
            <strong>Easy Rent</strong>
            <span>Rent a Car</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Principal">
          <a href="/#flota">Flota</a>
          <a href="/#beneficios">Ventajas</a>
          <a href="/#requisitos">Requisitos</a>
          <a href="/#resenas">Reseñas</a>
        </nav>

        <a className="header-cta" href={buildWhatsappHref()} target="_blank" rel="noreferrer">
          Cotizar por WhatsApp
        </a>
      </header>

      <main>{children}</main>

      <footer className="site-footer">
        <div className="footer-copy">
          <p className="footer-kicker">Easy Rent A Car</p>
          <h2>Renta tu carro en Medellín con entrega fácil y atención ágil.</h2>
          <a href={`tel:${contact.phoneLink}`}>{contact.phoneDisplay}</a>
        </div>
        <div className="footer-map-card">
          <div className="footer-map-head">
            <p className="footer-kicker">Ubicación</p>
            <a
              href="https://maps.google.com/?q=Calle+2B+%2381A-513,+Bel%C3%A9n+Loma+de+los+Bernal,+Medell%C3%ADn"
              target="_blank"
              rel="noreferrer"
            >
              Abrir en Google Maps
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
        href={buildWhatsappHref()}
        target="_blank"
        rel="noreferrer"
      >
        <Icon name="whatsapp" />
        <span>WhatsApp 310 471 1489</span>
      </a>
    </div>
  )
}

function HomePage() {
  const fleetByPrice = useMemo(() => [...vehicles].sort((left, right) => left.pricePerDay - right.pricePerDay), [])

  return (
    <Shell>
      <section className="hero-section">
        <div className="hero-media">
          <img
            src="/images/home/fleet-hero.jpg"
            alt="Flota principal de Easy Rent con Fortuner, Mazda CX-30, Mazda 2 y Kia Picanto"
          />
        </div>

        <div className="hero-overlay">
          <div className="hero-panel">
            <p className="eyebrow">Renta de carros en Medellín</p>
            <h1>Elige el carro ideal para tu viaje en Medellín.</h1>
            <p className="hero-copy">
              Desde compactos automáticos hasta SUVs para familia o viaje premium. Entrega en
              Medellín y opción de recogida en aeropuerto.
            </p>

            <div className="hero-actions">
              <a href={buildWhatsappHref()} target="_blank" rel="noreferrer">
                Cotizar por WhatsApp
              </a>
              <a href="#flota">Ver flota</a>
            </div>

            <div className="hero-rate-card">
              <span className="rate-label">Desde</span>
              <strong>{formatPrice(getEntryPromotion(fleetByPrice[0].pricePerDay).discountedDayRate)}</strong>
              <span>COP por día</span>
            </div>

            <div className="hero-price-list" aria-label="Tarifas por vehículo">
              {fleetByPrice.map((vehicle) => (
                <article key={vehicle.slug}>
                  <span>{vehicle.name}</span>
                  <strong>{formatPrice(getEntryPromotion(vehicle.pricePerDay).discountedDayRate)}</strong>
                  <small>desde {getEntryPromotion(vehicle.pricePerDay).minDays} días</small>
                </article>
              ))}
            </div>
          </div>

          <div className="stats-panel">
            {siteStats.map((stat) => (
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
          <p className="eyebrow">Flota disponible</p>
          <h2>Elige el carro con el que vas a disfrutar de Medellín.</h2>
          <p>
            Opciones económicas, ejecutivas y familiares. Renta mínima de {rentalTerms.minimumDays}{' '}
            días.
          </p>
        </div>

        <div className="fleet-grid">
          {vehicles.map((vehicle) => (
            <article className="vehicle-card" key={vehicle.slug}>
              <div className="vehicle-image-wrap">
                <img src={vehicle.cardImage} alt={vehicle.imageAlt} />
                <div className="vehicle-badges">
                  <span>{vehicle.seats} puestos</span>
                  <span>{vehicle.transmission}</span>
                </div>
              </div>

              <div className="vehicle-card-body">
                <div>
                  <p className="vehicle-type">{vehicle.category}</p>
                  <h3>{vehicle.name}</h3>
                  <p>{vehicle.shortDescription}</p>
                </div>

                <div className="vehicle-price">
                  <span>Desde</span>
                  <strong>{formatPrice(getEntryPromotion(vehicle.pricePerDay).discountedDayRate)}</strong>
                  <span>COP por día</span>
                </div>

                <div className="promo-list">
                  {buildPromotions(vehicle.pricePerDay).map((promotion) => (
                    <article key={promotion.minDays} className="promo-item">
                      <div>
                        <strong>{promotion.discount}% OFF</strong>
                        <span>+ {promotion.minDays} días</span>
                      </div>
                      <p>
                        {formatPrice(promotion.discountedDayRate)}/día
                        <small>Total {formatPrice(promotion.total)}</small>
                      </p>
                    </article>
                  ))}
                </div>

                <div className="vehicle-actions">
                  <Link to={`/vehiculos/${vehicle.slug}`}>Ver detalles</Link>
                  <a href={buildWhatsappHref(vehicle.name, 'cotizar')} target="_blank" rel="noreferrer">
                    Cotizar
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="benefits-section" id="beneficios">
        <div className="section-heading narrow">
          <p className="eyebrow">Ventajas Easy Rent</p>
          <h2>Todo lo que necesitas para rentar con tranquilidad en Medellín.</h2>
        </div>

        <div className="benefits-grid">
          <BenefitCard
            icon="map"
            title="Entrega en Medellín"
            text="Llevamos el vehículo a hotel, apartamento u oficina dentro de Medellín."
          />
          <BenefitCard
            icon="plane"
            title="Aeropuerto disponible"
            text="Recogida y entrega en aeropuerto disponibles para que llegues directo a tu vehículo."
          />
          <BenefitCard
            icon="shield"
            title="Seguro incluido"
            text="Conduce con más tranquilidad gracias a una cobertura incluida según condiciones."
          />
          <BenefitCard
            icon="clock"
            title="Atención rápida"
            text="Te ayudamos a confirmar disponibilidad, horarios y entrega de forma ágil."
          />
        </div>
      </section>

      <section className="requirements-section" id="requisitos">
        <div className="section-heading">
          <p className="eyebrow">Requisitos</p>
          <h2>Requisitos claros para recoger tu vehículo sin complicaciones.</h2>
        </div>

        <div className="requirements-grid">
          <RequirementCard
            icon="id"
            title="Cédula o pasaporte"
            text="Documento original vigente y legible. También sirve el ID oficial de tu país."
          />
          <RequirementCard
            icon="license"
            title="Licencia de conducir"
            text="Debe estar vigente. Aceptamos licencia colombiana o internacional válida."
          />
          <RequirementCard
            icon="card"
            title="Depósito de garantía"
            text="Se solicita según el vehículo. La mayor parte se devuelve al entregar el carro y el excedente queda sujeto al tiempo de reporte de fotomultas."
          />
        </div>
        <p className="requirements-note">
          La renta mínima es de {rentalTerms.minimumDays} días.
        </p>
      </section>

      <section className="reviews-section" id="resenas">
        <div className="section-heading">
          <p className="eyebrow">Reseñas</p>
          <h2>Lo que dicen nuestros clientes.</h2>
          <p>Experiencias reales de personas que ya rentaron con Easy Rent.</p>
        </div>

        <div className="review-grid">
          {reviews.map((review) => (
            <article className="review-card" key={review.name}>
              <div className="review-head">
                <div>
                  <strong>{review.name}</strong>
                  <span>{review.when}</span>
                </div>
                <GoogleVerifiedBadge />
              </div>
              <p>{review.quote}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="final-cta">
        <div>
          <p className="eyebrow">Reserva tu vehículo</p>
          <h2>Dinos fechas, zona de entrega y el carro que te interesa.</h2>
          <p>
            Te respondemos con disponibilidad, condiciones y detalles de entrega.
          </p>
        </div>
        <a href={buildWhatsappHref()} target="_blank" rel="noreferrer">
          Cotizar por WhatsApp
        </a>
      </section>
    </Shell>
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

function GoogleVerifiedBadge() {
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
        Verified
      </span>
    </span>
  )
}

function VehiclePage() {
  const { slug } = useParams()
  const vehicle = vehicles.find((item) => item.slug === slug)
  const [selectedImage, setSelectedImage] = useState(vehicle?.gallery[0] ?? null)

  useEffect(() => {
    setSelectedImage(vehicle?.gallery[0] ?? null)
  }, [vehicle])

  if (!vehicle) {
    return (
      <Shell>
        <section className="missing-page">
          <h1>Vehículo no encontrado</h1>
          <p>Volvamos a la flota para seguir la búsqueda.</p>
          <Link to="/">Ir al home</Link>
        </section>
      </Shell>
    )
  }

  return (
    <Shell>
      <section className="vehicle-hero">
        <div className="vehicle-copy">
          <Link className="back-link" to="/">
            <Icon name="arrowLeft" />
            Volver a la flota
          </Link>
          <p className="eyebrow">{vehicle.category}</p>
          <h1>{vehicle.name}</h1>
          <p className="vehicle-subtitle">{vehicle.shortDescription}</p>

          <div className="spec-row">
            <SpecPill icon="seats" label={`${vehicle.seats} puestos`} />
            <SpecPill icon="fuel" label={vehicle.fuel} />
            <SpecPill icon="gear" label={vehicle.transmission} />
            <SpecPill icon="engine" label={`${vehicle.engine} L`} />
          </div>

          <div className="price-panel">
            <div>
              <span>Desde</span>
              <strong>{formatPrice(getEntryPromotion(vehicle.pricePerDay).discountedDayRate)}</strong>
              <span>COP por día</span>
            </div>
            <p>
              Tarifa regular {formatPrice(vehicle.pricePerDay)}/día. Renta mínima de{' '}
              {rentalTerms.minimumDays} días.
            </p>
            <a href={buildWhatsappHref(vehicle.name, 'cotizar')} target="_blank" rel="noreferrer">
              Cotizar por WhatsApp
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
          <p className="eyebrow">Ideal para</p>
          <h2>{vehicle.fitTitle}</h2>
          <p>{vehicle.fitCopy}</p>
        </article>

        <article className="details-card">
          <p className="eyebrow">Promociones por tiempo</p>
          <ul className="details-list">
            {buildPromotions(vehicle.pricePerDay).map((promotion) => (
              <li key={promotion.minDays}>
                <Icon name="check" />
                <span>
                  {promotion.discount}% OFF desde {promotion.minDays} días:
                  {' '}
                  {formatPrice(promotion.discountedDayRate)}/día
                  {' '}
                  | total
                  {' '}
                  {formatPrice(promotion.total)}
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="details-card">
          <p className="eyebrow">Incluye</p>
          <ul className="details-list">
            {vehicle.included.map((item) => (
              <li key={item}>
                <Icon name="check" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="details-card">
          <p className="eyebrow">Características</p>
          <ul className="details-list">
            {vehicle.highlights.map((item) => (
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

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/vehiculos/:slug" element={<VehiclePage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
