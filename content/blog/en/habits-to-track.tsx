import Link from 'next/link'

import type { PostMeta } from '@/lib/blog'

export const meta: PostMeta = {
  slug: 'habits-to-track',
  title: '40 habits to track, and how often to do each one',
  description:
    'Specific ideas for body, mind, home, work and people, each with a suggested frequency you can change.',
  published: '2026-12-31',
  updated: '2026-12-31',
}

const DAILY = 'Every day'

const GROUPS: [string, [string, string][]][] = [
  [
    'Body',
    [
      ['Drink a glass of water on waking', DAILY],
      ['Walk for 20 minutes', '5 a week'],
      ['Strength training', '3 a week'],
      ['Stretch for 5 minutes', DAILY],
      ['Eat a piece of fruit', DAILY],
      ['Cook at home', '4 a week'],
      ['In bed by 11', '5 a week'],
      ['Wear sunscreen', DAILY],
    ],
  ],
  [
    'Mind',
    [
      ['Read 10 pages', DAILY],
      ['Write three lines about the day', DAILY],
      ['Meditate for 5 minutes', '5 a week'],
      ['Study a language for 15 minutes', '4 a week'],
      ['Practice an instrument', '3 a week'],
      ['Leave the phone outside the bedroom', DAILY],
      ['Listen to a whole album', '1 a week'],
      ['Draw something', '2 a week'],
    ],
  ],
  [
    'Home and money',
    [
      ['Make the bed', DAILY],
      ['Clean kitchen before bed', DAILY],
      ['Write down the day’s spending', DAILY],
      ['Tidy up for 10 minutes', '4 a week'],
      ['Water the plants', '2 a week'],
      ['Plan meals', '1 a week'],
      ['Do the laundry', '1 a week'],
      ['Check your accounts', '1 a week'],
    ],
  ],
  [
    'Work and study',
    [
      ['Write down today’s one important task', '5 a week'],
      ['50 minutes with notifications off', '5 a week'],
      ['Lunch away from the screen', '5 a week'],
      ['Laptop closed on time', '5 a week'],
      ['Review your notes', '3 a week'],
      ['Empty the inbox', '1 a week'],
      ['Learn something about your craft', '2 a week'],
      ['Plan next week', '1 a week'],
    ],
  ],
  [
    'Other people',
    [
      ['Call family', '1 a week'],
      ['Text a friend', '2 a week'],
      ['Dinner without phones', '4 a week'],
      ['Play with the kids for 15 minutes', DAILY],
      ['Say thanks for something specific', DAILY],
      ['Go out with your partner', '1 a week'],
      ['Walk the dog without headphones', '3 a week'],
      ['Say hi to a neighbor', '2 a week'],
    ],
  ],
]

export default function Body() {
  return (
    <>
      <p>
        Each one is written so that at the end of the day you can answer yes or
        no. The frequency is a suggestion: change it to what you can actually
        keep up. Pick two or three.
      </p>

      {GROUPS.map(([name, habits]) => (
        <section key={name}>
          <h2>{name}</h2>
          <table>
            <thead className="sr-only">
              <tr>
                <th scope="col">Habit</th>
                <th scope="col">Frequency</th>
              </tr>
            </thead>
            <tbody>
              {habits.map(([habit, goal]) => (
                <tr key={habit}>
                  <td>{habit}</td>
                  <td>{goal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}

      <h2>How to choose</h2>
      <ul>
        <li>
          <strong>You want it.</strong> Habits people choose for themselves tend
          to be stronger than assigned ones (
          <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11641623/">
            Singh et al., 2024
          </a>
          ).
        </li>
        <li>
          <strong>It fits in a bad day.</strong> If it only happens when you
          slept well and there’s no traffic, make it smaller.
        </li>
        <li>
          <strong>It has a place.</strong> “After lunch” works better than “at
          some point”.
        </li>
      </ul>

      <h2>Where to track them</h2>
      <p>
        On paper, with the{' '}
        <Link href="/en/blog/printable-habit-tracker">
          printable 2027 habit tracker
        </Link>
        , or in <Link href="/en">Hoy también</Link>, where each habit has its
        own frequency. If you’ve never used one, start with{' '}
        <Link href="/en/blog/what-is-a-habit-tracker">
          what a habit tracker is
        </Link>
        .
      </p>
    </>
  )
}
