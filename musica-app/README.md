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

## Instalarla en el celular
1. **Publicarla (una sola vez):** en GitHub, entrá al repositorio → **Settings → Pages**. En **Source** elegí *Deploy from a branch*, elegí la rama donde está la app, carpeta `/ (root)`, y tocá **Save**. Después de 1 o 2 minutos queda en `https://<usuario>.github.io/<repositorio>/musica-app/`.
2. **Instalar:** abrí ese link en el celular.
   - **Android (Chrome):** tocá **Instalar** (arriba a la derecha o en la tarjeta de Inicio). También podés usar ⋮ → *Instalar app*.
   - **iPhone (Safari):** Compartir → *Agregar a inicio*. La app te muestra los pasos si tocás **Instalar**.

## Actualizarla
- **Para el que la usa:** no hay que hacer nada. Cuando hay una versión nueva, aparece arriba *"Hay una versión nueva de Sonora" → **Actualizar***. También podés buscarla en ⚙️ → *Buscar actualizaciones*. Tus descargas, playlists y Me gusta se mantienen.
- **Para publicar una versión nueva:** cambiá el código, aumentá `VERSION` en `sw.js` (por ejemplo, `1.3.0` → `1.3.1`) y subilo a la misma rama. GitHub Pages la publica sola y los celulares ven el aviso la próxima vez que abren la app.

## Probarla en la PC
```
python3 -m http.server 8000
```
Y abrí `http://localhost:8000`.
