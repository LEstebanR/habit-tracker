import type { ComponentType } from 'react'

import * as streak from '@/content/blog/en/broke-your-habit-streak'
import * as ideas from '@/content/blog/en/habits-to-track'
import * as howLong from '@/content/blog/en/how-long-does-it-take-to-form-a-habit'
import * as printable from '@/content/blog/en/printable-habit-tracker'
import * as resolutions from '@/content/blog/en/turn-new-years-resolutions-into-habits'
import * as whatIs from '@/content/blog/en/what-is-a-habit-tracker'
import * as dias from '@/content/blog/es/cuantos-dias-se-tarda-en-formar-un-habito'
import * as ejemplos from '@/content/blog/es/ejemplos-de-habitos'
import * as plantilla from '@/content/blog/es/plantilla-de-habitos-para-imprimir'
import * as propositos from '@/content/blog/es/propositos-de-ano-nuevo'
import * as racha from '@/content/blog/es/que-hacer-si-rompes-una-racha'
import * as tracker from '@/content/blog/es/que-es-un-habit-tracker'

import type { Day } from './dates'
import type { Lang } from './i18n'

export type PostMeta = {
  /** Debe estar en PATHS (lib/i18n.ts), junto a su versión en el otro idioma. */
  slug: string
  title: string
  /** Lo que se lee en Google y en la lista del blog. */
  description: string
  published: Day
  updated: Day
}

type Post = { meta: PostMeta; Body: ComponentType }

const posts = (list: { meta: PostMeta; default: ComponentType }[]): Post[] =>
  list.map(({ meta, default: Body }) => ({ meta, Body }))

// El orden es el de la lista del blog.
export const POSTS: Record<Lang, Post[]> = {
  es: posts([plantilla, propositos, tracker, dias, racha, ejemplos]),
  en: posts([printable, resolutions, whatIs, howLong, streak, ideas]),
}

export const findPost = (slug: string, lang: Lang) =>
  POSTS[lang].find((post) => post.meta.slug === slug)
