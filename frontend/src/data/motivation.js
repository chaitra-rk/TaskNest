// Local motivation content: original captions, kind welcome-back messages,
// and verified "Did you know?" tech facts with official source links.

export const CAPTIONS = [
  "You started for a reason. Open one task.",
  "Small lights make a whole city.",
  "Discipline is showing up on the ordinary days.",
  "One task today is better than ten tomorrow.",
  "Quiet progress still builds the skyline.",
  "Finish the next small step, not the whole semester tonight.",
];

export const KIND_MISSED_DAY_MESSAGES = [
  "Welcome back. Missing a day happens to everyone—one small task lights up the skyline again.",
  "Glad you're here tonight. Rest days are part of learning; pick one tiny task to restart.",
  "No guilt, just the next step. Open one task whenever you're ready.",
];

export const TECH_FACTS = [
  {
    fact: "Python is named after the BBC comedy series 'Monty Python's Flying Circus', which Guido van Rossum was reading while implementing the language in 1989.",
    sourceLabel: "Python FAQ",
    sourceUrl: "https://docs.python.org/3/faq/general.html#why-is-it-called-python",
  },
  {
    fact: "PostgreSQL began in 1986 as the POSTGRES project at UC Berkeley and was renamed PostgreSQL in 1996 to highlight its SQL support.",
    sourceLabel: "PostgreSQL History",
    sourceUrl: "https://www.postgresql.org/about/history/",
  },
  {
    fact: "HTTP status 200 means 'OK' (the request succeeded), while 404 means 'Not Found' (the server could not find the requested resource).",
    sourceLabel: "MDN Web Docs",
    sourceUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status",
  },
  {
    fact: "Linus Torvalds created Git in April 2005 for Linux kernel development after the free license for BitKeeper was revoked.",
    sourceLabel: "Pro Git Book",
    sourceUrl: "https://git-scm.com/book/en/v2/Getting-Started-A-Short-History-of-Git",
  },
];

/**
 * Pick one item per day based on the current date so it stays steady all day
 * and rotates automatically tomorrow.
 */
export function getDailyItem(items) {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - startOfYear) / (1000 * 60 * 60 * 24));
  return items[dayOfYear % items.length];
}
