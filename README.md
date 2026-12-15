# Pokémon Champions App

Centro de estrategia local para Pokémon Champions: Team Builder, calculadora de daño, cálculos guardados, tabla de velocidades, analizador de combates y registros de Showdown.

## Arranque

Ejecuta `Iniciar_Pokemon_Champions.bat` (necesita Python). Abre `http://127.0.0.1:8798/inicio.html`.

## Estructura

| Ruta | Contenido |
|---|---|
| `inicio.html` … `velocidades.html` | Las 7 pantallas de la aplicación |
| `css/cx-theme.css` | Tema visual común (fuentes incrustadas) |
| `js/cx-shell.js` | Menú lateral, iconos y emblema comunes |
| `js/app-i18n.js` | Traducción español / inglés |
| `js/metavgc-md-teams.js` | Catálogo de equipos M-D |
| `calc/` | Motor de cálculo y datos de Champions |
| `data/` | Opciones de habilidades y archivos de equipos |
| `img/` | Icono de la app y recursos |
| `server.py` | Servidor local e importador |
| `manifest.json`, `tracker.js`, `bridge.js`, `popup.*` | Extensión Showdown Tracker |

Los registros de combate que genera `server.py` en `data/` no se suben a GitHub (ver `.gitignore`).
