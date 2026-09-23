const fs = require('fs')
const { Client } = require('pg')

function parseEnvFile(path) {
  return Object.fromEntries(
    fs
      .readFileSync(path, 'utf8')
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const separator = line.indexOf('=')
        const key = line.slice(0, separator)
        let value = line.slice(separator + 1)

        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.slice(1, -1)
        }

        return [key, value]
      }),
  )
}

async function main() {
  const env = parseEnvFile('.env.local')
  const connectionString = env.POSTGRES_URL_NON_POOLING || env.POSTGRES_URL

  if (!connectionString) {
    throw new Error('No hay POSTGRES_URL en .env.local')
  }

  const connectionUrl = new URL(connectionString)
  connectionUrl.searchParams.delete('sslmode')

  const client = new Client({
    connectionString: connectionUrl.toString(),
    ssl: { rejectUnauthorized: false },
  })

  await client.connect()
  await client.query(fs.readFileSync('supabase-schema.sql', 'utf8'))
  await client.end()

  console.log('schema ready')
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
