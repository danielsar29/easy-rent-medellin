import { mkdir, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const supportedVideoExtensions = new Set(['.mp4', '.mov', '.m4v'])
const campaignName = 'Easy Rent | Extranjeros proximos a viajar a Medellin | WhatsApp'
const whatsappNumber = '573104711489'

const adsets = [
  { countryCode: 'USA', country: 'Estados Unidos', language: 'en', name: 'ADSET | USA | EN | Broad | WhatsApp', dailyBudgetCop: 45000 },
  { countryCode: 'ESPANA', country: 'Espana', language: 'es', name: 'ADSET | ESPANA | ES | Broad | WhatsApp', dailyBudgetCop: 25000 },
  { countryCode: 'MEXICO', country: 'Mexico', language: 'es', name: 'ADSET | MEXICO | ES | Broad | WhatsApp', dailyBudgetCop: 25000 },
  { countryCode: 'ITALIA', country: 'Italia', language: 'it', name: 'ADSET | ITALIA | IT | Broad | WhatsApp', dailyBudgetCop: 25000 },
]

const copyByLanguage = {
  en: {
    primaryText:
      'Flying to Medellin? Have your rental car waiting when you arrive at Jose Maria Cordova International Airport. Choose the Mazda 2 for an agile and comfortable drive or the Toyota Fortuner for more space, luggage and family travel. Request your quote on WhatsApp.',
    headline: 'Your car ready in Medellin',
    description: 'Airport delivery available.',
    whatsappMessage({ country, vehicle, adReference }) {
      return [
        'Hello Easy Rent. I am traveling to Medellin and would like a rental quote.',
        '',
        `Country: ${country}`,
        `Vehicle: ${vehicle}`,
        'Arrival date:',
        'Return date:',
        'Number of passengers:',
        'Airport delivery: Yes/No',
        `Ad reference: ${adReference}`,
      ].join('\n')
    },
  },
  es: {
    primaryText:
      'Viajas proximamente a Medellin? Recibe tu vehiculo en el Aeropuerto Internacional Jose Maria Cordova. Elige el Mazda 2 para moverte con comodidad o la Toyota Fortuner si necesitas mas espacio para pasajeros y equipaje. Solicita tu cotizacion por WhatsApp.',
    headline: 'Tu vehiculo listo en Medellin',
    description: 'Entrega disponible en el aeropuerto.',
    whatsappMessage({ country, vehicle, adReference }) {
      return [
        'Hola Easy Rent. Viajare a Medellin y quiero solicitar una cotizacion.',
        '',
        `Pais: ${country}`,
        `Vehiculo: ${vehicle}`,
        'Fecha de llegada:',
        'Fecha de devolucion:',
        'Numero de pasajeros:',
        'Entrega en el aeropuerto: Si/No',
        `Referencia del anuncio: ${adReference}`,
      ].join('\n')
    },
  },
  it: {
    primaryText:
      'Stai viaggiando a Medellin? Trova la tua auto pronta al tuo arrivo all Aeroporto Internazionale Jose Maria Cordova. Scegli la Mazda 2 per muoverti comodamente o la Toyota Fortuner se hai bisogno di piu spazio per passeggeri e bagagli. Richiedi un preventivo su WhatsApp.',
    headline: 'La tua auto pronta a Medellin',
    description: 'Consegna disponibile in aeroporto.',
    whatsappMessage({ country, vehicle, adReference }) {
      return [
        'Ciao Easy Rent. Viaggero a Medellin e vorrei richiedere un preventivo.',
        '',
        `Paese: ${country}`,
        `Veicolo: ${vehicle}`,
        'Data di arrivo:',
        'Data di riconsegna:',
        'Numero di passeggeri:',
        'Consegna in aeroporto: Si/No',
        `Riferimento annuncio: ${adReference}`,
      ].join('\n')
    },
  },
}

const vehicleLabels = {
  mazda_2: 'Mazda 2',
  fortuner: 'Toyota Fortuner',
}

function normalizeText(value) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[ñ]/gi, 'n')
    .toLowerCase()
}

function cleanConcept(filename, language, vehicle) {
  const extension = path.extname(filename)
  let concept = filename.slice(0, -extension.length)

  concept = concept
    .replace(/\d{12,14}(?:_\d+)?$/u, '')
    .replace(/\b(espanol|español|spanish|ingles|english|italiano|italian)\b/giu, '')
    .replace(/\b(mazda[_\s-]?2|fortuner|toyota)\b/giu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

  if (!concept) {
    concept = [language ?? 'unknown', vehicle ?? 'vehicle'].join(' ')
  }

  return concept
    .split(/\s+/u)
    .filter(Boolean)
    .join(' ')
    .toUpperCase()
}

function detectLanguage(filename) {
  const normalized = normalizeText(filename)

  if (/\b(ingles|english)\b/u.test(normalized)) return 'en'
  if (/\b(espanol|spanish)\b/u.test(normalized)) return 'es'
  if (/\b(italiano|italian)\b/u.test(normalized)) return 'it'

  return null
}

function detectVehicle(filename) {
  const normalized = normalizeText(filename)

  if (/mazda[\s_-]?2/u.test(normalized)) return 'mazda_2'
  if (/fortuner|toyota/u.test(normalized)) return 'fortuner'

  return null
}

function buildAdReference({ countryCode, language, vehicle, concept, variant }) {
  return [countryCode, language, vehicle, concept, variant]
    .join('-')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, '-')
    .replace(/^-|-$/gu, '')
}

function buildWhatsappUrl(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function csvEscape(value) {
  const text = String(value ?? '')

  if (/[",\n]/u.test(text)) {
    return `"${text.replace(/"/gu, '""')}"`
  }

  return text
}

function toCsv(rows) {
  const headers = [
    'campaign_name',
    'adset_name',
    'ad_name',
    'country',
    'language',
    'vehicle',
    'concept',
    'variant',
    'daily_budget_cop',
    'status',
    'video_path',
    'primary_text',
    'headline',
    'description',
    'whatsapp_url',
    'warnings',
  ]

  return [
    headers.join(','),
    ...rows.map((row) => headers.map((header) => csvEscape(row[header])).join(',')),
  ].join('\n')
}

async function main() {
  const inputDir = process.argv[2]
  const outputDir = process.argv[3] ?? path.resolve(process.cwd(), 'campaigns', 'meta-international-whatsapp')

  if (!inputDir) {
    throw new Error('Usage: node scripts/prepare-meta-campaign-draft.mjs "<video-folder>" [output-folder]')
  }

  const absoluteInputDir = path.resolve(inputDir)
  const files = await readdir(absoluteInputDir, { withFileTypes: true })
  const videoFiles = files
    .filter((entry) => entry.isFile() && supportedVideoExtensions.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, 'es'))

  const variantCounters = new Map()
  const assets = videoFiles.map((filename) => {
    const language = detectLanguage(filename)
    const vehicle = detectVehicle(filename)
    const concept = cleanConcept(filename, language, vehicle)
    const counterKey = [language ?? 'unknown', vehicle ?? 'unknown', concept].join('|')
    const nextCounter = (variantCounters.get(counterKey) ?? 0) + 1
    variantCounters.set(counterKey, nextCounter)

    return {
      original_filename: filename,
      video_path: path.join(absoluteInputDir, filename),
      language,
      vehicle,
      concept,
      variant: String(nextCounter).padStart(2, '0'),
      warnings: [
        language ? null : 'Idioma no identificado en el nombre del archivo',
        vehicle ? null : 'Vehiculo no identificado en el nombre del archivo',
      ].filter(Boolean),
    }
  })

  const readyAssets = assets.filter((asset) => asset.language && asset.vehicle)
  const reviewAssets = assets.filter((asset) => asset.warnings.length > 0)
  const ads = readyAssets.flatMap((asset) =>
    adsets
      .filter((adset) => adset.language === asset.language)
      .map((adset) => {
        const languageCopy = copyByLanguage[asset.language]
        const vehicleLabel = vehicleLabels[asset.vehicle]
        const adReference = buildAdReference({
          countryCode: adset.countryCode,
          language: asset.language,
          vehicle: vehicleLabel,
          concept: asset.concept,
          variant: asset.variant,
        })
        const whatsappMessage = languageCopy.whatsappMessage({
          country: adset.country,
          vehicle: vehicleLabel,
          adReference,
        })

        return {
          campaign_name: campaignName,
          adset_name: adset.name,
          ad_name: `AD | ${adset.countryCode} | ${asset.language.toUpperCase()} | ${vehicleLabel.toUpperCase()} | ${asset.concept} | ${asset.variant}`,
          country: adset.country,
          language: asset.language,
          vehicle: vehicleLabel,
          concept: asset.concept,
          variant: asset.variant,
          daily_budget_cop: adset.dailyBudgetCop,
          status: 'draft',
          video_path: asset.video_path,
          original_filename: asset.original_filename,
          primary_text: languageCopy.primaryText,
          headline: languageCopy.headline,
          description: languageCopy.description,
          whatsapp_message: whatsappMessage,
          whatsapp_url: buildWhatsappUrl(whatsappMessage),
          ad_reference: adReference,
          warnings: asset.warnings.join('; '),
        }
      }),
  )

  const draft = {
    generated_at: new Date().toISOString(),
    source_folder: absoluteInputDir,
    campaign: {
      name: campaignName,
      objective: 'Leads / clientes potenciales',
      destination: 'WhatsApp',
      publication_guardrail: 'No publicar ni consumir presupuesto sin confirmacion explicita.',
      status: 'draft',
    },
    adsets,
    assets,
    ads,
    review_required: reviewAssets,
    retargeting_draft: {
      campaign_name: 'Easy Rent | Retargeting internacional | WhatsApp',
      status: 'prepared_not_launched',
      audiences: [
        'Visitantes del sitio web durante 30 dias',
        'Personas que interactuaron con Instagram o Facebook',
        'Personas que vieron al menos 50% de un video',
        'Personas que iniciaron conversacion',
        'Prospectos que cotizaron y no reservaron',
        'Excluir reservas confirmadas',
      ],
    },
    tracking_fields: [
      'country',
      'language',
      'vehicle',
      'concept',
      'video_filename',
      'campaign_id',
      'adset_id',
      'ad_id',
      'spend',
      'reach',
      'impressions',
      'video_views',
      'whatsapp_clicks',
      'conversations',
      'qualified_leads',
      'quotes_sent',
      'confirmed_bookings',
      'attributed_revenue',
      'cost_per_qualified_lead',
      'cost_per_booking',
      'roas',
    ],
  }

  await mkdir(outputDir, { recursive: true })
  await writeFile(path.join(outputDir, 'campaign-draft.json'), `${JSON.stringify(draft, null, 2)}\n`, 'utf8')
  await writeFile(path.join(outputDir, 'ads-draft.csv'), `${toCsv(ads)}\n`, 'utf8')
  await writeFile(path.join(outputDir, 'assets-review.csv'), `${toCsv(reviewAssets)}\n`, 'utf8')

  console.log(`Videos detectados: ${assets.length}`)
  console.log(`Videos listos: ${readyAssets.length}`)
  console.log(`Videos por revisar: ${reviewAssets.length}`)
  console.log(`Anuncios borrador generados: ${ads.length}`)
  console.log(`Salida: ${outputDir}`)
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
