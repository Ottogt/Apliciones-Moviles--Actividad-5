import { useEffect, useRef, useState } from 'react'

export default function BirdCard({ bird }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [imageSrc, setImageSrc] = useState(
    bird.imageUrl && !bird.imageUrl.includes('wikipedia.org/api')
      ? bird.imageUrl
      : null,
  )
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function resolveWikiThumb() {
      if (!bird.imageUrl?.includes('wikipedia.org/api')) return
      try {
        const res = await fetch(bird.imageUrl)
        if (!res.ok) return
        const data = await res.json()
        const src = data?.thumbnail?.source
        if (!cancelled && src) setImageSrc(src)
      } catch {
        /* sin imagen remota */
      }
    }

    setImageSrc(
      bird.imageUrl && !bird.imageUrl.includes('wikipedia.org/api')
        ? bird.imageUrl
        : null,
    )
    setImgError(false)
    resolveWikiThumb()

    return () => {
      cancelled = true
    }
  }, [bird.imageUrl])

  const togglePlay = async () => {
    if (!bird.audioUrl || !audioRef.current) return

    try {
      if (playing) {
        audioRef.current.pause()
        setPlaying(false)
        return
      }

      await audioRef.current.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
    }
  }

  return (
    <article className="bird-card">
      <div className="bird-media">
        <div className="bird-photo">
          {imageSrc && !imgError ? (
            <img
              src={imageSrc}
              alt={bird.nombre}
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <span className="bird-photo-fallback" aria-hidden="true">
              ♪
            </span>
          )}
        </div>

        <button
          type="button"
          className={`play-btn ${playing ? 'playing' : ''}`}
          onClick={togglePlay}
          disabled={!bird.audioUrl}
          aria-label={playing ? 'Pausar sonido' : 'Reproducir sonido'}
          title={bird.audioUrl ? 'Reproducir sonido' : 'Audio no disponible'}
        >
          {playing ? '❚❚' : '▶'}
        </button>
      </div>

      {bird.audioUrl && (
        <audio
          ref={audioRef}
          src={bird.audioUrl}
          preload="none"
          onEnded={() => setPlaying(false)}
          onPause={() => setPlaying(false)}
        />
      )}

      <div className="bird-info">
        <p>
          <span className="label">Familia:</span> {bird.familia}
        </p>
        <p>
          <span className="label">Nombre:</span> {bird.nombre}
        </p>
        <p>
          <span className="label">Ubicación:</span> {bird.ubicacion}
        </p>
        <p>
          <span className="label">Descubridor:</span> {bird.descubridor}
        </p>
      </div>
    </article>
  )
}
