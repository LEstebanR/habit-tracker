# DESIGN.md: Hoy también

## Contexto

- **Artefacto:** aplicación personal de uso diario, en celular y escritorio.
- **Nombre:** Hoy también. «Hoy» va siempre con resaltador en la portada.
- **Acción principal:** marcar hoy.
- **Portada:** la hoja real, con la columna de hoy vacía para que la persona la marque.
- **Adjetivos:** sobria, directa, de papel, constante.
- **Rechaza:** tarjetas con ícono, XP, llamas, insignias y saludos.

## Dirección

Una planilla impresa que se llena a mano: hábitos en filas, días en columnas, equis de tinta. La hoja es la interfaz; no hay tablero alrededor.

**Gesto propio:** la columna de hoy pasada con resaltador. El amarillo significa «hoy» y no se usa para nada más, salvo el nombre en la portada y el ícono.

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
- Sin sombras. La estructura la dan las líneas.
- La hoja abre y cierra con una línea de 2 px. Cada lunes lleva línea fuerte.

## Disposición

- Desde 70rem: mes completo, con los doce meses como pestañas.
- Menos de 70rem: semana de lunes a domingo, de borde a borde, casillas de 48 px.
- Gráfico anual: una columna por semana. En el celular se desplaza y abre en hoy.

## Estados y movimiento

- Marcar es inmediato. Si falla el guardado, se revierte y se avisa.
- En la app, la única animación es el trazo de la equis (190 ms).
- En la portada todo movimiento es escribir sobre papel, una sola vez: el resaltador pasa sobre «Hoy», la hoja se llena día por día, el año se entinta semana por semana y se subraya cada semana cumplida. Nada flota, rebota ni se repite.
- Con `prefers-reduced-motion` todo aparece ya dibujado.
- Días futuros: casilla vacía, sin botón.
- Eliminar pide confirmación y dice cuántas marcas se pierden.

## Accesibilidad

- Cada casilla es un botón con `aria-pressed` y su fecha completa. Las flechas mueven el foco.
- Marcado se distingue por la equis, no por color.
- El gráfico tiene resumen textual y la tabla de abajo da las cifras.
- Sin íconos sueltos: los controles llevan texto o `aria-label`.
