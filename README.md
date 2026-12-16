# Pikatom

Pikatom es un centro de estrategia local para Pokémon Champions: Team Builder, calculadora de daño, cálculos guardados, tabla de velocidades, analizador de combates y registros de Showdown.

## Arranque

Ejecuta `Iniciar_Pikatom.bat` (necesita Python). Abre `http://127.0.0.1:8798/inicio.html`.

## Estructura

| Ruta | Contenido |
|---|---|
| `inicio.html` … `velocidades.html` | Las 7 pantallas de la aplicación |
| `css/cx-theme.css` | Tema visual común (fuentes incrustadas) |
| `js/cx-shell.js` | Menú lateral, iconos y emblema comunes |
| `js/app-i18n.js` | Traducción español / inglés |
| `js/cx-fx.js` | Transiciones con rayos entre secciones |
| `js/pikatom-voice.js`, `js/pikatom-lexicon.js` | Dictado por voz y nombres en español |
| `js/speed-dex.js` | Rueda Pokédex y duelo de velocidad por voz |
| `js/calc-voice.js` | Calculadora por voz |
| `js/metavgc-md-teams.js` | Catálogo de equipos M-D |
| `calc/` | Motor de cálculo y datos de Champions |
| `data/` | Opciones de habilidades y archivos de equipos |
| `img/` | Icono de la app y recursos |
| `server.py` | Servidor local e importador |
| `manifest.json`, `tracker.js`, `bridge.js`, `popup.*` | Extensión Showdown Tracker |

Los registros de combate que genera `server.py` en `data/` no se suben a GitHub (ver `.gitignore`).

## Dictado por voz

El micrófono de Velocidades y Calculadora usa el reconocimiento de voz del navegador (Chrome o Edge, con conexión a internet). La primera vez el navegador pedirá permiso para usar el micrófono. Si no está disponible, puedes escribir la misma frase en la caja de texto.

- Velocidades: «Garchomp VS Rillaboom», «Dragapult con pañuelo VS Regieleki», «Kingambit VS Incineroar espacio raro».
- Calculadora: «Garchomp usa Terremoto contra Rillaboom», «Kingambit más uno usa Golpe Bajo contra Sneasler al 60 por ciento con reflejo».
