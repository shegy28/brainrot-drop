// World Best: the highest score anyone has ever reached, shared through a small Supabase table.
// The publishable key is meant to be public; row level security on the table only allows reading and adding scores.
const WorldBest = {
  url: 'https://lhgkuruohijkqhjrfqwz.supabase.co',
  key: 'sb_publishable_5aP7gSTHCtOr1s6L9NxOYg_IKMHGNMW',
  value: null, // null until loaded; stays null if offline
  listeners: [],

  headers(extra) {
    return Object.assign({ apikey: this.key }, extra || {});
  },

  onChange(fn) {
    this.listeners.push(fn);
    return () => { this.listeners = this.listeners.filter((f) => f !== fn); };
  },

  set(v) {
    if (this.value !== null && v <= this.value) return;
    this.value = v;
    this.listeners.forEach((fn) => fn(v));
  },

  async load() {
    try {
      const res = await fetch(this.url + '/rest/v1/scores?select=score&order=score.desc&limit=1', { headers: this.headers() });
      if (!res.ok) return this.value;
      const rows = await res.json();
      this.set(rows.length ? rows[0].score : 0);
    } catch (e) { /* offline: keep the last known value */ }
    return this.value;
  },

  async submit(score) {
    if (!score || score <= 0) return;
    try {
      await fetch(this.url + '/rest/v1/scores', {
        method: 'POST',
        headers: this.headers({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
        body: JSON.stringify({ score }),
      });
    } catch (e) { /* offline: the score just isn't shared */ }
    this.set(score);
  },

  label() {
    return this.value === null ? '--' : String(this.value);
  },
};
