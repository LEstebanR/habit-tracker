import { Chevron } from './chevron'

/** Lista desplegable: la flecha va en su propia casilla, como en la hoja. */
export function Select({
  className = '',
  ...props
}: React.ComponentProps<'select'>) {
  return (
    <span className={`select ${className}`}>
      <select className="field" {...props} />
      <span aria-hidden="true" className="select-arrow">
        <Chevron />
      </span>
    </span>
  )
}
