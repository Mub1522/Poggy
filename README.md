<p align="center">
  <img src="./public/favicon.ico" width="128" alt="Poggy Logo">
</p>

# Poggy - Professional Points Tracker

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![PWA](https://img.shields.io/badge/pwa-ready-green)
![Vite](https://img.shields.io/badge/built%20with-Vite-646CFF)

Poggy is a high-performance, Progressive Web Application (PWA) designed for real-time score tracking in competitive environments. Built with a focus on aesthetics and fluid user experience, it utilizes a sophisticated monochromatic "Space/Minimal" design system with glassmorphism effects.

## Core Features

- **Dynamic Player Management**: Individual player assignment with randomized avatars and unique thematic colors.
- **Advanced Scoring Engine**: Memoized scoring logic ensuring zero-latency updates even with extensive session data.
- **Real-Time Achievement System**: Dynamic badge allocation based on performance metrics (e.g., Win Streaks, Comebacks, Consistency).
- **Comprehensive History Analytics**: Detailed round-by-round breakdown with reward logging and tie-handling algorithms.
- **Intelligent Sharing**: Integrated WhatsApp connectivity with country-code validation and optimized message formatting.
- **Robust Persistence**: Secure local storage synchronization with fail-safe "Hard Reset" maintenance tools.

## Technical Architecture

The application is built using a modern frontend stack designed for reliability and speed:

- **Frontend Framework**: React 19 with TypeScript.
- **Build System**: Vite.
- **Animation Suite**: Framer Motion for hardware-accelerated transitions.
- **Vector Icons**: Lucide React.
- **Audio Engine**: Web Audio API for synthetic feedback generation.
- **PWA Integration**: `vite-plugin-pwa` for offline capabilities and mobile installation.

## Project Documentation

Detailed documentation is available in the `docs/` directory:

- [Context & Continuity](docs/context.md): Comprehensive technical overview for developers.
- [Deployment Guide](docs/deploy.md): Standardized procedure for Vercel deployment.
- [Feature Roadmap](docs/roadmap.md): Planned future enhancements and technical debt management.
- [Feature Walkthrough](docs/walkthrough.md): Demonstration of current system capabilities.

---
Developed as a high-fidelity utility for competitive gaming and tabletop environments.
