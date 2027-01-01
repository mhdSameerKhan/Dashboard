import type { Activity, Customer, Note, Order, Task, User } from '../src/types/index.js';

// A made-up business for trying the dashboard. Every person, company and amount is invented, the
// email addresses use the reserved example.com and the phone numbers the reserved 555-01xx range.
// Dates count back from today, so the charts are always filled up to now.

export interface SampleData {
  users: User[];
  customers: Customer[];
  orders: Order[];
  notes: Note[];
  tasks: Task[];
  activity: Activity[];
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const MONTHS_OF_ORDERS = 25;

/** Random numbers that are the same every time (mulberry32), so the sample data never changes. */
function createRandom(seed: number) {
  let state = seed;
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  return {
    between: (from: number, to: number) => from + random() * (to - from),
    chance: (probability: number) => random() < probability,
    pick: <T>(list: readonly T[]) => list[Math.floor(random() * list.length)] as T,
  };
}

/** Ids have the form of MongoDB ids: one letter for the kind of record and a number. */
const makeId = (kind: 'a' | 'b' | 'c' | 'd' | 'e' | 'f', index: number) =>
  kind + (index + 1).toString(16).padStart(23, '0');

const TEAM = [
  { firstName: 'Avery', lastName: 'Collins', role: 'admin', isActive: true },
  { firstName: 'Priya', lastName: 'Nair', role: 'manager', isActive: true },
  { firstName: 'Daniel', lastName: 'Reyes', role: 'member', isActive: true },
  { firstName: 'Mia', lastName: 'Larsen', role: 'member', isActive: true },
  { firstName: 'Tomas', lastName: 'Becker', role: 'member', isActive: true },
  { firstName: 'Sofia', lastName: 'Marin', role: 'member', isActive: false },
] as const;

const FIRST_NAMES =
  'Nora Omar Elena Lucas Hana Victor Amina Jonas Leila Marco Ingrid Yusuf Clara Rohan Tessa Mateo Freya Idris Paula Kenji Zara Felix Dalia Simon Rania Oscar Lina Hugo Maya Anton'.split(
    ' '
  );
const LAST_NAMES =
  'Whitfield Haddad Costa Lindqvist Okafor Moreau Petrov Siddiqui Novak Brandt Castellan Farouk Hale Iversen Joshi Keller Lambert Mensah Nakagawa Osei Pereira Quist Romano Sandoval Thorne Ueda Vargas Weller'.split(
    ' '
  );
const COMPANIES =
  'Northlight Studio,Harbour & Pine,Bluefern Logistics,Copperline Works,Oakridge Dental,Lumen Books,Saltmarsh Foods,Juniper Interiors,Redwell Clinics,Fieldnote Press,Tidewater Supply,Quarry Lane Coffee,Brightside Nursery,Stonebridge Legal,Papertrail Design,Everglow Skincare,Larkspur Travel,Ironwood Tools,Meadowlark Farms,Silverpine Hotels,Cobalt Cycles'.split(
    ','
  );
const TAGS = ['Wholesale', 'Retail', 'Newsletter', 'Priority', 'Referral', 'Trial'];

const ITEMS = [
  { name: 'Starter plan', price: 290, weight: 7 },
  { name: 'Team plan', price: 890, weight: 6 },
  { name: 'Business plan', price: 2400, weight: 2 },
  { name: 'Onboarding session', price: 450, weight: 4 },
  { name: 'Priority support', price: 640, weight: 3 },
  { name: 'Custom report', price: 1150, weight: 2 },
];
const WEIGHTED_ITEMS = ITEMS.flatMap((item) => Array<typeof item>(item.weight).fill(item));

const NOTES = {
  call: [
    'Talked through the renewal. They want to keep the same plan for another year.',
    'Asked about moving two more people onto the account next month.',
    'Short call about the last invoice. Everything is clear now.',
  ],
  email: [
    'Sent the price list and answered the question about yearly billing.',
    'Shared the setup guide and the link to the help pages.',
    'Followed up after the trial. Waiting for an answer.',
  ],
  meeting: [
    'Walked the team through the reports page. They liked the monthly summary.',
    'Planned the setup together. The first import is next week.',
  ],
  note: [
    'Prefers email over phone.',
    'Ask about the custom report once the new quarter starts.',
    'Decisions go through the finance team, so allow a few extra days.',
  ],
} as const;

/** Title, priority, status and the day it is due, counted from today. */
const TASKS = [
  ['Send the renewal offer to Harbour & Pine', 'high', 'in_progress', -2],
  ['Check the refund for the last support order', 'medium', 'pending', -1],
  ['Call Oakridge Dental about the new plan', 'high', 'pending', 0],
  ['Prepare the monthly revenue summary', 'medium', 'in_progress', 1],
  ['Review open invoices', 'high', 'pending', 2],
  ['Update the price list', 'low', 'pending', 4],
  ['Plan the onboarding session for Lumen Books', 'medium', 'pending', 5],
  ['Write the follow-up email for trial customers', 'medium', 'pending', 7],
  ['Clean up customer tags', 'low', 'pending', 11],
  ['Collect feedback on the reports page', 'low', 'pending', 15],
  ['Set up the account for Cobalt Cycles', 'high', 'completed', -3],
  ['Answer the questions from Redwell Clinics', 'medium', 'completed', -4],
  ['Add the new team members', 'low', 'completed', -6],
  ['Publish the holiday opening hours', 'medium', 'completed', -9],
  ['Archive last year’s orders', 'low', 'completed', -14],
] as const;

export function createSampleData(now = new Date()): SampleData {
  const random = createRandom(836);
  const ago = (milliseconds: number) => new Date(now.getTime() - milliseconds).toISOString();
  // Moves a time into the working day. Nobody meets a customer at three in the morning.
  const atWork = (time: number) => {
    const date = new Date(time);
    date.setHours(9 + (date.getHours() % 8));
    if (date > now) date.setDate(date.getDate() - 1);
    return date.toISOString();
  };
  const nameOf = (person: { firstName: string; lastName: string }) =>
    `${person.firstName} ${person.lastName}`;

  const users: User[] = TEAM.map((person, index) => ({
    id: makeId('a', index),
    ...person,
    email: `${person.firstName}.${person.lastName}@example.com`.toLowerCase(),
    createdAt: ago((760 - index * 96) * DAY),
  }));

  // Newest first, and closer together towards today, because the business is growing.
  const customers: Customer[] = Array.from({ length: 84 }, (_, index) => {
    const firstName = FIRST_NAMES[index % FIRST_NAMES.length] as string;
    const lastName = LAST_NAMES[(index * 5 + Math.floor(index / 28)) % LAST_NAMES.length] as string;
    const days = 2 + 790 * (index / 84) ** 1.25 + random.between(0, 4);
    const status = (() => {
      if (days < 75) return random.chance(0.55) ? 'lead' : 'active';
      if (random.chance(0.74)) return 'active';
      return random.pick(['inactive', 'inactive', 'churned', 'lead'] as const);
    })();
    return {
      id: makeId('b', index),
      firstName,
      lastName,
      email: `${firstName}.${lastName}@example.com`.toLowerCase(),
      phone: `+1 555-01${String((index * 37) % 100).padStart(2, '0')}`,
      company: COMPANIES[(index * 4 + Math.floor(index / 21)) % COMPANIES.length] as string,
      status,
      tags: TAGS.filter(() => random.chance(0.2)).slice(0, 2),
      createdAt: ago(days * DAY),
    };
  });

  // Leads have not bought anything yet, and lost customers stopped buying some time ago.
  const buyers = customers
    .filter((customer) => customer.status !== 'lead')
    .map((customer) => ({
      customer,
      from: new Date(customer.createdAt).getTime(),
      to: now.getTime() - (customer.status === 'active' ? 0 : random.between(60, 200) * DAY),
    }));

  const orders: Order[] = [];
  const firstOrder = now.getTime() - MONTHS_OF_ORDERS * 30.5 * DAY;
  for (let time = firstOrder; time < now.getTime();) {
    const progress = (time - firstOrder) / (now.getTime() - firstOrder);
    time += (random.between(0.5, 1.5) * (30.5 * DAY)) / (11 + 21 * progress);

    const candidates = buyers.filter((buyer) => buyer.from < time && time < buyer.to);
    if (time >= now.getTime() || candidates.length === 0) continue;

    const { customer } = random.pick(candidates);
    const item = random.pick(WEIGHTED_ITEMS);
    const isRecent = now.getTime() - time < 16 * DAY;
    orders.push({
      id: makeId('c', orders.length),
      number: `ORD-${1001 + orders.length}`,
      customer: { id: customer.id, name: nameOf(customer) },
      item: item.name,
      amount: item.price,
      status:
        isRecent && random.chance(0.45) ? 'pending' : random.chance(0.04) ? 'refunded' : 'paid',
      createdAt: new Date(time).toISOString(),
    });
  }

  const team = users.filter((user) => user.isActive);
  const notes: Note[] = [];
  for (const customer of customers) {
    const age = now.getTime() - new Date(customer.createdAt).getTime();
    const count = Math.round(random.between(1, 4));
    for (let i = 0; i < count; i++) {
      const type = random.pick(['call', 'email', 'meeting', 'note'] as const);
      notes.push({
        id: makeId('d', notes.length),
        customerId: customer.id,
        type,
        text: random.pick<string>(NOTES[type]),
        author: nameOf(random.pick(team)),
        createdAt: atWork(now.getTime() - age * random.between(0.02, 0.95)),
      });
    }
  }

  // Tasks are due at the end of the day.
  const tasks: Task[] = TASKS.map(([title, priority, status, dueIn], index) => {
    const due = new Date(now.getTime() + dueIn * DAY);
    due.setHours(23, 59, 59, 0);
    const person = team[index % 3] as User;
    return {
      id: makeId('e', index),
      title,
      priority,
      status,
      dueDate: due.toISOString(),
      assignee: { id: person.id, name: nameOf(person) },
      createdAt: ago((16 + index) * DAY),
    };
  });

  const [avery, priya, daniel, mia] = team.map(nameOf) as [string, string, string, string];
  const latest = orders.slice(-3).reverse() as [Order, Order, Order];
  const newest = customers.slice(0, 2) as [Customer, Customer];
  const describe = (order: Order) => `${order.number} for ${order.customer.name}`;
  const activity: Activity[] = (
    [
      [daniel, 'added the order', describe(latest[0]), 0.6],
      [priya, 'updated the order', describe(latest[1]), 3],
      [mia, 'completed the task', 'Set up the account for Cobalt Cycles', 7],
      [priya, 'added the customer', nameOf(newest[0]), 26],
      [avery, 'updated the order', describe(latest[2]), 31],
      [daniel, 'added the customer', nameOf(newest[1]), 52],
      [avery, 'completed the task', 'Add the new team members', 75],
    ] as const
  ).map(([actor, message, target, hours], index) => ({
    id: makeId('f', index),
    actor,
    message,
    target,
    createdAt: ago(hours * HOUR),
  }));

  return { users, customers, orders, notes, tasks, activity };
}
