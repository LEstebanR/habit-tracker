import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'

import { tr, type Lang } from './i18n'
import { siteName } from './site'

export const ogSize = { width: 1200, height: 630 }

/** Imagen para compartir: resaltador, tinta y una fila de equis. */
export async function ogImage(title: string, lang: Lang) {
  const font = await readFile(
    join(process.cwd(), 'assets/SofiaSansExtraCondensed-Bold.ttf')
  )
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: '56px 64px',
        background: '#e8f53c',
        color: '#12263b',
        fontFamily: 'Sofia',
      }}
    >
      <div
        style={{
          display: 'flex',
          fontSize: title.length > 20 ? 136 : 270,
          lineHeight: 0.92,
          letterSpacing: '-0.01em',
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 56,
        }}
      >
        <div style={{ display: 'flex' }}>
          {title === siteName(lang)
            ? tr(lang)(
                'Una equis por cada día que cumples',
                'One X for every day you do it'
              )
            : siteName(lang)}
        </div>
        <div style={{ display: 'flex', background: '#fdfdfd' }}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                width: 72,
                height: 72,
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #9fb0bf',
              }}
            >
              {i < 6 && (
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 5.500C9 9 15 15.500 19.500 19"
                    stroke="#12263b"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M19 4.500C14.500 9.500 9 15 5 20"
                    stroke="#12263b"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [{ name: 'Sofia', data: font, weight: 700, style: 'normal' }],
    }
  )
}
