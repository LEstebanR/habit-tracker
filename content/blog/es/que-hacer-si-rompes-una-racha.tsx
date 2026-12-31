import Link from 'next/link'

import { DayRow } from '@/components/day-row'
import type { PostMeta } from '@/lib/blog'

export const meta: PostMeta = {
  slug: 'que-hacer-si-rompes-una-racha',
  title: 'Rompiste la racha: cómo retomar un hábito',
  description:
    'Un día sin marcar no borra los anteriores. Qué hacer hoy, qué hacer si fueron semanas y cómo evitar que una racha juegue en tu contra.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

export default function Body() {
  return (
    <>
      <p>
        <strong>Haz hoy la versión más corta del hábito y márcala.</strong> Dos
        páginas, cinco minutos, una vuelta a la manzana. Lo demás se puede
        resolver después.
      </p>

      <h2>Cuánto pesa un hueco</h2>
      <p>
        El contador dice cero y parece que se perdió todo. La hoja muestra otra
        cosa:
      </p>
      <figure>
        <DayRow missing={18} lang="es" />
        <figcaption>
          La racha es de 12 días. El hábito se hizo 29 de 30.
        </figcaption>
      </figure>
      <p>
        En el estudio de Phillippa Lally sobre formación de hábitos, saltarse
        una oportunidad no afectó el proceso de forma importante (
        <a href="https://doi.org/10.1002/ejsp.674">Lally y otros, 2010</a>). Los
        días que ya hiciste siguen contando.
      </p>

      <h2>Si fallaste un día</h2>
      <ol>
        <li>Vuelve hoy, a la hora de siempre, con la versión corta.</li>
        <li>
          No intentes compensar haciendo el doble. Mañana te va a costar más
          empezar.
        </li>
        <li>
          Deja el hueco en la hoja. Sirve para saber qué días son difíciles.
        </li>
      </ol>

      <h2>Si fueron semanas</h2>
      <p>
        Algo cambió: el horario, el trabajo, las ganas. Antes de volver a
        empezar igual, revisa tres cosas:
      </p>
      <ul>
        <li>
          <strong>El momento.</strong> Si el hábito dependía de salir temprano y
          ya no sales temprano, necesita otro lugar en el día.
        </li>
        <li>
          <strong>El tamaño.</strong> Redúcelo hasta que puedas hacerlo en un
          mal día.
        </li>
        <li>
          <strong>Si todavía lo quieres.</strong> Quitar un hábito de la lista
          también es una decisión válida.
        </li>
      </ul>

      <h2>Si fallas siempre el mismo día</h2>
      <p>
        Entonces la meta está mal puesta. Si los domingos nunca entrenas, tu
        meta es de cinco o seis veces por semana, y la racha debería contar
        semanas cumplidas. Un descanso planeado no es una falla.
      </p>

      <h2>Cómo tener una racha que ayude</h2>
      <p>
        Las rachas animan mientras crecen y desaniman cuando se rompen. Ayuda
        mirar también otro número: cuántas veces lo hiciste este mes o este año.
        Ese no vuelve a cero.
      </p>
      <p>
        En <Link href="/es">Hoy también</Link> cada hábito tiene su propia meta
        semanal, el día en curso no rompe la racha hasta que termina y el{' '}
        <Link href="/es/demo">gráfico del año</Link> guarda todo lo que hiciste.
        Si ayer lo hiciste y olvidaste marcarlo, puedes volver y poner la equis.
      </p>
    </>
  )
}
