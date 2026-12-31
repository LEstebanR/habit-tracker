import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ display: 'flex', background: '#dcec43' }}>
      <svg width="180" height="180" viewBox="0 0 32 32" fill="none">
        <path
          d="M8.500 9C13 13 19 19 23.500 23.500"
          stroke="#12263b"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M23 8C18 13 13 18.500 9 24"
          stroke="#12263b"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    </div>,
    size
  )
}
