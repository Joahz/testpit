// Data model and helpers, shared by every screen.
// The saved JSON matches the web tracker (gift-tracker/index.html), so data can move between them.

export const STORAGE_KEY = 'xmas-gift-tracker-v1';
export const HIDE_KEY = 'gift-tracker-hide-prices';

export const SEED = ['Mom', 'Dad', 'Nicole', 'Sabrina', 'Rachel', 'Chase', 'Hannah', "Rachel's Mom", "Rachel's Dad"];
export const STATUSES = ['idea', 'bought', 'wrapped'];
export const STATUS_LABEL = { idea: 'Idea', bought: 'Bought', wrapped: 'Wrapped' };
export const SIZES = [
  ['shirt', 'Shirt / top'], ['pants', 'Pants'], ['dress', 'Dress'], ['jacket', 'Jacket'],
  ['shoes', 'Shoes'], ['ring', 'Ring'], ['hat', 'Hat'], ['other', 'Other'],
];
export const FIELDS = [
  ['rel', 'Relationship', "e.g. Sister, Rachel's dad"],
  ['likes', 'Likes & interests', 'Hobbies, teams, shows, books…', true],
  ['colors', 'Favorite colors', ''],
  ['brands', 'Favorite stores & brands', ''],
  ['avoid', 'Dislikes, allergies & avoid', 'Things not to buy', true],
  ['has', 'Already has', "So you don't double up", true],
  ['hints', "Hints they've dropped", '"I\'ve been wanting…"', true],
  ['notes', 'Other notes', '', true],
];

export const uid = () => Math.random().toString(36).slice(2, 10);

export const person = (id, name, extra) => ({
  id, name, rel: '', birthday: '', sizes: {}, likes: '', colors: '', brands: '', avoid: '', has: '',
  hints: '', notes: '', budgets: {}, ...(extra || {}),
});

export function migrate(s) {
  if (!s || typeof s !== 'object') return null;
  if (s.v === 2 && Array.isArray(s.people)) {
    if (!Array.isArray(s.received)) s.received = [];
    if (!Array.isArray(s.gifts)) s.gifts = [];
    if (!Array.isArray(s.occasions) || !s.occasions.length) return null;
    return s;
  }
  if (Array.isArray(s.people)) {
    const oid = uid();
    const gifts = [];
    const people = s.people.map((p) => {
      (p.gifts || []).forEach((g) => gifts.push({ ...g, pid: p.id, oid }));
      return person(p.id, p.name, { budgets: p.budget ? { [oid]: +p.budget } : {} });
    });
    return {
      v: 2, cur: oid,
      occasions: [{ id: oid, name: 'Christmas 2026', date: '2026-12-25', pids: people.map((p) => p.id) }],
      people, gifts, received: [],
    };
  }
  return null;
}

export const fresh = () => migrate({ people: SEED.map((n) => ({ id: uid(), name: n, budget: 0, gifts: [] })) });

// ---- lookups
export const occ = (s) => s.occasions.find((o) => o.id === s.cur) || s.occasions[0];
export const pp = (s, id) => s.people.find((p) => p.id === id);
export const giftsOf = (s, pid, oid) => s.gifts.filter((g) => g.pid === pid && g.oid === oid);
export const laterOf = (s, pid) => s.gifts.filter((g) => g.pid === pid && !g.oid);
export const isStuff = (g) => g.kind === 'stuffer';
export const stockOn = (o) => (typeof o.stockings === 'boolean' ? o.stockings : /christmas|xmas/i.test(o.name || ''));

export function pStat(s, p, oid) {
  const gs = giftsOf(s, p.id, oid);
  const main = gs.filter((g) => !isStuff(g));
  const stuff = gs.filter(isStuff);
  const sp = gs.filter((g) => g.status !== 'idea').reduce((a, g) => a + (+g.price || 0), 0);
  const planned = gs.reduce((a, g) => a + (+g.price || 0), 0);
  return { gs, main, stuff, sp, planned, done: main.length > 0 && main.every((g) => g.status !== 'idea') };
}

export function totals(s) {
  const o = occ(s);
  let spent = 0, budget = 0, n = 0, wr = 0, ready = 0;
  const ps = o.pids.map((id) => pp(s, id)).filter(Boolean);
  for (const p of ps) {
    const st = pStat(s, p, o.id);
    spent += st.sp; budget += +(p.budgets[o.id] || 0); n += st.gs.length;
    wr += st.gs.filter((g) => g.status === 'wrapped').length;
    if (st.done) ready++;
  }
  const rec = s.received.filter((r) => r.oid === o.id);
  return { spent, budget, n, wr, ready, people: ps.length, rec: rec.length, thanked: rec.filter((r) => r.thanked).length };
}

// ---- money and dates
export const money = (n, hide) =>
  hide ? '$•••' : '$' + (Math.round((+n || 0) * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: (+n % 1) ? 2 : 0, maximumFractionDigits: 2 });

export function ymd(str) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(str || '');
  return m ? [+m[1], +m[2] - 1, +m[3]] : null;
}
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
export const daysTo = (d) => Math.round((d - today()) / 864e5);
export function nextBday(str) {
  const p = ymd(str); if (!p) return null;
  const t = today();
  let d = new Date(t.getFullYear(), p[1], p[2]);
  if (d < t) d = new Date(t.getFullYear() + 1, p[1], p[2]);
  return { d, days: daysTo(d), turns: p[0] > 1900 ? d.getFullYear() - p[0] : null };
}
export const fmtDay = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
export const when = (n) => (n === 0 ? 'Today!' : n === 1 ? 'Tomorrow' : `In ${n} days`);

export function countdown(s) {
  const o = occ(s);
  const parts = [];
  const od = ymd(o.date);
  if (od) { const n = daysTo(new Date(...od)); parts.push(n > 0 ? `${n} day${n === 1 ? '' : 's'} to go` : n === 0 ? "It's today!" : 'This day has passed'); }
  const bd = s.people.map((p) => ({ p, b: nextBday(p.birthday) })).filter((x) => x.b && x.b.days <= 60).sort((a, b) => a.b.days - b.b.days)[0];
  if (bd) parts.push(`${bd.p.name}'s birthday ${bd.b.days === 0 ? 'is today' : bd.b.days === 1 ? 'is tomorrow' : 'is in ' + bd.b.days + ' days'}`);
  return parts.join(' · ');
}

// ---- shopping
export function storeOf(g) {
  const w = (g.where || '').trim(); if (!w) return '';
  if (/^https?:\/\//i.test(w)) { const m = /^https?:\/\/(?:www\.)?([^/?#]+)/i.exec(w); if (m) return m[1]; }
  return w;
}
export const isLink = (w) => /^https:\/\//i.test(w || '');
export function shopGroups(s) {
  const o = occ(s);
  const groups = new Map();
  for (const g of s.gifts) {
    if (g.oid !== o.id || g.status === 'wrapped' || !pp(s, g.pid) || !o.pids.includes(g.pid)) continue;
    const st = storeOf(g); const k = st.toLowerCase();
    if (!groups.has(k)) groups.set(k, { name: st, items: [] });
    groups.get(k).items.push(g);
  }
  const left = (x) => x.items.filter((g) => g.status === 'idea').length;
  return [...groups.values()].sort((a, b) => (!a.name) - (!b.name) || left(b) - left(a) || a.name.localeCompare(b.name));
}
export function shopText(s, hide) {
  const o = occ(s);
  return `Shopping list: ${o.name}` + shopGroups(s).map((x) => {
    const left = x.items.filter((g) => g.status === 'idea'); if (!left.length) return '';
    return `\n\n${x.name || 'No store picked yet'}\n` + left.map((g) => `- ${g.name} (${isStuff(g) ? 'stocking stuffer ' : ''}for ${pp(s, g.pid).name})${g.price ? ' ' + money(g.price, hide) : ''}${g.notes ? ' - ' + g.notes : ''}`).join('\n');
  }).join('');
}

export const matchPerson = (s, name) => s.people.find((p) => p.name.trim().toLowerCase() === name.trim().toLowerCase());
export const fromName = (s, r) => { const p = r.pid && pp(s, r.pid); return p ? p.name : r.from || 'Someone'; };
export const bdOcc = (s, p, b) => s.occasions.find((o) => o.bdFor === p.id && o.date === iso(b.d));
