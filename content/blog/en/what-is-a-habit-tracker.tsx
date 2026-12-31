import Link from 'next/link'

import { SamplePage } from '@/components/sample'
import type { PostMeta } from '@/lib/blog'
import { demoHabits } from '@/lib/demo'

export const meta: PostMeta = {
  slug: 'what-is-a-habit-tracker',
  title: 'What is a habit tracker, and how to keep using one',
  description:
    'A grid where you mark each day you kept a habit. What it’s good for, what the evidence says and how to set up your own.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

const DAY = '2026-12-25'
const HABITS = demoHabits(DAY, 'en').map((habit) => ({
  ...habit,
  days: habit.days.filter((day) => day !== DAY),
}))

export default function Body() {
  return (
    <>
      <p>
        A habit tracker is a grid: habits in rows, days in columns. Each day you
        keep one, you mark the box. It can be a sheet on the fridge, a notebook
        or an app.
      </p>
      <p>This one works. Mark the yellow column:</p>
      <figure className="wide">
        <SamplePage habits={HABITS} today={DAY} />
      </figure>

      <h2>Does it help?</h2>
      <p>
        Yes, moderately. A review of 138 experiments with almost 20,000 people
        found that monitoring progress helps people reach their goals, and that
        the effect is larger when the result is recorded or made public (
        <a href="https://eprints.whiterose.ac.uk/id/eprint/87431/">
          Harkin et al., 2016
        </a>
        ).
      </p>
      <p>
        In practice it does two things. It reminds you what you decided once the
        excitement is gone, and it replaces the impression with the number: “I
        barely worked out this month” sometimes turns out to be eleven days.
      </p>

      <h2>How to set up yours</h2>
      <ol>
        <li>
          <strong>Pick two or three habits.</strong> Marking fifteen boxes every
          night turns into one more chore.
        </li>
        <li>
          <strong>Write them as a yes or no.</strong> “Drink water” is open to
          debate. “Drink a glass of water on waking” isn’t.
        </li>
        <li>
          <strong>Give each one its own frequency.</strong> Reading can be
          daily; working out, three or four times a week.
        </li>
        <li>
          <strong>Always mark at the same time.</strong> Right after the habit,
          or before bed.
        </li>
        <li>
          <strong>Look at the whole month once.</strong> If a habit has more
          gaps than X’s, make it smaller or drop it.
        </li>
      </ol>

      <h2>Why people give up on them</h2>
      <h3>Too many rows</h3>
      <p>
        Tracking should take less than a minute. If it takes longer, you have
        too many habits or too much data.
      </p>
      <h3>Daily goals for things that aren’t daily</h3>
      <p>
        If resting on Sunday counts as a miss, the sheet punishes you for doing
        the right thing. Measure those habits by the week.
      </p>
      <h3>A broken streak</h3>
      <p>
        Many people drop the tracker the day after they miss. One gap weighs
        very little if you’re back the next day:{' '}
        <Link href="/en/blog/broke-your-habit-streak">
          what to do when you break a streak
        </Link>
        .
      </p>

      <h2>Paper, spreadsheet or app?</h2>
      <ul>
        <li>
          <strong>Paper:</strong> always in sight, no distractions. It doesn’t
          add things up. Here’s a{' '}
          <Link href="/en/blog/printable-habit-tracker">
            printable tracker for 2027
          </Link>
          .
        </li>
        <li>
          <strong>Spreadsheet:</strong> fits anything, but marking it on a phone
          is awkward.
        </li>
        <li>
          <strong>App:</strong> goes with you and keeps count. Check that
          marking takes one tap and that it allows weekly goals.
        </li>
      </ul>
      <p>
        We make <Link href="/en">Hoy también</Link>, a sheet like the one above,
        with streaks and a graph of your year. There’s a{' '}
        <Link href="/en/demo">demo that doesn’t ask for an account</Link>.
      </p>
    </>
  )
}
