import Link from 'next/link'

import { PrintSheet } from '@/components/print-sheet'
import type { PostMeta } from '@/lib/blog'

export const meta: PostMeta = {
  slug: 'plantilla-de-habitos-para-imprimir',
  title: 'Plantilla de hábitos 2027 para imprimir gratis',
  description:
    'Escribe tus hábitos, elige el mes y descarga la planilla en PDF. Trae los días de 2027 ya puestos y no pide correo.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

export default function Body() {
  return (
    <>
      <p>
        Cada hoja tiene un mes de 2027: los días en columnas, con su inicial, y
        espacio para diez hábitos. Escribe los tuyos aquí mismo o deja los
        renglones en blanco y llénalos a mano.
      </p>
      <figure className="wide">
        <PrintSheet year={2027} />
      </figure>

      <h2>Cómo descargarla en PDF</h2>
      <ol>
        <li>Elige el mes, o marca «Imprimir los doce meses».</li>
        <li>Escribe tus hábitos en la primera columna.</li>
        <li>
          Toca el botón y, en la ventana de impresión, escoge «Guardar como PDF»
          en lugar de tu impresora.
        </li>
      </ol>
      <p>
        La hoja sale horizontal y sirve en carta y en A4. Si los fines de semana
        no aparecen sombreados, activa «Gráficos de fondo» en esa misma ventana.
      </p>

      <h2>Cómo llenarla</h2>
      <p>
        Una equis si lo hiciste. Si no, la casilla queda vacía. Con eso basta: a
        fin de mes los huecos se ven solos.
      </p>
      <ul>
        <li>
          <strong>Empieza con dos o tres hábitos.</strong> Hay diez renglones,
          pero no hay que usarlos todos.
        </li>
        <li>
          <strong>
            Escríbelos de forma que se puedan responder con sí o no.
          </strong>{' '}
          «Leer 10 minutos» funciona mejor que «leer más». Si no se te ocurren,
          aquí hay{' '}
          <Link href="/es/blog/ejemplos-de-habitos">
            40 ejemplos de hábitos
          </Link>
          .
        </li>
        <li>
          <strong>Anota la meta junto al nombre</strong> cuando no sea diaria:
          «Entrenar, 3 por semana».
        </li>
        <li>
          <strong>Pégala donde pase el hábito.</strong> La del ejercicio, junto
          a los tenis. La de la lectura, en la mesa de noche.
        </li>
      </ul>

      <h2>¿Papel o aplicación?</h2>
      <p>
        El papel está a la vista y no tiene notificaciones. A cambio, no cuenta
        rachas y se queda en casa cuando viajas. Si prefieres llevarlo en el
        celular, <Link href="/es">Hoy también</Link> es esta misma planilla:
        marcas desde el celular, lleva la cuenta y te muestra el año completo.
        Puedes <Link href="/es/demo">probarla sin cuenta</Link>.
      </p>
    </>
  )
}
