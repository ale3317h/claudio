# Sonora Music

App de música para el celular (PWA): se instala desde el navegador y funciona como una app.

- **Inicio / Explorar / Biblioteca** con barra inferior, mini reproductor y reproductor a pantalla completa.
- Catálogo de **música libre** (Creative Commons y dominio público) de Internet Archive: buscar, escuchar y **descargar** legalmente.
- Descargas guardadas en el celular para escuchar **sin conexión**, y opción de exportarlas como MP3.
- **Agregar tus propios archivos** de audio desde el celular.
- Me gusta, historial, cola, aleatorio, repetir y controles en la pantalla de bloqueo.

## Probarla
```
cd musica-app
python3 -m http.server 8000
```
Abrí `http://<IP-de-tu-PC>:8000` en el celular (misma red Wi-Fi).
Para instalarla como app hace falta HTTPS: subí la carpeta a GitHub Pages, Netlify o Vercel (gratis),
abrila en Chrome y elegí **Menú → Agregar a la pantalla principal**.
