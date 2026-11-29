# AppBird

Aplicación web móvil (React + Vite) que consume el servicio REST de [xeno-canto](https://xeno-canto.org) para mostrar grabaciones de aves de Guatemala.

**Alumno:** Otto Rafael Hernandez Mendia  
**Carnet:** 08001620  
**Actividad:** Unidad 5 — AppBird

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior (recomendado LTS)
- npm (incluido con Node.js)
- Conexión a Internet (opcional si se usa el respaldo local)

## Cómo compilar y ejecutar

### 1. Entrar a la carpeta del proyecto

```bash
cd appbird
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Ejecutar en modo desarrollo

```bash
npm run dev
```

Vite mostrará una URL local, por ejemplo:

```
http://localhost:5173/
```

Abre esa dirección en el navegador.

### 4. Vista móvil

1. Abre las herramientas de desarrollador (`F12` o `Cmd+Option+I` en Mac).
2. Activa el modo dispositivo / responsive.
3. Elige un teléfono (p. ej. iPhone 12 / Pixel 5).

### 5. Uso de la app

1. En **Inicio** verás el nombre y carnet del alumno.
2. Pulsa **Cargar** para ir a **Aves de Guatemala**.
3. La lista muestra Familia, Nombre, Ubicación y Descubridor.
4. El botón ▶ reproduce el audio de la grabación (cuando esté disponible).

## Compilar para producción

```bash
npm run build
```

Los archivos estáticos quedan en `dist/`. Para previsualizar el build:

```bash
npm run preview
```

## API utilizada

URL del enunciado:

```
GET https://xeno-canto.org/api/2/recordings?query=cnt:guatemala
```

**Nota importante:** xeno-canto descontinuó la API v2. La API v3 requiere una key gratuita.

1. Crea una cuenta en https://xeno-canto.org/account
2. Copia tu API key
3. Crea un archivo `.env` en `appbird/` (puedes partir de `.env.example`):

```bash
VITE_XENO_CANTO_KEY=tu_clave_aqui
```

4. Reinicia `npm run dev`

Si la API remota no responde, la app usa automáticamente el respaldo local en `public/data/guatemala.json` (mismo formato de respuesta) para que la interfaz siga funcionando.

En desarrollo, las peticiones pasan por el proxy de Vite (`/api/...`) definido en `vite.config.js` para evitar problemas de CORS.

## Estructura principal

```
src/
├── pages/Inicio.jsx      # Pantalla de inicio
├── pages/Aves.jsx        # Lista de aves
├── components/BirdCard.jsx
├── services/api.js       # Consumo REST + respaldo local
└── styles/app.css
public/data/guatemala.json
```

## Mapeo de campos

| Pantalla     | Campo API                          |
|--------------|------------------------------------|
| Familia      | `fam` o, si no existe, `gen`       |
| Nombre       | `en` (fallback: `gen` + `sp`)      |
| Ubicación    | `loc`                              |
| Descubridor  | `rec`                              |
| Audio        | `file`                             |
