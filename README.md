# El Camino de Santiago Escolar

### Abrir la aplicación web publicada
**[https://jimelin03.github.io/camino-santiago-escolar/](https://jimelin03.github.io/camino-santiago-escolar/)**

Aplicación web **100 % gratuita, estática y de libre acceso** para realizar un proyecto anual cooperativo de movilidad activa y sostenible desde el **Kilómetro Cero (Puerta del Sol, Madrid)** hasta **Santiago de Compostela (680 km)** con **vueltas infinitas**.

## Características principales
- **Ruta real de 680 km (Camino de Madrid → Santiago)** con 13 hitos geográficos ilustrados, fichas educativas y vueltas infinitas.
- **Escena 3D interactiva (Three.js):** pareja de peregrinos (niño y niña) caminando a lo largo de 4 paisajes dinámicos con monumentos del Camino (Puerta del Sol Km 0, Acueducto de Segovia, molino castellano, palloza gallega y Catedral de Santiago) y selector de iluminación.
- **Mapa interactivo y Mapa de Etapas (Leaflet):** muñequito peregrino animado sobre la ruta real en España (IGN España, mapa estándar y vista satélite).
- **Privacidad y Área Docente protegida (contraseña inicial `12345`):**
  - La **Vista Alumnado** oculta datos individuales y presenta el reto matemático **«Calcula el CO₂ ahorrado»** con factor configurable (g/km).
  - El **Área Docente** incluye panel de CO₂ salvado (con soluciones paso a paso por proporcionalidad directa y factores de conversión), gestión de clases, 16 avatares peregrinos, pase de lista rápido, modo pizarra, gráfica de los últimos 14 días y opción **Empezar de cero / Nuevo curso**.
- **Diploma oficial descargable:** generación automática en PDF A4 horizontal (individual o de toda la clase en un único PDF), PNG en alta calidad e impresión directa en una sola hoja.
- **Diario del Camino y Personalizador de Peregrino:** muro y cuadrícula estilo Instagram con perfiles de alumnado gestionados exclusivamente desde el Área Docente (escritos y fotos optimizadas en IndexedDB, sellos cooperativos con tope de 1 toque por publicación) y taller creativo para que cada alumno diseñe su peregrino o suba su propio dibujo/foto.
- **Enlace y código QR «Vista Familias» (solo lectura):** comparte el avance colectivo del centro sin datos personales ni registros individuales, con cartel QR imprimible en PNG.
- **Sin servidores ni costes:** guardado automático en el navegador con copia de seguridad / restauración en JSON y exportación CSV.

## Actualización automática
Cada cambio subido a la rama `main` compila y publica automáticamente la nueva versión en **[https://jimelin03.github.io/camino-santiago-escolar/](https://jimelin03.github.io/camino-santiago-escolar/)** mediante GitHub Actions.
