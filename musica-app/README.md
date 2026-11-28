# Sonora Music

App de música para el celular (PWA), **sin anuncios**. Se instala desde el navegador y funciona como una app nativa.

## Funciones
- **Inicio** con selecciones rápidas, "Volver a escuchar", tus playlists y estantes por género (carga instantánea desde caché).
- **Explorar**: búsqueda con resultados de tu biblioteca y del catálogo, búsquedas recientes y géneros.
- **Descargados**: botón ⬇ en cada tema, álbum o playlist, con progreso en vivo, cola de descargas y opción de cancelar. Todo queda guardado en el celular y suena **sin internet**. Desde el menú ⋮ podés exportar el archivo al almacenamiento del celular.
- **Biblioteca**: playlists propias, Me gusta, historial y **importación de playlists** de Spotify (CSV de Exportify), YouTube Music (CSV de Google Takeout) o una lista pegada de temas con el formato `Artista - Tema`.
- Reproductor: aleatorio, repetir (todo o un tema), cola editable, temporizador de apagado, controles en la pantalla de bloqueo y retoma donde lo dejaste.
- Gestos: deslizá el mini reproductor hacia arriba para abrirlo o hacia los costados para cambiar de tema, y deslizá hacia abajo para cerrar. El botón "atrás" de Android funciona bien.
- Pensada para gama media: sin frameworks (~40 KB), imágenes diferidas, fondo difuminado liviano y portadas en caché.

## Música
El catálogo es de Internet Archive y tiene música con licencia libre (Creative Commons o dominio público), que se puede escuchar y descargar legalmente.
Cuando importás una playlist, cada tema se busca en tus descargas y en ese catálogo. Los temas de sellos comerciales normalmente no están.
También podés agregar a **Descargados** archivos de audio que ya tengas en el celular.

## Probarla / instalarla
```
python3 -m http.server 8000
```
Para instalarla en el celular hace falta HTTPS: activá **GitHub Pages** en el repositorio (Settings → Pages → rama principal).
Después abrí el link en Chrome y tocá **Menú → Instalar app** o **Agregar a la pantalla principal**.
