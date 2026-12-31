import Link from 'next/link'

import { PrintSheet } from '@/components/print-sheet'
import type { PostMeta } from '@/lib/blog'

export const meta: PostMeta = {
  slug: 'printable-habit-tracker',
  title: 'Free printable habit tracker for 2027',
  description:
    'Type your habits, pick a month and save the sheet as a PDF. The 2027 dates are already filled in and there’s no email to give.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

export default function Body() {
  return (
    <>
      <p>
        Each page is one month of 2027: days across the top with their initial,
        and room for ten habits. Type yours right here, or leave the rows blank
        and fill them in by hand.
      </p>
      <figure className="wide">
        <PrintSheet year={2027} />
      </figure>

      <h2>How to save it as a PDF</h2>
      <ol>
        <li>Pick a month, or check “Print all twelve months”.</li>
        <li>Type your habits in the first column.</li>
        <li>
          Press the button and, in the print window, choose “Save as PDF”
          instead of your printer.
        </li>
      </ol>
      <p>
        The page is landscape and fits both US Letter and A4. If the weekends
        don’t come out shaded, turn on “Background graphics” in that same
        window.
      </p>

      <h2>How to fill it in</h2>
      <p>
        An X if you did it. If you didn’t, leave the box empty. That’s enough:
        by the end of the month the gaps are easy to see.
      </p>
      <ul>
        <li>
          <strong>Start with two or three habits.</strong> There are ten rows,
          but you don’t have to use them all.
        </li>
        <li>
          <strong>Write them as a yes or no.</strong> “Read for 10 minutes”
          works better than “read more”. If you’re stuck, here are{' '}
          <Link href="/en/blog/habits-to-track">40 habits to track</Link>.
        </li>
        <li>
          <strong>Put the goal next to the name</strong> when it isn’t daily:
          “Work out, 3 a week”.
        </li>
        <li>
          <strong>Hang it where the habit happens.</strong> Exercise, by your
          running shoes. Reading, on the nightstand.
        </li>
      </ul>

      <h2>Paper or app?</h2>
      <p>
        Paper stays in sight and never sends notifications. On the other hand,
        it doesn’t count streaks and it stays home when you travel. If you’d
        rather have it on your phone, <Link href="/en">Hoy también</Link> is
        this same sheet: you mark it with your thumb, it does the counting and
        it shows you the whole year. You can{' '}
        <Link href="/en/demo">try it without an account</Link>.
      </p>
    </>
  )
}
