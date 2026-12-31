import Link from 'next/link'

import { SamplePage } from '@/components/sample'
import type { PostMeta } from '@/lib/blog'
import { demoHabits } from '@/lib/demo'

export const meta: PostMeta = {
  slug: 'que-es-un-habit-tracker',
  title: 'Qué es un habit tracker y cómo usarlo sin abandonarlo',
  description:
    'Un registro donde marcas cada día si cumpliste un hábito. Para qué sirve, qué dice la evidencia y cómo armar el tuyo.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

const DAY = '2026-12-25'
const HABITS = demoHabits(DAY, 'es').map((habit) => ({
  ...habit,
  days: habit.days.filter((day) => day !== DAY),
}))

export default function Body() {
  return (
    <>
      <p>
        Un <em>habit tracker</em>, o registro de hábitos, es una cuadrícula:
        hábitos en las filas, días en las columnas. Cada día que cumples, marcas
        la casilla. Puede ser una hoja en la nevera, un cuaderno o una
        aplicación.
      </p>
      <p>Este funciona. Marca la columna amarilla:</p>
      <figure className="wide">
        <SamplePage habits={HABITS} today={DAY} />
      </figure>

      <h2>¿Sirve de algo?</h2>
      <p>
        Sí, de forma moderada. Una revisión de 138 experimentos con casi 20.000
        personas encontró que hacer seguimiento del progreso ayuda a cumplir las
        metas, y que el efecto es mayor cuando el resultado queda registrado o
        se hace público (
        <a href="https://eprints.whiterose.ac.uk/id/eprint/87431/">
          Harkin y otros, 2016
        </a>
        ).
      </p>
      <p>
        En la práctica hace dos cosas. Te recuerda lo que decidiste cuando ya se
        te pasó el entusiasmo, y reemplaza la impresión por el dato: «casi no
        entrené este mes» a veces resultan ser once días.
      </p>

      <h2>Cómo armar el tuyo</h2>
      <ol>
        <li>
          <strong>Escoge dos o tres hábitos.</strong> Marcar quince casillas
          cada noche se vuelve otra tarea pendiente.
        </li>
        <li>
          <strong>Escríbelos para responder sí o no.</strong> «Tomar agua» se
          presta a discusión. «Tomar un vaso de agua al despertar», no.
        </li>
        <li>
          <strong>Ponle a cada uno su frecuencia.</strong> Leer puede ser
          diario; entrenar, tres o cuatro veces por semana.
        </li>
        <li>
          <strong>Marca siempre a la misma hora.</strong> Al terminar el hábito
          o antes de dormir.
        </li>
        <li>
          <strong>Mira el mes completo una vez.</strong> Si un hábito tiene más
          huecos que equis, hazlo más pequeño o quítalo.
        </li>
      </ol>

      <h2>Por qué se abandonan</h2>
      <h3>Demasiadas filas</h3>
      <p>
        El registro debería tomar menos de un minuto. Si toma más, sobran
        hábitos o sobran datos.
      </p>
      <h3>Metas diarias para cosas que no son diarias</h3>
      <p>
        Si descansar el domingo cuenta como falla, la hoja te castiga por hacer
        lo correcto. Mide esos hábitos por semana.
      </p>
      <h3>Una racha rota</h3>
      <p>
        Mucha gente deja el registro el día después de fallar. Un hueco pesa
        poco si al día siguiente vuelves:{' '}
        <Link href="/es/blog/que-hacer-si-rompes-una-racha">
          qué hacer cuando rompes la racha
        </Link>
        .
      </p>

      <h2>¿Papel, hoja de cálculo o aplicación?</h2>
      <ul>
        <li>
          <strong>Papel:</strong> siempre visible y sin distracciones. No suma
          solo. Aquí tienes una{' '}
          <Link href="/es/blog/plantilla-de-habitos-para-imprimir">
            plantilla de 2027 para imprimir
          </Link>
          .
        </li>
        <li>
          <strong>Hoja de cálculo:</strong> se adapta a todo, pero marcar desde
          el celular es incómodo.
        </li>
        <li>
          <strong>Aplicación:</strong> va contigo y lleva las cuentas. Fíjate en
          que marcar tome un toque y en que permita metas semanales.
        </li>
      </ul>
      <p>
        Nosotros hacemos <Link href="/es">Hoy también</Link>, una planilla como
        la de arriba, en español, con rachas y un gráfico del año. Hay un{' '}
        <Link href="/es/demo">demo que no pide cuenta</Link>.
      </p>
    </>
  )
}
