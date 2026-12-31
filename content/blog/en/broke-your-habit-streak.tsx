import Link from 'next/link'

import { DayRow } from '@/components/day-row'
import type { PostMeta } from '@/lib/blog'

export const meta: PostMeta = {
  slug: 'broke-your-habit-streak',
  title: 'You broke your streak: how to get a habit back',
  description:
    'One unmarked day doesn’t erase the ones before it. What to do today, what to do after weeks off and how to keep a streak from working against you.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

export default function Body() {
  return (
    <>
      <p>
        <strong>Do the shortest version of the habit today and mark it.</strong>{' '}
        Two pages, five minutes, one lap around the block. The rest can wait.
      </p>

      <h2>How much one gap weighs</h2>
      <p>
        The counter says zero and it feels like you lost everything. The sheet
        shows something else:
      </p>
      <figure>
        <DayRow missing={18} lang="en" />
        <figcaption>
          The streak is 12 days. The habit happened on 29 out of 30.
        </figcaption>
      </figure>
      <p>
        In Phillippa Lally’s study of habit formation, missing one opportunity
        didn’t materially affect the process (
        <a href="https://doi.org/10.1002/ejsp.674">Lally et al., 2010</a>). The
        days you’ve already done still count.
      </p>

      <h2>If you missed a day</h2>
      <ol>
        <li>Come back today, at the usual time, with the short version.</li>
        <li>
          Don’t try to make up for it by doing double. It’ll be harder to start
          tomorrow.
        </li>
        <li>Leave the gap on the sheet. It tells you which days are hard.</li>
      </ol>

      <h2>If it was weeks</h2>
      <p>
        Something changed: your schedule, your work, how much you want it.
        Before starting again the same way, check three things:
      </p>
      <ul>
        <li>
          <strong>The moment.</strong> If the habit depended on leaving early
          and you no longer leave early, it needs another place in your day.
        </li>
        <li>
          <strong>The size.</strong> Shrink it until you can do it on a bad day.
        </li>
        <li>
          <strong>Whether you still want it.</strong> Taking a habit off the
          list is a valid decision too.
        </li>
      </ul>

      <h2>If you always miss the same day</h2>
      <p>
        Then the goal is wrong. If you never train on Sundays, your goal is five
        or six times a week, and the streak should count the weeks you hit it. A
        planned rest day isn’t a miss.
      </p>

      <h2>How to have a streak that helps</h2>
      <p>
        Streaks encourage you while they grow and discourage you when they
        break. It helps to look at another number too: how many times you did it
        this month or this year. That one never goes back to zero.
      </p>
      <p>
        In <Link href="/en">Hoy también</Link> each habit has its own weekly
        goal, today doesn’t break the streak until it’s over, and the{' '}
        <Link href="/en/demo">year graph</Link> keeps everything you’ve done. If
        you did it yesterday and forgot to mark it, you can go back and put the
        X.
      </p>
    </>
  )
}
