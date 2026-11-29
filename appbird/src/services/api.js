/**
 * AppBird — consumo REST de grabaciones de Guatemala (xeno-canto).
 *
 * El enunciado indica:
 *   https://xeno-canto.org/api/2/recordings?query=cnt:guatemala
 *
 * La API v2 fue descontinuada. La v3 usa el mismo query y requiere una
 * API key gratuita (https://xeno-canto.org/account). Si no hay key o
 * falla la red, se usan datos locales en /data/guatemala.json.
 */

const QUERY = 'cnt:guatemala'
const LOCAL_DATA_URL = '/data/guatemala.json'

function mapRecording(item) {
  const scientific = `${item.gen || ''} ${item.sp || ''}`.trim()
  return {
    id: item.id,
    familia: item.fam || item.gen || 'N/D',
    nombre: item.en || scientific || 'Sin nombre',
    ubicacion: item.loc || 'N/D',
    descubridor: item.rec || 'N/D',
    audioUrl: normalizeAudioUrl(item.file),
    imageUrl: resolveImageUrl(item),
  }
}

function resolveImageUrl(item) {
  if (item.img) return item.img
  if (item.sono?.small) {
    const s = item.sono.small
    return s.startsWith('//') ? `https:${s}` : s
  }
  // Imagen por especie vía Wikipedia (miniatura)
  const title = item.en || `${item.gen || ''} ${item.sp || ''}`.trim()
  if (!title) return null
  return `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`
}

/**
 * Normaliza URLs de audio que puedan venir como //dominio/... o relativas.
 */
export function normalizeAudioUrl(file) {
  if (!file) return null
  if (file.startsWith('//')) return `https:${file}`
  if (file.startsWith('http')) return file
  return `https://xeno-canto.org${file.startsWith('/') ? '' : '/'}${file}`
}

function parseResponse(data) {
  if (!data?.recordings || !Array.isArray(data.recordings)) {
    throw new Error('La respuesta no contiene grabaciones')
  }

  return {
    numRecordings: Number(data.numRecordings) || data.recordings.length,
    numSpecies: Number(data.numSpecies) || 0,
    recordings: data.recordings.map(mapRecording),
    source: data._source || 'api',
  }
}

async function fetchLocalFallback() {
  const response = await fetch(LOCAL_DATA_URL)
  if (!response.ok) {
    throw new Error('No se pudo cargar el respaldo local de aves')
  }
  const data = await response.json()
  data._source = 'local'
  return parseResponse(data)
}

async function fetchLiveApi() {
  const key = import.meta.env.VITE_XENO_CANTO_KEY

  const v2Url = `/api/2/recordings?query=${encodeURIComponent(QUERY)}`
  const v3Url = key
    ? `/api/3/recordings?query=${encodeURIComponent(QUERY)}&key=${encodeURIComponent(key)}`
    : null

  const urls = [v2Url, ...(v3Url ? [v3Url] : [])]
  let lastError = null

  for (const url of urls) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4000)

    try {
      const response = await fetch(url, { signal: controller.signal })
      const data = await response.json().catch(() => null)

      if (!response.ok || data?.error) {
        lastError = new Error(
          data?.message || `Error HTTP ${response.status} al consultar xeno-canto`,
        )
        continue
      }

      return parseResponse(data)
    } catch (err) {
      lastError =
        err.name === 'AbortError'
          ? new Error('Tiempo de espera agotado al consultar xeno-canto')
          : err
    } finally {
      clearTimeout(timer)
    }
  }

  throw lastError || new Error('No se pudo contactar la API de xeno-canto')
}

/**
 * Obtiene las grabaciones de aves de Guatemala.
 * Prioriza la API en vivo; si falla, usa el JSON local.
 */
export async function fetchGuatemalaBirds() {
  try {
    return await fetchLiveApi()
  } catch (liveError) {
    console.warn('API xeno-canto no disponible, usando datos locales:', liveError.message)
    const local = await fetchLocalFallback()
    local.apiWarning = liveError.message
    return local
  }
}
