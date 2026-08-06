# Utility Tool

Suite local-first de utilidades para imágenes, video, audio, PDFs, códigos QR y herramientas de desarrollador.

Procesa archivos **en tu máquina** con Next.js + Sharp + FFmpeg. Sin subidas a la nube, sin límites diarios y sin suscripciones.

## Por qué existe

Las herramientas online más usadas (compresores, convertidores, PDF tools) suelen imponer:

- Límites de tamaño o de usos diarios
- Suscripciones para funciones básicas
- Subida de archivos a servidores de terceros

Utility Tool reemplaza ese flujo con una app que corrés en local (`localhost`) y mantiene tus archivos privados.

## Stack

| Capa | Tecnología |
|------|------------|
| Framework | Next.js 16 (App Router) |
| Lenguaje | TypeScript (strict) |
| UI | Tailwind CSS 4 + shadcn/ui |
| Imágenes | Sharp |
| Video / Audio | FFmpeg (`fluent-ffmpeg`) |
| PDF | pdf-lib |
| QR / SVG | qrcode, svgo |

## Requisitos

- Node.js 20+
- [FFmpeg](https://ffmpeg.org/) en el PATH (solo para video y audio)

```bash
# Windows (Chocolatey)
choco install ffmpeg

# macOS
brew install ffmpeg

# Verificar
ffmpeg -version
```

## Instalación y uso

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

```bash
# Producción local
npm run build
npm start
```

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servidor de producción |
| `npm run lint` | ESLint |

## Herramientas incluidas

### Imagen
- Compresor (modo batch)
- Convertidor de formato (JPG, PNG, WebP, AVIF, TIFF, GIF, BMP)
- Redimensionador con presets de redes sociales
- Recorte y rotación
- Marca de agua
- Remoción de fondo (heurística local)
- Removedor de EXIF / metadata
- Imágenes → PDF

### Video y audio
- Compresor y convertidor de video (MP4, WebM, MOV, AVI, MKV)
- Compresor y convertidor de audio (MP3, WAV, FLAC, OGG, AAC, M4A)
- Detección de FFmpeg con guía de instalación

### PDF
- Unir, dividir y comprimir
- PDF → imágenes
- Imágenes → PDF

### QR
- Texto, URL, WiFi y vCard (PNG / SVG)

### Developer
- JSON formatter, Base64, color picker, hash, UUID, URL encoder
- Password generator, regex tester, JWT decoder, diff checker
- Lorem ipsum, Markdown preview, SVG optimizer
- CSS gradient generator, cron builder

## UX

- Sidebar por categorías
- Búsqueda de herramientas (`Ctrl+K` / `Cmd+K`)
- Favoritos y recientes (localStorage)
- Tema claro / oscuro
- Layout responsive

## Privacidad

- El procesamiento pesado corre en API routes locales de Node.js
- No hay backend remoto ni telemetría de archivos
- Favoritos y recientes solo viven en el navegador

## Despliegue

Esta app está pensada para **uso local**.

En Vercel pueden funcionar las herramientas livianas (dev tools, QR, imágenes pequeñas), pero:

- Video/audio requieren FFmpeg del sistema
- Hay límites de tamaño de request y de timeout
- Los archivos dejarían de ser 100% locales

Para acceso remoto con las mismas capacidades, usá un VPS o Docker con FFmpeg instalado.

## Documentación

- [PRD.md](./PRD.md) — Product Requirements Document

## Licencia

Uso personal / proyecto privado. Ajustá la licencia según tus necesidades.
