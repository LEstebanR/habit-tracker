import Link from 'next/link'

import { HabitRange } from '@/components/habit-range'
import type { PostMeta } from '@/lib/blog'

export const meta: PostMeta = {
  slug: 'cuantos-dias-se-tarda-en-formar-un-habito',
  title: '¿Cuántos días se tarda en formar un hábito?',
  description:
    'Unos 66 días en el estudio más citado, con un rango de 18 a 254. De dónde salió el mito de los 21 días y qué hacer con ese dato.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

export default function Body() {
  return (
    <>
      <p>
        <strong>
          Cerca de dos meses, con mucha diferencia entre personas y hábitos.
        </strong>{' '}
        En el estudio más citado, la cifra típica fue de 66 días y el rango fue
        de 18 a 254. Los famosos 21 días no salieron de medir hábitos.
      </p>
      <figure>
        <HabitRange lang="es" />
      </figure>

      <h2>De dónde salieron los 21 días</h2>
      <p>
        De un cirujano plástico. En 1960, Maxwell Maltz escribió en{' '}
        <em>Psycho-Cybernetics</em> que sus pacientes necesitaban «un mínimo de
        unos 21 días» para acostumbrarse a su nueva cara. Hablaba de adaptarse a
        un cambio, y hablaba de un mínimo. Con los años se perdieron las dos
        aclaraciones (
        <a href="https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/">
          University College London, 2012
        </a>
        ).
      </p>

      <h2>De dónde salieron los 66</h2>
      <p>
        Phillippa Lally y su equipo pidieron a 96 voluntarios que escogieran
        algo de comer, beber o hacer cada día en el mismo contexto, por ejemplo
        después del desayuno, durante doce semanas. Cada día anotaban si lo
        habían hecho y qué tan automático se sentía (
        <a href="https://doi.org/10.1002/ejsp.674">Lally y otros, 2010</a>).
      </p>
      <p>Tres detalles que suelen quedar por fuera:</p>
      <ul>
        <li>
          El modelo solo se ajustó bien a 39 de los participantes. No es una ley
          universal.
        </li>
        <li>
          El estudio duró 84 días. Los valores más altos, como 254, son
          proyecciones.
        </li>
        <li>
          <strong>
            Fallar un día no afectó el proceso de forma importante.
          </strong>
        </li>
      </ul>

      <h2>Qué dicen los estudios más recientes</h2>
      <p>
        Una revisión de 2024 sobre hábitos de salud encontró medianas de 59 a 66
        días y promedios de 106 a 154, con casos desde 4 hasta 335 días. También
        vio hábitos más fuertes cuando se practican en la mañana y cuando los
        escoge la propia persona (
        <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11641623/">
          Singh y otros, 2024
        </a>
        ).
      </p>

      <h2>Qué hacer con este dato</h2>
      <ul>
        <li>
          <strong>No pongas fecha de graduación.</strong> Si el día 21 todavía
          te cuesta, vas a tiempo.
        </li>
        <li>
          <strong>Repite en el mismo contexto.</strong> Después del café, al
          llegar a casa, antes de la ducha.
        </li>
        <li>
          <strong>Hazlo fácil.</strong> Un vaso de agua se vuelve automático
          antes que una hora de gimnasio.
        </li>
        <li>
          <strong>Lleva la cuenta por meses.</strong> Con un{' '}
          <Link href="/es/blog/que-es-un-habit-tracker">
            registro de hábitos
          </Link>{' '}
          ves si las equis se van juntando, que dice más que el número del día.
        </li>
      </ul>
      <p>
        Puedes llevar la cuenta en <Link href="/es">Hoy también</Link> o en una{' '}
        <Link href="/es/blog/plantilla-de-habitos-para-imprimir">
          hoja impresa
        </Link>
        .
      </p>
    </>
  )
}
