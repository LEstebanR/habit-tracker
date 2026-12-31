import Link from 'next/link'

import type { PostMeta } from '@/lib/blog'

export const meta: PostMeta = {
  slug: 'propositos-de-ano-nuevo',
  title: 'Cómo convertir tus propósitos de 2027 en hábitos',
  description:
    'Un propósito dice qué quieres. Un hábito dice qué vas a hacer el martes. Cómo pasar de uno a otro, con ejemplos.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

const REWRITES = [
  [
    'Ponerme en forma',
    'Caminar 20 minutos después de almorzar',
    '5 por semana',
  ],
  ['Leer más', 'Leer 10 minutos en la cama', 'Todos los días'],
  ['Dejar el celular', 'Cargarlo fuera del cuarto', 'Todos los días'],
  ['Aprender inglés', 'Una lección con el primer café', '4 por semana'],
  ['Ahorrar', 'Anotar los gastos antes de cenar', 'Todos los días'],
  ['Ver más a mis amigos', 'Escribirle a alguien para vernos', '1 por semana'],
]

export default function Body() {
  return (
    <>
      <p>
        «Ponerme en forma» no se puede hacer un martes a las siete. «Caminar 20
        minutos después de almorzar» sí. Casi todo el trabajo de cumplir un
        propósito está en esa traducción, y toma unos minutos.
      </p>

      <h2>1. Escríbelo como algo que haces</h2>
      <p>
        En 2020, investigadores suecos publicaron el seguimiento de un año a los
        propósitos de 1.066 personas. Entre quienes se propusieron{' '}
        <em>hacer</em> algo, el 58,9 % se consideró exitoso. Entre quienes se
        propusieron <em>evitar</em> algo, el 47,1 % (
        <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7725288/">
          Oscarsson y otros, 2020
        </a>
        ). Son respuestas de los propios participantes, así que tómalas como
        pista y no como garantía.
      </p>
      <p>
        Si tu propósito empieza con «dejar de», busca qué vas a hacer en ese
        momento. «Dejar el celular de noche» se vuelve «cargarlo fuera del
        cuarto».
      </p>

      <h2>2. Dale un cuándo y un dónde</h2>
      <p>
        La fórmula es «cuando pase X, haré Y». Un análisis de 94 estudios
        encontró que planear así tiene un efecto entre mediano y grande sobre
        cumplir lo que uno se propone (
        <a href="https://doi.org/10.1016/S0065-2601(06)38002-1">
          Gollwitzer y Sheeran, 2006
        </a>
        ). Lo más fácil es engancharlo a algo que ya haces: servir el café,
        lavarte los dientes, cerrar el computador.
      </p>

      <h2>3. Elige cuántas veces por semana</h2>
      <p>
        No todo tiene que ser diario. Si entrenas tres veces, pon tres. Una meta
        de siete días para algo que harás tres veces te deja cuatro fallas por
        semana sin haber fallado.
      </p>

      <h2>Seis propósitos, ya traducidos</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Propósito</th>
              <th scope="col">Hábito</th>
              <th scope="col">Meta</th>
            </tr>
          </thead>
          <tbody>
            {REWRITES.map(([wish, habit, goal]) => (
              <tr key={wish}>
                <td>{wish}</td>
                <td>{habit}</td>
                <td>{goal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>4. Empieza con uno o dos</h2>
      <p>
        Enero aguanta diez propósitos y febrero no. Escoge los dos que más te
        importen y guarda el resto en una lista. Cuando los primeros ya salgan
        sin pensarlo, agrega otro. Eso puede tomar{' '}
        <Link href="/es/blog/cuantos-dias-se-tarda-en-formar-un-habito">
          bastante más de 21 días
        </Link>
        .
      </p>

      <h2>5. Decide desde ya qué harás cuando falles</h2>
      <p>
        Vas a fallar algún día, así que conviene tener la respuesta lista:
        mañana, la versión más corta posible. Lo explicamos en{' '}
        <Link href="/es/blog/que-hacer-si-rompes-una-racha">
          qué hacer si rompes la racha
        </Link>
        .
      </p>

      <h2>6. Déjalo por escrito</h2>
      <p>
        Hacer seguimiento ayuda, y ayuda más cuando queda registrado. Puedes
        usar la{' '}
        <Link href="/es/blog/plantilla-de-habitos-para-imprimir">
          plantilla de 2027 para imprimir
        </Link>{' '}
        o llevarlo en <Link href="/es">Hoy también</Link>, que cuenta las
        semanas en que cumpliste tu meta.
      </p>
    </>
  )
}
