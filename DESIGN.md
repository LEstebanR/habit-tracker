# DESIGN.md: Hoy también

## Contexto

- **Artefacto:** aplicación personal de uso diario, en celular y escritorio.
- **Nombre:** Hoy también. «Hoy» va siempre con resaltador en la portada.
- **Acción principal:** marcar hoy.
- **Adjetivos:** sobria, directa, de papel, constante.
- **Rechaza:** tarjetas con ícono, XP, llamas, insignias y saludos.

## Dirección

Una planilla impresa que se llena a mano: hábitos en filas, días en columnas, equis de tinta. La hoja es la interfaz; no hay tablero alrededor.

**Gesto propio:** la columna de hoy pasada con resaltador. En la app, el amarillo significa «hoy» y no se usa para nada más.

## Tipografía

- **Sofia Sans Extra Condensed** 700: títulos y números de los días.
- **Atkinson Hyperlegible Next**: todo lo demás. Cifras tabulares en tablas.
- Tamaños: 12 (inicial del día) · 14 · 16 · 18 · 30 · 48 · 72/96.

## Color

Tokens OKLCH en `app/globals.css`, con modo oscuro propio según el sistema.

| Token                  | Uso                                                    |
| ---------------------- | ------------------------------------------------------ |
| `paper` / `sheet`      | fondo / hoja y campos                                  |
| `ink` / `ink-soft`     | texto, equis y acción principal / texto secundario     |
| `rule` / `rule-strong` | líneas de la hoja / inicio de semana y bordes de campo |
| `shade`                | fines de semana y hover                                |
| `highlight`            | hoy                                                    |
| `error`                | errores y eliminar                                     |
| `level-0` a `level-4`  | intensidad del gráfico anual, misma tinta              |

## Forma y espacio

- Radio de 3 px en controles y 2 px en el gráfico. La hoja no tiene radio.
- En la app, sin sombras: la estructura la dan las líneas. En la portada las hojas y el teléfono sí proyectan sombra (`page-shadow`).
- La hoja abre y cierra con una línea de 2 px. Cada lunes lleva línea fuerte.

## Disposición

- Desde 70rem: mes completo, con los doce meses como pestañas.
- Menos de 70rem: semana de lunes a domingo, de borde a borde, casillas de 48 px.
- Gráfico anual: una columna por semana. En el celular se desplaza y abre en hoy.

## Estados y movimiento

- Marcar es inmediato. Si falla el guardado, se revierte y se avisa.
- En la app, la única animación es el trazo de la equis (190 ms).
- Con `prefers-reduced-motion` todo aparece ya dibujado.
- Días futuros: casilla vacía, sin botón.
- Eliminar pide confirmación y dice cuántas marcas se pierden.

## Portada

Papel sobre una mesa de resaltador. Misma tinta, papel y amarillo que la app, pero con escala y profundidad.

1. **Inicio:** el marcador inunda la pantalla a pasadas, las hojas caen y la de este mes se llena sola. Se inclinan con el puntero y el scroll. La columna de hoy queda vacía para que la persona la marque.
2. **De un día a un año:** empieza con la lista de un día que se marca sola junto a su casilla del calendario; el scroll aleja la cámara a su mes, a los doce meses y al gráfico, donde cada día vuela a su cuadro. Un solo canvas (`zoom-story.tsx`).
3. **Frecuencia:** franja de tinta con una meta que se puede cambiar; la racha se calcula con la lógica real.
4. **Celular:** la vista semanal de verdad dentro de un marco.
5. **Lecturas:** cuatro artículos como renglones de la hoja.
6. **Cierre:** vuelve el resaltador.

Reglas: lo que se muestra es siempre el producto, no una ilustración. Los títulos grandes son de pocas palabras. Las zonas de modo fijo usan `theme-light` o `theme-ink`. Con `prefers-reduced-motion` no hay recorrido: se muestra el año ya armado.

## Blog

- Encabezado de resaltador con el título grande; el cuerpo, en papel, a 42rem y 19 px.
- Cada artículo muestra algo del producto o un dato dibujado con casillas. Sin fotos de archivo.
- Se responde en el primer párrafo. Toda cifra lleva su fuente enlazada.
- Imagen para compartir: `lib/og.tsx`.

## Accesibilidad

- Cada casilla es un botón con `aria-pressed` y su fecha completa. Las flechas mueven el foco.
- Marcado se distingue por la equis, no por color.
- El gráfico tiene resumen textual y la tabla de abajo da las cifras.
- Sin íconos sueltos: los controles llevan texto o `aria-label`.
