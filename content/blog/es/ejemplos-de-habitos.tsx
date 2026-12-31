import Link from 'next/link'

import type { PostMeta } from '@/lib/blog'

export const meta: PostMeta = {
  slug: 'ejemplos-de-habitos',
  title: '40 ejemplos de hábitos para marcar con una equis',
  description:
    'Ideas concretas de salud, mente, casa, trabajo y relaciones, con una frecuencia sugerida para cada una.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

const DAILY = 'Todos los días'

const GROUPS: [string, [string, string][]][] = [
  [
    'Cuerpo',
    [
      ['Tomar un vaso de agua al despertar', DAILY],
      ['Caminar 20 minutos', '5 por semana'],
      ['Entrenar fuerza', '3 por semana'],
      ['Estirar 5 minutos', DAILY],
      ['Comer una fruta', DAILY],
      ['Cocinar en casa', '4 por semana'],
      ['Acostarse antes de las 11', '5 por semana'],
      ['Usar protector solar', DAILY],
    ],
  ],
  [
    'Mente',
    [
      ['Leer 10 páginas', DAILY],
      ['Escribir tres líneas sobre el día', DAILY],
      ['Meditar 5 minutos', '5 por semana'],
      ['Estudiar un idioma 15 minutos', '4 por semana'],
      ['Practicar un instrumento', '3 por semana'],
      ['Dejar el celular fuera del cuarto', DAILY],
      ['Escuchar un disco completo', '1 por semana'],
      ['Dibujar algo', '2 por semana'],
    ],
  ],
  [
    'Casa y plata',
    [
      ['Tender la cama', DAILY],
      ['Dejar la cocina limpia antes de dormir', DAILY],
      ['Anotar los gastos del día', DAILY],
      ['Ordenar 10 minutos', '4 por semana'],
      ['Regar las plantas', '2 por semana'],
      ['Planear las comidas', '1 por semana'],
      ['Lavar la ropa', '1 por semana'],
      ['Revisar las cuentas', '1 por semana'],
    ],
  ],
  [
    'Trabajo y estudio',
    [
      ['Escribir la tarea más importante del día', '5 por semana'],
      ['Trabajar 50 minutos sin notificaciones', '5 por semana'],
      ['Almorzar lejos de la pantalla', '5 por semana'],
      ['Cerrar el computador a la hora fijada', '5 por semana'],
      ['Repasar los apuntes', '3 por semana'],
      ['Vaciar la bandeja de entrada', '1 por semana'],
      ['Aprender algo del oficio', '2 por semana'],
      ['Planear la semana siguiente', '1 por semana'],
    ],
  ],
  [
    'Otras personas',
    [
      ['Llamar a la familia', '1 por semana'],
      ['Escribirle a un amigo', '2 por semana'],
      ['Cenar sin celulares', '4 por semana'],
      ['Jugar con los hijos 15 minutos', DAILY],
      ['Dar las gracias por algo concreto', DAILY],
      ['Salir en pareja', '1 por semana'],
      ['Pasear al perro sin audífonos', '3 por semana'],
      ['Saludar a un vecino', '2 por semana'],
    ],
  ],
]

export default function Body() {
  return (
    <>
      <p>
        Todos están escritos para que al final del día puedas responder sí o no.
        La frecuencia es una sugerencia: cámbiala por la que de verdad puedas
        sostener. Escoge dos o tres.
      </p>

      {GROUPS.map(([name, habits]) => (
        <section key={name}>
          <h2>{name}</h2>
          <table>
            <thead className="sr-only">
              <tr>
                <th scope="col">Hábito</th>
                <th scope="col">Frecuencia</th>
              </tr>
            </thead>
            <tbody>
              {habits.map(([habit, goal]) => (
                <tr key={habit}>
                  <td>{habit}</td>
                  <td>{goal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}

      <h2>Cómo escoger</h2>
      <ul>
        <li>
          <strong>Que lo quieras tú.</strong> Los hábitos que escoge la propia
          persona tienden a ser más fuertes que los asignados (
          <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11641623/">
            Singh y otros, 2024
          </a>
          ).
        </li>
        <li>
          <strong>Que quepa en un mal día.</strong> Si solo sale cuando dormiste
          bien y no hay tráfico, achícalo.
        </li>
        <li>
          <strong>Que tenga un lugar.</strong> «Después de almorzar» funciona
          mejor que «en algún momento».
        </li>
      </ul>

      <h2>Dónde llevarlos</h2>
      <p>
        En papel, con la{' '}
        <Link href="/es/blog/plantilla-de-habitos-para-imprimir">
          plantilla de 2027 para imprimir
        </Link>
        , o en <Link href="/es">Hoy también</Link>, donde cada hábito lleva su
        propia frecuencia. Si nunca has usado uno, empieza por{' '}
        <Link href="/es/blog/que-es-un-habit-tracker">
          qué es un habit tracker
        </Link>
        .
      </p>
    </>
  )
}
