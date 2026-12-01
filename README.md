# 🎬 Screenframe

Editor web de vídeos de pantalla: importa una grabación, colócala dentro de un marco (iPhone, navegador o portátil), elige un fondo, añade audio y exporta el resultado. Todo se procesa **en tu navegador**: no hay servidor y nada se sube a ningún sitio.

## Características

- **Marcos**: sin marco, navegador, iPhone o portátil. El vídeo se adapta al marco (rellenar recortando o ajustar con barras).
- **Fondos**: degradado (con ángulo), color sólido o imagen (con desenfoque y oscurecido). Paletas rápidas y gotero de color donde el navegador lo permita.
- **Audio**: pistas de música sobre el vídeo.
- **Recorte** del vídeo antes de exportar.
- **Composición ajustable**: relación de aspecto, resolución, márgenes, radio de las esquinas y sombra.
- **Temas** y color de acento para la interfaz.
- **Exportación** a MP4 (H.264) o WebM, y a PNG para un fotograma. El formato disponible depende de lo que soporte tu navegador.
- **Funciona en móvil** (interfaz adaptada a pantallas pequeñas).

## Uso

1. Abre `index.html` en el navegador (doble clic) o publica la carpeta con GitHub Pages.
2. Pulsa **Importar vídeo** o arrastra un archivo a la ventana.
3. Ajusta marco, fondo y audio en los paneles laterales.
4. Pulsa **Exportar** y elige dónde guardar el archivo.

No necesita instalación ni dependencias.

## Estructura

```
screenframe/
├── index.html   # estructura de la página
├── style.css    # estilos
├── app.js       # lógica: composición en canvas, audio y exportación
└── README.md
```

## Cómo funciona

El vídeo y el fondo se dibujan en un `<canvas>`; el resultado se captura con `canvas.captureStream()` y se mezcla con el audio mediante la Web Audio API (`AudioContext`). Después se graba con `MediaRecorder` y se guarda el archivo resultante.

## Compatibilidad

Funciona en navegadores modernos (Chrome, Edge, Safari, Firefox). Los formatos de exportación (MP4/WebM) y algunas funciones, como el gotero de color, dependen de cada navegador. Si el navegador no puede generar MP4, la exportación se hace en WebM.

## Publicar con GitHub Pages

*Settings → Pages → Deploy from a branch →* rama `main`, carpeta `/ (root)`.

## Licencia

MIT. Añade un archivo `LICENSE` si quieres que otras personas puedan reutilizarlo.
