# 🚀 Despliegue de Poggy en Vercel (PWA)

Sigue estos pasos para subir tu aplicación a Vercel y asegurarte de que funcione perfectamente como una Progressive Web App (PWA).

## 1. Preparación Local
Antes de subir el código, asegúrate de que el build local funciona correctamente:

```bash
# Instalar dependencias si no lo has hecho
npm install

# Generar el build de producción
npm run build
```

Esto generará una carpeta `dist/` con todos tus archivos optimizados.

## 2. Despliegue en Vercel

### Opción A: Vercel CLI (Más rápido)
Si tienes la CLI de Vercel instalada, solo ejecuta:
```bash
vercel --prod
```

### Opción B: Dashboard de Vercel (Recomendado)
1. Sube tu carpeta de proyecto a un repositorio de **GitHub**, **GitLab** o **Bitbucket**.
2. Ve a [vercel.com](https://vercel.com) e importa el proyecto.
3. Vercel detectará automáticamente que es un proyecto de **Vite**.
4. **Configuración importante**: Asegúrate de que los comandos sean los siguientes (suelen venir por defecto):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

## 3. Configuración PWA
Para que Poggy sea instalable desde el móvil una vez desplegada:
- El plugin `vite-plugin-pwa` ya está configurado en tu `vite.config.ts`.
- Al entrar a la URL que te dé Vercel (ej: `poggy.vercel.app`), el navegador detectará automáticamente el `manifest.json`.
- En móviles (Chrome/Safari), aparecerá la opción de **"Añadir a la pantalla de inicio"**.

## 4. Notas Adicionales
- **HTTPS**: Vercel provee HTTPS automáticamente, lo cual es obligatorio para que las PWAs funcionen.
- **Favicon**: Hemos movido el favicon a la carpeta `/public` para que Vercel lo sirva directamente en la raíz.

---
¡Listo! Una vez desplegada, podrás usar Poggy como una app nativa en tu teléfono. 📱🏆
