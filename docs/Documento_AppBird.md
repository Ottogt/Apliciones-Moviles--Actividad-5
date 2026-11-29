# Documento de entrega — AppBird

**Curso:** Aplicaciones Móviles  
**Unidad:** 5  
**Actividad:** AppBird  
**Modalidad:** Individual  

**Alumno:** Otto Rafael Hernandez Mendia  
**Carnet:** 08001620  

**Repositorio (código fuente):**  
https://github.com/Ottogt/Apliciones-Moviles--Actividad-5  

**Acceso:** repositorio público en GitHub. Clonar con:

```bash
git clone https://github.com/Ottogt/Apliciones-Moviles--Actividad-5.git
cd Apliciones-Moviles--Actividad-5/appbird
npm install
npm run dev
```

---

## 1. Introducción

AppBird es una aplicación web orientada a dispositivos móviles desarrollada con **React** y **Vite**. Consume el servicio REST de xeno-canto y muestra grabaciones de aves de Guatemala, con imagen, datos y reproducción de audio.

Endpoint del enunciado:

```
https://xeno-canto.org/api/2/recordings?query=cnt:guatemala
```

---

## 2. Comprensión del tema de la semana

La Unidad 5 se centra en aplicaciones web móviles que consumen APIs REST. En AppBird se aplica:

- Separación de pantallas (Inicio y Aves de Guatemala).
- Consumo asíncrono con `fetch`.
- Mapeo de JSON a componentes React.
- Diseño responsive tipo móvil.
- Estados de carga, error y éxito.
- Imagen por especie y audio opcional.

---

## 3. Fundamentos y ejemplo aplicado

### 3.1 Tecnología

| Elemento | Elección |
|----------|----------|
| Framework | React |
| Bundler | Vite |
| Enrutamiento | React Router |
| Estilos | CSS propio |

### 3.2 Pantallas

1. **Inicio:** nombre, carnet y botón **Cargar**.
2. **Aves de Guatemala:** imagen del ave, Familia (`gen`), Nombre (`en`), Ubicación (`loc`), Descubridor (`rec`) y botón de audio (`file`).

### 3.3 Proxy

Vite reenvía `/api` hacia `https://xeno-canto.org` para evitar CORS. Si la API remota no responde (v2 descontinuada / v3 con key), se usa el JSON local `public/data/guatemala.json`.

---

## 4. Pantallas de la aplicación

### Pantalla 1 — Inicio

![Captura Inicio](capturas/inicio.png)

### Pantalla 2 — Aves de Guatemala

![Captura Lista](capturas/aves.png)

---

## 5. Código fuente principal

### 5.1 Servicio API (`src/services/api.js`)

```javascript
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
    imageUrl: item.img || null,
  }
}

export async function fetchGuatemalaBirds() {
  try {
    return await fetchLiveApi()
  } catch (liveError) {
    const local = await fetchLocalFallback()
    local.apiWarning = liveError.message
    return local
  }
}
```

### 5.2 Pantalla Inicio (`src/pages/Inicio.jsx`)

```javascript
import { useNavigate } from 'react-router-dom'

export default function Inicio() {
  const navigate = useNavigate()

  return (
    <div className="phone-frame inicio-screen">
      <header className="screen-header">
        <h1>Inicio</h1>
      </header>
      <main className="inicio-content">
        <div className="student-box">
          <p className="student-name">Otto Rafael Hernandez Mendia</p>
          <p className="student-id">Carnet: 08001620</p>
          <p className="app-tag">AppBird — Unidad 5</p>
        </div>
        <button
          type="button"
          className="btn-cargar"
          onClick={() => navigate('/aves')}
        >
          Cargar
        </button>
      </main>
    </div>
  )
}
```

### 5.3 Pantalla Aves (`src/pages/Aves.jsx`)

```javascript
useEffect(() => {
  async function load() {
    setLoading(true)
    try {
      const data = await fetchGuatemalaBirds()
      setRecordings(data.recordings)
      setMeta({
        numRecordings: data.numRecordings,
        numSpecies: data.numSpecies,
        source: data.source,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  load()
}, [])
```

### 5.4 Tarjeta con imagen y audio (`src/components/BirdCard.jsx`)

```javascript
<article className="bird-card">
  <div className="bird-media">
    <div className="bird-photo">
      <img src={imageSrc} alt={bird.nombre} />
    </div>
    <button type="button" className="play-btn" onClick={togglePlay}>
      {playing ? '❚❚' : '▶'}
    </button>
  </div>
  <div className="bird-info">
    <p><span className="label">Familia:</span> {bird.familia}</p>
    <p><span className="label">Nombre:</span> {bird.nombre}</p>
    <p><span className="label">Ubicación:</span> {bird.ubicacion}</p>
    <p><span className="label">Descubridor:</span> {bird.descubridor}</p>
  </div>
</article>
```

### 5.5 Enrutamiento (`src/App.jsx`)

```javascript
<BrowserRouter>
  <div className="app-shell">
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/aves" element={<Aves />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </div>
</BrowserRouter>
```

### 5.6 Proxy Vite (`vite.config.js`)

```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://xeno-canto.org',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
```

El código completo está en la carpeta `appbird/` de la entrega.

---

## 6. Opinión y reflexión personal

Consumir una API REST desde una aplicación web móvil permite construir prototipos funcionales con poco overhead: no hace falta publicar en tiendas ni mantener backends propios si el servicio ya existe. En comparación con una app nativa, React + Vite acelera la entrega académica y facilita demostrar peticiones HTTP, JSON, componentes y navegación.

Una diferencia frente a páginas solo estáticas es que el contenido depende de un tercero: tiempos de respuesta, disponibilidad y cambios de versión de la API. En AppBird eso se mitiga con estados de carga/error, proxy local, imágenes por especie y un respaldo JSON. Como reflexión crítica, una metodología sólida no se limita al `fetch`: define qué campos mostrar, degrada con elegancia (audio e imagen opcionales) y documenta cómo ejecutar el proyecto.

---

## 7. Guía breve de ejecución

**Desde el repositorio:**

```bash
git clone https://github.com/Ottogt/Apliciones-Moviles--Actividad-5.git
cd Apliciones-Moviles--Actividad-5/appbird
npm install
npm run dev
```

**Acceso al código:** https://github.com/Ottogt/Apliciones-Moviles--Actividad-5  

Abrir la URL de Vite (por ejemplo `http://localhost:5173/`) y activar el modo dispositivo en DevTools. Detalle completo en `appbird/README.md`.
