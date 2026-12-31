import type { ComponentType } from 'react'

import * as dias from '@/content/blog/cuantos-dias-se-tarda-en-formar-un-habito'
import * as ejemplos from '@/content/blog/ejemplos-de-habitos'
import * as plantilla from '@/content/blog/plantilla-de-habitos-para-imprimir'
import * as propositos from '@/content/blog/propositos-de-ano-nuevo'
import * as racha from '@/content/blog/que-hacer-si-rompes-una-racha'
import * as tracker from '@/content/blog/que-es-un-habit-tracker'

import { MONTHS, parts, type Day } from './dates'

export type PostMeta = {
  slug: string
  title: string
  /** Lo que se lee en Google y en la lista del blog. */
  description: string
  published: Day
  updated: Day
}

type Post = { meta: PostMeta; Body: ComponentType }

// El orden es el de la lista del blog.
export const POSTS: Post[] = [
  plantilla,
  propositos,
  tracker,
  dias,
  racha,
  ejemplos,
].map(({ meta, default: Body }) => ({ meta, Body }))

export const findPost = (slug: string) =>
  POSTS.find((post) => post.meta.slug === slug)

export const postDate = (day: Day) => {
  const { year, month, date } = parts(day)
  return `${date} de ${MONTHS[month]} de ${year}`
}
