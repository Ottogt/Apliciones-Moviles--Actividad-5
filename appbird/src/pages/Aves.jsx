import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BirdCard from '../components/BirdCard'
import { fetchGuatemalaBirds } from '../services/api'

export default function Aves() {
  const [recordings, setRecordings] = useState([])
  const [meta, setMeta] = useState({ numRecordings: 0, numSpecies: 0, source: '' })
  const [warning, setWarning] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      setWarning(null)

      try {
        const data = await fetchGuatemalaBirds()
        if (cancelled) return
        setRecordings(data.recordings)
        setMeta({
          numRecordings: data.numRecordings,
          numSpecies: data.numSpecies,
          source: data.source,
        })
        if (data.apiWarning) setWarning(data.apiWarning)
      } catch (err) {
        if (cancelled) return
        setError(err.message || 'No se pudieron cargar las aves')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="phone-frame aves-screen">
      <header className="screen-header aves-header">
        <Link to="/" className="back-link" aria-label="Volver al inicio">
          ←
        </Link>
        <h1>Aves de Guatemala</h1>
      </header>

      <main className="aves-content">
        {loading && <p className="status-msg">Cargando grabaciones…</p>}

        {error && (
          <div className="status-msg error">
            <p>{error}</p>
            <button type="button" className="btn-retry" onClick={() => window.location.reload()}>
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="meta-line">
              {meta.numRecordings} grabaciones · {meta.numSpecies} especies
              {meta.source === 'local' ? ' · datos locales' : ''}
            </p>
            {warning && (
              <p className="meta-line warn-line">
                API remota no disponible; mostrando respaldo local.
              </p>
            )}
            <div className="bird-list">
              {recordings.map((bird) => (
                <BirdCard key={bird.id} bird={bird} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
