# PRD — Utility Tool

## 1. Resumen del producto

**Utility Tool** es una aplicación web local-first que agrupa las utilidades de archivos más usadas del mercado (compresión, conversión, PDF, QR y herramientas de desarrollador) en un solo producto que corre en la máquina del usuario.

**Problema:** las herramientas online imponen límites, watermarks, paywalls y obligan a subir archivos sensibles a terceros.

**Solución:** una suite local con Next.js que procesa archivos con Sharp, FFmpeg y pdf-lib, sin dependencia de servicios cloud de conversión.

## 2. Objetivos

| Objetivo | Métrica de éxito |
|----------|------------------|
| Reemplazar las utilidades online más usadas | Cubrir top tools de imagen, video, PDF y dev |
| Mantener privacidad total de archivos | Cero uploads a servidores externos |
| Ser viable de desarrollar y mantener | Stack conocido: Next.js + TypeScript + Tailwind |
| Entregar valor rápido | MVP usable con herramientas de imagen en fase 1 |

### No-objetivos (por ahora)

- App de escritorio empaquetada (Electron/Tauri)
- Descarga desde YouTube / scraping
- Upscaling con modelos ML pesados (~2GB+)
- OCR avanzado
- Multi-usuario / autenticación / SaaS

## 3. Usuarios objetivo

1. **Desarrolladores y makers** que necesitan convertir/comprimir assets a diario
2. **Usuarios de productividad** que manejan PDFs, fotos HEIC y videos para compartir
3. **Personas preocupadas por privacidad** que no quieren subir archivos a convertidores online

## 4. Propuesta de valor

- Sin límites de uso ni suscripciones
- Sin watermarks
- Archivos que no salen del equipo
- Una sola UI para decenas de tools
- Extensible por categorías

## 5. Alcance funcional

### 5.1 Tier 1 — Alto impacto

| Tool | Estado |
|------|--------|
| Video compressor | Implementado |
| Image compressor | Implementado (batch) |
| Image format converter | Implementado (batch) |
| PDF merge / split / compress | Implementado |
| Video format converter | Implementado |
| Background remover | Implementado (heurística local) |

### 5.2 Tier 2 — Muy útil

| Tool | Estado |
|------|--------|
| Image resizer | Implementado |
| Audio convert / compress | Implementado |
| QR generator | Implementado |
| Images ↔ PDF | Implementado |
| Crop & rotate | Implementado |
| EXIF remover | Implementado |
| Watermark | Implementado |

### 5.3 Tier 3 — Developer tools

JSON, Base64, color, hash, UUID, URL, password, regex, JWT, diff, lorem, markdown, SVG optimizer, CSS gradient, cron builder — **implementados** (client-side).

### 5.4 UX transversal

- Catálogo con búsqueda
- Favoritos y recientes
- Tema claro/oscuro
- Sidebar responsive
- Banner de estado de FFmpeg

## 6. Requisitos no funcionales

| Área | Requisito |
|------|-----------|
| Privacidad | Procesamiento local; sin telemetría de contenido |
| Performance | Imágenes vía Sharp en Node; media vía FFmpeg |
| Disponibilidad | App local; no depende de APIs externas de conversión |
| Compatibilidad | Windows / macOS / Linux con Node 20+ |
| Seguridad | Validación de inputs en API; temp files limpios tras procesar |
| UX | Mobile-friendly; feedback de progreso y errores claros |

## 7. Arquitectura

```
Browser (UI)
  └── Next.js App Router
        ├── Client tools (dev / algunos utils)
        └── API Routes (Node)
              ├── Sharp (imágenes)
              ├── FFmpeg (video/audio)
              └── pdf-lib / svgo / qrcode
```

- **UI:** React 19, Tailwind 4, shadcn/ui, Zustand (favoritos/recientes)
- **API:** Route Handlers en `src/app/api/**`
- **Servicios:** `src/lib/services/*`
- **Registro de tools:** `src/lib/tools.ts`

## 8. Restricciones y supuestos

1. FFmpeg debe estar instalado en el host para video/audio
2. El runtime objetivo principal es **local**, no Vercel serverless
3. Remoción de fondo usa una heurística offline (no modelo AI grande)
4. PDF → imagen depende del soporte de libvips/Sharp; hay fallback visual si no rasteriza bien
5. Archivos muy grandes están limitados por RAM/disco del equipo, no por un plan SaaS

## 9. Roadmap

### Hecho (v0.1)

- Scaffold Next.js + shadcn
- Tools de imagen, video, audio, PDF, QR y developer
- Búsqueda, favoritos, tema, batch en compress/convert

### Próximas iteraciones (opcional)

| Prioridad | Idea |
|-----------|------|
| P1 | Progreso SSE real para FFmpeg |
| P1 | Empaquetado Docker con FFmpeg incluido |
| P2 | Crop interactivo con canvas |
| P2 | Background removal con modelo local opcional (`@imgly/background-removal-node`) |
| P2 | Cola de batch con reordenamiento drag-and-drop |
| P3 | Wrapper Electron/Tauri para distribución desktop |
| P3 | Tests e2e de flujos críticos |

## 10. Criterios de aceptación (v0.1)

- [x] La app arranca con `npm run dev` en localhost
- [x] Existen tools de imagen, video, audio, PDF, QR y developer
- [x] Las tools de media informan si falta FFmpeg
- [x] No se requiere cuenta ni internet para procesar (salvo instalar deps)
- [x] `npm run build` completa sin errores
- [x] README y PRD documentan uso, alcance y limitaciones

## 11. Riesgos

| Riesgo | Mitigación |
|--------|------------|
| FFmpeg no instalado | Banner + instrucciones en UI |
| Archivos enormes saturan memoria | Procesar en disco temporal; límites prácticos del host |
| Expectativa de deploy en Vercel | Documentar que el producto es local-first |
| Calidad de background removal | Comunicar que es heurística; upgrade opcional a modelo local |

## 12. Decisiones de producto

1. **Local web app > Electron** en v0.1 para velocidad de desarrollo
2. **Next.js API routes** en lugar de FFmpeg.wasm para evitar límites de WASM y COOP/COEP
3. **No Vercel como target primario** por timeouts, body size y falta de FFmpeg nativo
4. **Una tool = una ruta** para UX clara y SEO interno del catálogo

---

**Versión del documento:** 1.0  
**Estado del producto:** v0.1 implementado  
**Owner:** NicLen17
