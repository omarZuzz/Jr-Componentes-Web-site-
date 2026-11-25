# JR Componentes — assets para Claude Code

Copia `public/` y `design/` en la raíz del proyecto.

## public/assets (imágenes originales del Figma, sin recomprimir)
| Archivo | Uso | Tamaño |
|---|---|---|
| hero.jpg | Fondo del hero (el texto "Nueva Serie B-RAD X / 3 modelos" viene en la imagen) | 1920×900 |
| logo.png | Logo JR Componentes (fondo transparente) | 550×301 |
| product.png | Producto B-RAD Xtreme de las tarjetas (fondo transparente) | 460×468 |
| cardbg_dark.jpg | Textura de las tarjetas YA oscurecida (filtro del Figma: exposición −0.9, contraste −12 %) | 740×518 |
| respaldo_bg.jpg | Fondo de la sección Respaldo (túnel de mina) con el filtro del Figma ya aplicado (exposición −0.48, tinte cálido/magenta) | 1920×1072 |
| persona.png | Técnico con la llave B-RAD + tarjetas blanca/roja detrás (fondo transparente) | 1080×1230 |
| iso.png | Logo ISO 17025 (en el diseño se aclara con brightness 1.55) | 239×268 |
| ccs.png | Sello Cámara de Comercio de Santiago | 495×500 |
| aliados_bg.jpg | Fondo de la sección Aliados (planta industrial + aerogeneradores), recorte del fondo largo del Figma | 1920×1100 |
| logo_rad.png / logo_torsionx.png / logo_milwaukee.png / logo_gedore.png | Logos de marcas aliadas, recortados al contenido (fondo transparente) | ≤640 px de ancho |
| lower_bg.jpg | Fondo continuo de Potencia + Casos + Formulario + Footer (recorte del fondo largo del Figma; usar background-size: 100% auto, arriba) | 1920×2445 |
| video1_poster.jpg / video2_poster.jpg / video3_poster.jpg | Pósters del carrete de videos (centro, izquierda, derecha). FALTAN los .mp4 reales | ~305×500 |
| cardbg_original.png | La misma textura sin filtro, por si se prefiere oscurecer con CSS | 740×518 |

## design/
- `Main.dc.html`: prototipo aprobado (header + hero + "Encuentra el equipo exacto" + "Respaldo y certificación" + "Aliados" + "Potencia calibrada en acción" + "27 operaciones críticas" + formulario + footer). La sección "Soporte técnico en terreno / ¿Qué requiere tu operación?" del Figma NO está aprobada, con las rutas de imágenes ya apuntando a `/assets/...`. Es la fuente de verdad visual y de comportamiento; su sintaxis (`{{ }}`, `<sc-for>`, `<x-dc>`) es del editor y hay que traducirla.
- `referencia.png`: captura del Figma de las secciones aprobadas.
- `JR_COMPONENTES.fig`: archivo Figma completo (resto de la landing y página del cotizador, aún sin aprobar).

## Tokens
Rojo #D20F32 · rojo secundario #EE0019 · fondo #202020 · panel #353434 · amarillo #FFD230 · blanco #F5F5F5 · gris #6E6D6D · bordes #5B5B5B · WhatsApp #17D82F
Tipografías: Antonio (títulos, menú y botones), Inter (texto) y Anton (solo la cifra "+25"), desde Google Fonts.
