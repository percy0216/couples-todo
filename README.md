# Nuestra Lista 💕

Una lista de cosas para hacer en pareja. Cada actividad se completa en tres pasos:

1. Una persona la marca como hecha.
2. La otra persona también la confirma.
3. Suben una foto del recuerdo 📷

Se puede instalar en el celular como app (PWA).

## Tecnologías

- React + TypeScript + Vite
- Tailwind CSS
- Firebase (inicio de sesión y base de datos Firestore)
- Cloudinary (fotos)
- Zustand (estado)

## Cómo correrla en local

1. Instala las dependencias:
   ```
   npm install
   ```
2. Copia `.env.example` como `.env` y rellena los datos de Firebase.
3. Inicia el servidor de desarrollo:
   ```
   npm run dev
   ```

## Scripts

| Comando                  | Qué hace                                             |
| ------------------------ | ---------------------------------------------------- |
| `npm run dev`            | Servidor de desarrollo                               |
| `npm run build`          | Compila la app para producción (carpeta `dist/`)     |
| `npm run preview`        | Sirve la versión compilada                           |
| `npm run lint`           | Revisa el código con ESLint                          |
| `npm run generate-icons` | Regenera los íconos de la app desde `public/icon.svg` |

## Personalizar

- **Quiénes usan la lista:** `src/config/people.ts` (correo → nombre).
- **Estilo de cada persona** (lacre o girasoles) y **fecha de inicio:** también en `src/config/people.ts`.
- **Actividades iniciales:** `src/data/activities.ts` (solo se cargan si la base de datos está vacía).
- **Ícono de la app:** edita `public/icon.svg` y corre `npm run generate-icons`.

## Firestore

La app usa tres colecciones: `activities`, `months` (cartas) y `coupons` (vales). Las tres deben estar permitidas en las reglas de Firestore.

## Vistas previas

- `?celebrar`: el sobre del cumplemes.
- `?girasoles`: el tema de girasoles desde cualquier cuenta.
