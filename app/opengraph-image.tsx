import { ogImage, ogSize } from '@/lib/og'

export const size = ogSize
export const contentType = 'image/png'
export const alt = 'Hoy también, planilla para tus hábitos'

export default function Image() {
  return ogImage('Hoy también')
}
