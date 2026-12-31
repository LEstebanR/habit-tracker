import Link from 'next/link'

import { HabitRange } from '@/components/habit-range'
import type { PostMeta } from '@/lib/blog'

export const meta: PostMeta = {
  slug: 'how-long-does-it-take-to-form-a-habit',
  title: 'How long does it take to form a habit?',
  description:
    'About 66 days in the most cited study, with a range of 18 to 254. Where the 21-day myth came from and what to do with the number.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

export default function Body() {
  return (
    <>
      <p>
        <strong>
          Around two months, with big differences between people and habits.
        </strong>{' '}
        In the most cited study the typical figure was 66 days and the range ran
        from 18 to 254. The famous 21 days didn’t come from measuring habits.
      </p>
      <figure>
        <HabitRange lang="en" />
      </figure>

      <h2>Where the 21 days came from</h2>
      <p>
        A plastic surgeon. In 1960 Maxwell Maltz wrote in{' '}
        <em>Psycho-Cybernetics</em> that his patients needed “a minimum of about
        21 days” to get used to their new face. He was talking about adjusting
        to a change, and he was talking about a minimum. Both details got lost
        along the way (
        <a href="https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/">
          University College London, 2012
        </a>
        ).
      </p>

      <h2>Where the 66 came from</h2>
      <p>
        Phillippa Lally and her team asked 96 volunteers to choose something to
        eat, drink or do every day in the same context, such as after breakfast,
        for twelve weeks. Each day they noted whether they had done it and how
        automatic it felt (
        <a href="https://doi.org/10.1002/ejsp.674">Lally et al., 2010</a>).
      </p>
      <p>Three details that usually get left out:</p>
      <ul>
        <li>
          The model was a good fit for only 39 of the participants. It isn’t a
          universal law.
        </li>
        <li>
          The study lasted 84 days. The highest values, like 254, are
          projections.
        </li>
        <li>
          <strong>Missing one day didn’t materially affect the process.</strong>
        </li>
      </ul>

      <h2>What newer studies say</h2>
      <p>
        A 2024 review of health habits found medians of 59 to 66 days and means
        of 106 to 154, with cases from 4 to 335 days. It also found stronger
        habits when they were done in the morning and when people chose them for
        themselves (
        <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11641623/">
          Singh et al., 2024
        </a>
        ).
      </p>

      <h2>What to do with this</h2>
      <ul>
        <li>
          <strong>Don’t set a graduation date.</strong> If it still takes effort
          on day 21, you’re on schedule.
        </li>
        <li>
          <strong>Repeat it in the same context.</strong> After coffee, when you
          get home, before your shower.
        </li>
        <li>
          <strong>Make it easy.</strong> A glass of water becomes automatic long
          before an hour at the gym does.
        </li>
        <li>
          <strong>Count in months.</strong> A{' '}
          <Link href="/en/blog/what-is-a-habit-tracker">habit tracker</Link>{' '}
          shows whether the X’s are getting closer together, which tells you
          more than the day number.
        </li>
      </ul>
      <p>
        You can keep count in <Link href="/en">Hoy también</Link> or on a{' '}
        <Link href="/en/blog/printable-habit-tracker">printed sheet</Link>.
      </p>
    </>
  )
}
