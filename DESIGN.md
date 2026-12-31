# DESIGN.md: Hoy también

## Contexto

- **Artefacto:** aplicación personal de uso diario, en celular y escritorio.
- **Nombre:** Hoy también; en inglés, Today too. «Hoy» y «Today» van siempre con resaltador en la portada.
- **Acción principal:** marcar hoy.
- **Adjetivos:** sobria, directa, de papel, constante.
- **Rechaza:** tarjetas con ícono, XP, llamas, insignias y saludos.
- **Textos:** primero lo que gana la persona, en una frase; el resto, solo si ayuda a decidir o a actuar. En la portada el botón dice «Empezar»; «Abrir mi planilla» es para quien ya tiene una. No se dice «gratis» en los botones: sugiere que después se cobra.

## Dirección

Una planilla impresa que se llena a mano: hábitos en filas, días en columnas, equis de tinta. La hoja es la interfaz; no hay tablero alrededor.

**Gesto propio:** la columna de hoy pasada con resaltador. En la app, el amarillo significa «hoy» y no se usa para nada más.

**Huellas de la mano:** cada una aparece por algo que hizo la persona, nunca de adorno.

- `marker`: el resaltador sobre texto tiene bordes desparejos y color parejo: una franja en medio parece un tachón.
- `stamp`: al marcar lo último del día cae un sello de tinta con el nombre y la fecha. No mueve la lista.
- `circled`: el bolígrafo encierra las rachas redondas (7, 21, 30, 66, 100, 200, 300 y 365 días).
- `WeekRow`: seis equis y la casilla de hoy vacía, solo en la página que no existe.
- Si la racha se corta, el renglón lo dice y sigue: «Hoy también cuenta».

## Tipografía

- **Sofia Sans Extra Condensed** 700: títulos y números de los días.
- **Familjen Grotesk**: todo lo demás. Su «a» redonda recuerda la letra a mano y el cero va sin raya, para que las cifras no parezcan tachadas. Cifras tabulares en tablas.
- Tamaños: 12 (inicial del día) · 14 · 16 · 18 · 30 · 48 · 72/96.

## Color

Tokens OKLCH en `app/globals.css`, con modo oscuro propio: sigue al sistema hasta que la persona elige.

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

- Radio de 3 px en controles y 2 px en el gráfico y las casillas. La hoja no tiene radio.
- En la app, sin sombras salvo en lo que flota (diálogo y lista desplegable): la estructura la dan las líneas. En la portada las hojas y el teléfono sí proyectan sombra (`page-shadow`).
- La hoja abre y cierra con una línea de 2 px. Cada lunes lleva línea fuerte.

## Disposición

- Primero, «Hoy te toca»: los hábitos del día en renglones grandes que se marcan ahí mismo. No cambian de orden al marcarlos. Si la meta de la semana ya se cumplió, el hábito queda como opcional.
- Desde 70rem: mes completo, con los doce meses como pestañas.
- Menos de 70rem: semana de lunes a domingo, de borde a borde, casillas de 48 px.
- Gráfico anual: una columna por semana. En el celular se desplaza y abre en hoy.

- **Primer día:** hábitos sugeridos que se eligen con una equis y, debajo, el formulario. Queda hasta que la persona dice «Listo».
- **En pausa:** los hábitos pausados salen de la hoja y esperan en su propia lista, con la racha guardada.
- **Cuenta** y **Privacidad:** renglones con título a la izquierda, sin tarjetas.

- **Encabezado de la planilla:** el nombre de la persona abre un menú con su cuenta, los asistentes y cerrar sesión. Es una etiqueta, no un saludo.
- **Pie:** siempre al fondo de la ventana, aunque la página sea corta.

## Controles

Son partes de la hoja, no piezas de una librería. Clases en `app/globals.css`; alto mínimo de 48 px, 44 en los enlaces.

- **`btn-primary`:** bloque de tinta con la letra de los títulos. Una por zona.
- **`btn-line` / `btn-danger`:** contorno de 2 px que se llena al pasar. **`btn-quiet` / `btn-icon`:** sin contorno.
- **`field`:** renglón de formulario impreso, con línea de tinta abajo. Etiqueta siempre visible (`field-label`).
- **`FrequencyField`:** tres opciones a la vista (a diario, días fijos, veces por semana) y, debajo, casillas con los días o el número. Nada escondido en una lista.
- **`Select`:** la flecha va en su propia casilla. La lista es una hoja con la equis en la opción elegida; donde el navegador no lo permite, se abre la del sistema.
- **`Checkbox`:** se marca con la equis.
- **`modal`:** hoja con sus dos líneas de tinta.
- **Meses:** separadores apoyados en la hoja; el actual sobresale.
- **`Chevron`:** la única flecha, del mismo trazo que las equis.

## Estados y movimiento

- Marcar es inmediato. Sin conexión la marca se queda puesta, se avisa y se envía al volver. Los demás cambios se revierten si fallan.
- En la app se animan el trazo de la equis (190 ms), la entrada del diálogo y el giro de la flecha del `select`.
- Si Google no responde, el aviso flota al pie como una hoja y se queda hasta cerrarlo o reintentar. Ningún aviso ni estado de espera mueve o ensancha el botón.
- Con `prefers-reduced-motion` todo aparece ya dibujado.
- Días futuros: casilla vacía, sin botón.
- Días que no tocan: raya corta. Se pueden marcar, pero no están pendientes.
- Eliminar pregunta si se conservan las marcas. Conservado, el hábito sale de la planilla y sigue en el gráfico, con un tachón rojo el día en que se eliminó. Se puede volver a llevar.
- Las opciones de una pregunta van en `choices`: apiladas y a todo el ancho en el celular, en fila si caben, siempre a 12 px. Ningún botón queda pegado a otro.
- Con sesión no se enlazan el blog ni el demo (`PublicLink`).
- Los seis puntos antes del nombre son para arrastrar la fila y ordenar; con el teclado, flechas arriba y abajo. Solo salen si hay más de un hábito.
- Los tres puntos junto al nombre indican que ahí se edita o se elimina.

## Portada

Papel sobre una mesa de resaltador. Misma tinta, papel y amarillo que la app, pero con escala y profundidad.

1. **Inicio:** el marcador inunda la pantalla a pasadas, las hojas caen y la de este mes se llena en orden: se escriben los hábitos, entra la tinta de izquierda a derecha y, al llegar a hoy, baja el resaltador y aparecen las rachas. Una equis tenue insinúa la primera casilla. Al completar el día, las hojas de atrás se abren. Todo se inclina con el puntero y el scroll.
2. **De un día a un año:** empieza con la lista de un día que se marca sola junto a su casilla del calendario; el scroll aleja la cámara a su mes, a los doce meses y al gráfico, donde cada día vuela a su cuadro. Un solo canvas (`zoom-story.tsx`).
3. **Frecuencia:** franja de tinta con una meta que se puede cambiar; la racha se calcula con la lógica real.
4. **Celular:** la vista semanal de verdad dentro de un marco.
5. **Lecturas:** cuatro artículos como renglones de la hoja.
6. **Cierre:** vuelve el resaltador.

Reglas: lo que se muestra es siempre el producto, no una ilustración. Los títulos grandes son de pocas palabras. Las zonas de modo fijo usan `theme-light` o `theme-ink`. Con `prefers-reduced-motion` no hay recorrido: se muestra el año ya armado.

## Idioma y tema

- El idioma es texto, sin banderas: «English», «Español». El tema es un sol o una luna trazados a pluma, con `aria-label`. Los dos muestran a qué se cambia; al pulsar, el dibujo nuevo se traza. El tema va siempre en el encabezado; el idioma, arriba en la portada y al pie en las demás.
- El inicio de la portada cambia con el tema: resaltador con tinta de día; tinta con el nombre en resaltador de noche. Así el selector tiene efecto donde se pulsa.
- El nombre se traduce: «Hoy también» en español, «Today too» en inglés.
- La semana empieza en lunes en los dos idiomas.

## Asistentes (MCP)

- `/es/conectar`, pública, con encabezado de resaltador y la dirección lista para copiar.
- `entrar` y `autorizar` hacen una sola cosa. Al dar permiso se ve quién lo pide, a dónde vuelve y qué podrá hacer.
- **Tarjeta en la conversación:** la hoja de la semana o el gráfico del año, con los mismos componentes, tipografías y modos claro y oscuro. Máximo seis hábitos y una sola salida, «Abrir mi planilla». Sin menús ni scroll vertical.
- Las respuestas de las tools hablan como la app: cortas, sin felicitar ni regañar.

## Pie

- En el celular, los enlaces y el idioma van en dos columnas; desde 80rem, en un renglón con el nombre. Debajo, tras una línea, quién la hace, sola y centrada. En la planilla, los enlaces también van centrados. Sin dibujos.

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
