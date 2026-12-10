// Best score persistence. Storage can be blocked (private mode), so every access is guarded.
const Store = {
  get() {
    try { return parseInt(localStorage.getItem('brainrotDropBest') || '0', 10) || 0; }
    catch (e) { return 0; }
  },
  set(v) {
    try { localStorage.setItem('brainrotDropBest', String(v)); } catch (e) { /* storage blocked */ }
  },
};
