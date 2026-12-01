# 🐚 El Camino de Santiago Escolar (Web 3D + Mapa + Perfiles de Aula)

Aplicación web **100 % gratuita, estática y de libre acceso** para que cualquier colegio pueda llevar a cabo un reto cooperativo de movilidad activa y sostenible desde el **Kilómetro Cero (Puerta del Sol, Madrid)** hasta **Santiago de Compostela (680 km)** con **vueltas infinitas**.

## Características principales
- **Ruta fija de 680 km (Camino de Madrid → Santiago)** con 13 hitos geográficos reales y fichas educativas desbloqueables.
- **Sistema de vueltas infinitas:** al llegar a Santiago de Compostela se celebra la vuelta completada, se desbloquea la **Compostela Escolar imprimible** y el peregrino vuelve a salir desde Madrid (Vuelta 2, Vuelta 3…) conservando siempre la distancia total acumulada y el número de vueltas.
- **Escena 3D interactiva (Three.js):** peregrino estilizado con mochila, concha de vieira, sombrero y bordón que reacciona al añadir kilómetros y atraviesa 4 paisajes dinámicos (Madrid/Guadarrama, Castilla, Montes de León y Bosques Gallegos + Catedral de Santiago).
- **Mapa interactivo cinematográfico (Leaflet + CartoDB Voyager sin API key):** zoom aéreo desde toda España hasta la ubicación actual y encuadre hacia el próximo hito.
- **Perfiles de alumnos estilo ClassDojo:** avatares ilustrados, gestión por clases, selección individual o múltiple ("Toda la clase"), pasaporte individual con insignias ecológicas y enfoque 100 % cooperativo.
- **Sin servidor ni registros:** todo se guarda automáticamente en `localStorage`, con botones de **Exportar / Importar JSON** y **CSV**.

## Ejecutar en local
```bash
npm install
npm run dev
```

## Publicar gratis para todo el mundo (Web estática)
1. Genera la versión lista para producción:
   ```bash
   npm run build
   ```
2. Sube la carpeta generada `dist/` a cualquiera de estos servicios gratuitos (sin tarjeta ni backend):
   - **Netlify Drop:** arrastra la carpeta `dist/` en [app.netlify.com/drop](https://app.netlify.com/drop) y obtendrás un enlace público en 10 segundos.
   - **Vercel / Cloudflare Pages / GitHub Pages:** conecta este repositorio y usa `npm run build` con directorio de salida `dist`.
