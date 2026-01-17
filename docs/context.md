# 🧠 Poggy - Contexto para Continuar el Proyecto

Este documento está diseñado para que cualquier otro ingeniero o IA (como Antigravity) pueda entender el estado actual del proyecto, su arquitectura y lógica interna de forma inmediata.

## 📋 Resumen del Proyecto
**Poggy** es una Progressive Web App (PWA) de seguimiento de puntos para juegos de mesa, cartas o cualquier competencia grupal. El enfoque es **"Premium Minimalista"**, con una estética de espacio y cristal (glassmorphism).

## 🛠️ Stack Tecnológico
- **Framework**: React 19 + Vite (TypeScript).
- **Animaciones**: Framer Motion.
- **Iconos**: Lucide React.
- **PWA**: `vite-plugin-pwa`.
- **Estilos**: Vainilla CSS (ubicado en `src/index.css`).
- **Efectos**: `canvas-confetti` y Web Audio API (Sintetizador de sonido).

## 📂 Estructura de Archivos Clave
- `src/App.tsx`: Contiene **toda la lógica del negocio** y la UI. Está estructurado en:
    - Estado persistente (`localStorage`).
    - Lógica de Logros (Badges).
    - Generador de sonidos sintéticos.
    - Vistas: Start, Game, History, Share Modal y Settings Popover.
- `src/index.css`: El sistema de diseño. Contiene las variables de color, el fondo de estrellas animado y las clases de cristal.
- `docs/`:
    - `roadmap.md`: Ideas pendientes y planeadas.
    - `deploy.md`: Guía de despliegue en Vercel.
    - `walkthrough.md`: Resumen de funcionalidades actuales.

## ⚙️ Lógica de Negocio Importante

### 1. Sistema de Puntajes (Scoring)
- Los totales de los jugadores están **memoizados** (`playerTotals`) para asegurar fluidez.
- La limpieza de datos es **bidireccional**: si eliminas a un jugador, se limpian sus registros en el array de rondas (`rounds`) para mantener el historial consistente.

### 2. Logros (Achievements)
Definidos en la constante `BADGES`. Se calculan en tiempo real en la función `getPlayerBadges()`.
- **Racha**: Detecta si el jugador ganó las últimas 3 rondas.
- **Remontada**: Detecta si un jugador gana una ronda sin ser el líder general previo.

### 3. Compartir (WhatsApp)
- Utiliza `api.whatsapp.com/send` para asegurar compatibilidad de emojis.
- El modal permite separar código de país (por defecto +57) y número local.

### 4. Configuración (Settings)
- Localizado en el icono de engranaje (top-left).
- **Hard Reset**: `localStorage.clear()` + `location.reload()` para una limpieza total.

## 📝 Notas para Continuar
- **Estado**: Si añades una nueva propiedad a la interfaz `Player` o `Round`, asegúrate de actualizar el objeto de guardado y los valores por defecto en los botones de "Reset".
- **Roadmap**: La prioridad sugerida es el sistema **Multi-partida** o la **Gráfica de Progreso**. Ver `docs/roadmap.md` para detalles.

---
*Contexto generado por Antigravity v1.0*
