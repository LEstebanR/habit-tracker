import { notFound } from 'next/navigation'

/** Para que las rutas que no existen usen el not-found de su idioma. */
export default function Rest() {
  notFound()
}
