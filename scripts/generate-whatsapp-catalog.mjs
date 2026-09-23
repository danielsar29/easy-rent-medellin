import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { rentalTerms, vehicles } from '../src/data/vehicles.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const outDir = path.join(root, 'catalogo-whatsapp')
const siteUrl = 'https://easyrentmedellin.com'

const formatCop = (value) =>
  `$ ${new Intl.NumberFormat('es-CO', {
    maximumFractionDigits: 0,
  }).format(value)} COP`

const csvEscape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`

const promoLine = (vehicle, promo) => {
  const dailyRate = Math.round(vehicle.pricePerDay * (1 - promo.discount / 100))
  const billedDays = promo.minDays === 30 ? 26 : promo.minDays
  const picoNote = promo.minDays === 30 ? ' Se cobran 26 de 30 días por pico y placa.' : ''
  return {
    label: `${promo.discount}% OFF desde ${promo.minDays} días`,
    dailyRate,
    total: dailyRate * billedDays,
    billedDays,
    text: `${promo.discount}% OFF desde ${promo.minDays} días: ${formatCop(dailyRate)}/día.${picoNote} Total: ${formatCop(
      dailyRate * billedDays,
    )}.`,
  }
}

const productLink = (vehicle) => `${siteUrl}/vehiculos/${vehicle.slug}`
const imageLink = (imagePath) => `${siteUrl}${imagePath}`

const catalogRows = vehicles.map((vehicle) => {
  const promos = rentalTerms.promotions.map((promo) => promoLine(vehicle, promo))
  const imageUrls = vehicle.gallery.map((image) => imageLink(image.src))
  const description = `${vehicle.name}. ${vehicle.shortDescription} Precio 1 día: ${formatCop(
    vehicle.pricePerDay,
  )}. Reserva con el 10% del valor. Vehículo con mantenimiento garantizado; puedes solicitar fotos actuales y videollamada para conocerlo antes de rentar.`

  return [
    vehicle.name,
    vehicle.category,
    vehicle.pricePerDay,
    'COP',
    vehicle.shortDescription,
    description,
    productLink(vehicle),
    ...Array.from({ length: 7 }, (_, index) => imageUrls[index] ?? ''),
    promos[0].text,
    promos[1].text,
    promos[2].text,
    promos[3].text,
    'Reserva con 10%. Se pueden enviar fotos actuales y coordinar videollamada. Mantenimiento garantizado.',
  ]
})

const headers = [
  'nombre',
  'categoria',
  'precio_cop',
  'moneda',
  'descripcion_corta',
  'descripcion_whatsapp',
  'link_producto',
  'imagen_1',
  'imagen_2',
  'imagen_3',
  'imagen_4',
  'imagen_5',
  'imagen_6',
  'imagen_7',
  'promocion_5_dias',
  'promocion_12_dias',
  'promocion_20_dias',
  'promocion_30_dias',
  'notas_reserva',
]

const csv = [headers, ...catalogRows].map((row) => row.map(csvEscape).join(',')).join('\n') + '\n'

const productSections = vehicles
  .map((vehicle) => {
    const promos = rentalTerms.promotions.map((promo) => promoLine(vehicle, promo))
    const photos = vehicle.gallery.map((image, index) => `${index + 1}. ${imageLink(image.src)}`).join('\n')

    return `## ${vehicle.name}

**Categoría:** ${vehicle.category}  
**Precio 1 día:** ${formatCop(vehicle.pricePerDay)}  
**Link:** ${productLink(vehicle)}

${vehicle.shortDescription}

${vehicle.name}. ${vehicle.shortDescription} Precio 1 día: ${formatCop(
      vehicle.pricePerDay,
    )}. Reserva con el 10% del valor. Vehículo con mantenimiento garantizado; puedes solicitar fotos actuales y videollamada para conocerlo antes de rentar.

**Promociones:**
${promos.map((promo) => `- ${promo.text}`).join('\n')}

**Fotos para catálogo:**
${photos}

Reserva con el 10% del valor. Mantenimiento garantizado. Puedes solicitar fotos actuales y videollamada para conocer el vehículo antes de rentarlo.`
  })
  .join('\n\n')

const markdown = `# Catálogo WhatsApp - Easy Rent A Car

## Texto general para el perfil

Renta de carros en Medellín con entrega fácil, atención por WhatsApp y vehículos con mantenimiento garantizado. Reserva cualquier vehículo con el 10% del valor. Podemos enviar fotos actuales y coordinar videollamada para que conozcas el carro antes de rentarlo.

${productSections}
`

const knowledgeVehicles = vehicles
  .map((vehicle) => {
    const promos = rentalTerms.promotions.map((promo) => promoLine(vehicle, promo))
    return `### ${vehicle.name}
- Categoría: ${vehicle.category}
- Puestos: ${vehicle.seats}
- Transmisión: ${vehicle.transmission}
- Precio 1 día: ${formatCop(vehicle.pricePerDay)}
- Descripción: ${vehicle.shortDescription}
- Promos que debe responder el agente:
${promos.map((promo) => `  - ${promo.text}`).join('\n')}`
  })
  .join('\n\n')

const knowledge = `# Conocimiento para agente IA de WhatsApp - Easy Rent

Actualizado: 2026-07-26

## Objetivo del agente

Atender clientes de Easy Rent por WhatsApp con precios claros, confirmar datos básicos y llevar la conversación a una cotización o reserva. El agente debe usar estas tarifas como la fuente de verdad.

## Reglas de atención

- Responder siempre con valores en COP.
- Antes de cerrar una cotización, pedir vehículo, fecha de entrega, fecha de devolución, ciudad/zona de entrega, número de pasajeros y si necesita aeropuerto.
- Explicar que la reserva se separa con el 10% del valor.
- Ofrecer enviar fotos actuales y coordinar videollamada para conocer el vehículo antes de rentarlo.
- Mencionar que los vehículos tienen mantenimiento garantizado.
- Para 30 días, el precio promocional publicado descuenta 4 días por pico y placa: se cobran 26 de 30 días. El cliente puede usar el vehículo en horas permitidas esos días.
- Si el cliente quiere usar el vehículo completo sin descuento por pico y placa, cotizar cobrando todos los días del rango.
- No inventar disponibilidad. Si el cliente pide fechas concretas, decir que se confirma disponibilidad antes de reservar.
- No prometer entrega gratis si no está confirmado. Decir: entrega en Medellín según zona y opción de recogida o entrega en aeropuerto.

## Tarifas actuales

${knowledgeVehicles}

## Respuesta base recomendada

Hola, claro. Estos son nuestros precios actuales por día:

${vehicles.map((vehicle) => `- ${vehicle.name}: ${formatCop(vehicle.pricePerDay)}`).join('\n')}

Tenemos descuentos desde 5, 12, 20 y 30 días. Para darte el total exacto, por favor envíame:
1. Vehículo que te interesa
2. Fecha de entrega
3. Fecha de devolución
4. Lugar de entrega
5. Número de pasajeros

La reserva se separa con el 10% del valor. También podemos enviarte fotos actuales y coordinar videollamada para que conozcas el vehículo antes de rentarlo.
`

await fs.mkdir(outDir, { recursive: true })
await fs.writeFile(path.join(outDir, 'easy-rent-catalogo-whatsapp.csv'), csv, 'utf8')
await fs.writeFile(path.join(outDir, 'textos-catalogo-whatsapp.md'), markdown, 'utf8')
await fs.writeFile(path.join(outDir, 'agente-ia-whatsapp-conocimiento.md'), knowledge, 'utf8')

console.log('Catálogo y conocimiento de WhatsApp actualizados.')
