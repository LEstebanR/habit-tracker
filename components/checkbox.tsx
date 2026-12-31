import { Mark } from './mark'

/** Casilla que se marca con la misma equis de la planilla. */
export function Checkbox({
  children,
  ...props
}: React.ComponentProps<'input'>) {
  return (
    <label className="group flex min-h-12 cursor-pointer items-center gap-3">
      <span className="relative grid size-7 shrink-0">
        <input type="checkbox" className="checkbox peer" {...props} />
        <span className="pointer-events-none absolute inset-0 grid scale-75 place-items-center opacity-0 transition duration-150 ease-(--ease-pen) peer-checked:scale-100 peer-checked:opacity-100">
          <Mark day="2027-01-02" className="size-5" />
        </span>
      </span>
      {children}
    </label>
  )
}
