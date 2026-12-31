import Link from 'next/link'

import type { PostMeta } from '@/lib/blog'

export const meta: PostMeta = {
  slug: 'turn-new-years-resolutions-into-habits',
  title: 'How to turn your 2027 resolutions into habits',
  description:
    'A New Year’s resolution says what you want. A habit says what you’ll do on Tuesday. How to get from one to the other, with examples.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

const REWRITES = [
  ['Get in shape', 'Walk for 20 minutes after lunch', '5 a week'],
  ['Read more', 'Read for 10 minutes in bed', 'Every day'],
  ['Less phone', 'Charge it outside the bedroom', 'Every day'],
  ['Learn Spanish', 'One lesson with the first coffee', '4 a week'],
  ['Save money', 'Write down spending before dinner', 'Every day'],
  ['See friends more', 'Text someone to make a plan', '1 a week'],
]

export default function Body() {
  return (
    <>
      <p>
        You can’t “get in shape” on a Tuesday at seven. You can “walk for 20
        minutes after lunch”. Most of the work of keeping a resolution is in
        that translation, and it takes a few minutes.
      </p>

      <h2>1. Write it as something you do</h2>
      <p>
        In 2020, Swedish researchers published a one-year follow-up of 1,066
        people’s resolutions. Among those who set out to <em>do</em> something,
        58.9% considered themselves successful. Among those who set out to{' '}
        <em>avoid</em> something, 47.1% did (
        <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7725288/">
          Oscarsson et al., 2020
        </a>
        ). These are the participants’ own answers, so take them as a hint and
        not a guarantee.
      </p>
      <p>
        If your resolution starts with “stop”, look for what you’ll do at that
        moment instead. “Stop using my phone at night” becomes “charge it
        outside the bedroom”.
      </p>

      <h2>2. Give it a when and a where</h2>
      <p>
        The formula is “when X happens, I’ll do Y”. An analysis of 94 studies
        found that planning this way has a medium-to-large effect on reaching
        goals (
        <a href="https://doi.org/10.1016/S0065-2601(06)38002-1">
          Gollwitzer and Sheeran, 2006
        </a>
        ). The easiest way is to hook it onto something you already do: pouring
        coffee, brushing your teeth, closing the laptop.
      </p>

      <h2>3. Choose how many times a week</h2>
      <p>
        Not everything has to be daily. If you train three times, write three. A
        seven-day goal for something you’ll do three times gives you four misses
        a week without having missed anything.
      </p>

      <h2>Six resolutions, already translated</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Resolution</th>
              <th scope="col">Habit</th>
              <th scope="col">Goal</th>
            </tr>
          </thead>
          <tbody>
            {REWRITES.map(([wish, habit, goal]) => (
              <tr key={wish}>
                <td>{wish}</td>
                <td>{habit}</td>
                <td>{goal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>4. Start with one or two</h2>
      <p>
        January can hold ten resolutions; February can’t. Pick the two that
        matter most and keep the rest on a list. Once the first ones happen
        without thinking, add another. That can take{' '}
        <Link href="/en/blog/how-long-does-it-take-to-form-a-habit">
          quite a bit longer than 21 days
        </Link>
        .
      </p>

      <h2>5. Decide now what you’ll do when you miss</h2>
      <p>
        You’ll miss a day at some point, so have the answer ready: tomorrow, the
        shortest version possible. More on that in{' '}
        <Link href="/en/blog/broke-your-habit-streak">
          what to do when you break a streak
        </Link>
        .
      </p>

      <h2>6. Put it in writing</h2>
      <p>
        Tracking helps, and it helps more when it’s recorded. Use the{' '}
        <Link href="/en/blog/printable-habit-tracker">
          printable 2027 habit tracker
        </Link>{' '}
        or keep it in <Link href="/en">Hoy también</Link>, which counts the
        weeks you hit your goal.
      </p>
    </>
  )
}
