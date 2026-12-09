/* Recipe site. Recipes live as JSON files in _data/recipes/<id>.json;
   Jekyll bundles them into recipes.json, which this script reads. */
const App = (() => {
   // Type anywhere on the page to start searching
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;        // keep shortcuts working
  if (e.key.length !== 1) return;                         // only printable characters
  if (e.target.closest('input, textarea, select, [contenteditable]')) return; // already typing
  search.focus();                                         // the keystroke lands in the input
});
   
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Escaped text with **bold** and *italic*
  const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                         .replace(/\*(.+?)\*/g, '<em>$1</em>');
  const link = id => `recipe.html?id=${encodeURIComponent(id)}`;
  const isSub = x => x && typeof x === 'object' && x.recipe;
  const stepText = s => typeof s === 'string' ? s : (s && s.text) || '';

  let DB = { site: {}, recipes: {} };

  async function load() {
    const res = await fetch('recipes.json', { cache: 'no-cache' });
    DB = await res.json();
    const t = DB.site.title || 'Recipes';
    document.querySelectorAll('.brand, .site-title').forEach(e => e.textContent = t);
    const f = document.querySelector('.site-footer');
    if (f) f.textContent = DB.site.description || '';
    return t;
  }

  const get = id => DB.recipes[id];
  const titleOf = id => (get(id) && get(id).title) || id;

  function missing(id) {
    return `<span class="missing">Recipe not found: ${esc(id)}</span>`;
  }

  // ---------- Dropdown preview of a sub-recipe ----------
  function subPreview(id, amount) {
    const r = get(id);
    if (!r) return missing(id);
    const ings = (r.ingredients || []).map(i => isSub(i)
      ? `<li>${esc(i.amount || '')} <a href="${link(i.recipe)}">${esc(titleOf(i.recipe))}</a></li>`
      : `<li>${fmt(i)}</li>`).join('');
    const steps = (r.steps || []).map(s => `<li>${fmt(stepText(s))}</li>`).join('');
    return `
      <details class="sub">
        <summary>
          ${amount ? `<span class="amount">${esc(amount)}</span>` : ''}
          <a href="${link(id)}">${esc(r.title)}</a>
          <span class="hint">recipe</span>
        </summary>
        <div class="sub-body">
          ${r.description ? `<p class="sub-desc">${fmt(r.description)}</p>` : ''}
          ${ings ? `<h4>Ingredients</h4><ul>${ings}</ul>` : ''}
          ${steps ? `<h4>Steps</h4><ol>${steps}</ol>` : ''}
          <a class="open" href="${link(id)}">Open ${esc(r.title)} →</a>
        </div>
      </details>`;
  }

  // ---------- Combined list (follows nested sub-recipes) ----------
  const check = text => `<li><label><input type="checkbox"> <span>${fmt(text)}</span></label></li>`;

  function group(id, amount, seen) {
    const r = get(id);
    if (!r) return `<li>${missing(id)}</li>`;
    if (seen.has(id)) return `<li class="missing">${esc(r.title)} (used in itself)</li>`;
    const next = new Set(seen).add(id);
    const items = (r.ingredients || []).map(i =>
      isSub(i) ? group(i.recipe, i.amount, next) : check(i)).join('');
    return `<li class="group"><strong>For the ${amount ? esc(amount) + ' ' : ''}<a href="${link(id)}">${esc(r.title)}</a></strong><ul>${items}</ul></li>`;
  }

  function combined(id, r) {
    const ings = r.ingredients || [];
    if (!ings.some(isSub)) return '';
    const seen = new Set([id]);
    const own = ings.filter(i => !isSub(i)).map(check).join('');
    const subs = ings.filter(isSub).map(i => group(i.recipe, i.amount, seen)).join('');
    return `
      <section class="combined">
        <h2>Everything you need</h2>
        <p class="hint-text">Combined list for this dish and the recipes it uses. Tick items off as you shop.</p>
        <ul class="combined-list">${own}${subs}</ul>
      </section>`;
  }

  function usedIn(id) {
    const uses = r => [...(r.ingredients || []), ...(r.steps || [])].some(x => isSub(x) && x.recipe === id);
    const list = Object.entries(DB.recipes).filter(([k, r]) => k !== id && uses(r))
      .sort((a, b) => a[1].title.localeCompare(b[1].title));
    if (!list.length) return '';
    return `<h2>Used in</h2><ul class="used-in">${list.map(([k, r]) =>
      `<li><a href="${link(k)}">${esc(r.title)}</a></li>`).join('')}</ul>`;
  }

  // ---------- Recipe page ----------
  async function recipe() {
    const site = await load();
    const id = new URLSearchParams(location.search).get('id');
    const el = document.getElementById('recipe');
    const r = get(id);
    if (!r) {
      el.innerHTML = `<a class="back" href="./">← All recipes</a><h1>Recipe not found</h1><p>No recipe with id "${esc(id)}".</p>`;
      return;
    }
    document.title = `${r.title} · ${site}`;

    const meta = [['Prep', r.prep], ['Cook', r.cook], ['Serves', r.servings]]
      .filter(([, v]) => v).map(([k, v]) => `<li><span>${k}</span>${esc(v)}</li>`).join('');
    const ings = (r.ingredients || []).map(i => isSub(i)
      ? `<li class="has-sub">${subPreview(i.recipe, i.amount)}</li>`
      : `<li>${fmt(i)}</li>`).join('');
    const steps = (r.steps || []).map(s =>
      `<li>${fmt(stepText(s))}${isSub(s) ? subPreview(s.recipe) : ''}</li>`).join('');
    const notes = Array.isArray(r.notes) ? r.notes : (r.notes ? [r.notes] : []);

    el.innerHTML = `
      <a class="back" href="./">← All recipes</a>
      <h1>${esc(r.title)}</h1>
      ${r.description ? `<p class="lead">${fmt(r.description)}</p>` : ''}
      ${meta ? `<ul class="meta">${meta}</ul>` : ''}
      ${r.image ? `<img class="hero" src="${esc(r.image)}" alt="${esc(r.title)}">` : ''}
      ${(r.tags || []).length ? `<p class="tags">${r.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</p>` : ''}
      <div class="body">
        ${ings ? `<h2>Ingredients</h2><ul class="ingredients">${ings}</ul>` : ''}
        ${steps ? `<h2>Steps</h2><ol class="steps">${steps}</ol>` : ''}
        ${combined(id, r)}
        ${notes.length ? `<h2>Notes</h2>${notes.map(n => `<p>${fmt(n)}</p>`).join('')}` : ''}
        ${usedIn(id)}
      </div>`;
  }

  // ---------- Home page ----------
  async function home() {
    await load();
    const entries = Object.entries(DB.recipes)
      .sort((a, b) => (a[1].title || a[0]).localeCompare(b[1].title || b[0]));

    const allTags = [...new Set(entries.flatMap(([, r]) => r.tags || []))].sort();
    const tagsEl = document.getElementById('tags');
    tagsEl.innerHTML = `<button class="tag active" data-tag="">All</button>` +
      allTags.map(t => `<button class="tag" data-tag="${esc(t)}">${esc(t)}</button>`).join('');

    const list = document.getElementById('list');
    list.innerHTML = entries.map(([id, r]) => {
      const text = [r.title, r.description, ...(r.tags || []),
        ...(r.ingredients || []).map(i => isSub(i) ? titleOf(i.recipe) : i)].join(' ').toLowerCase();
      const times = [r.prep && `${r.prep} prep`, r.cook && `${r.cook} cook`].filter(Boolean).join(' · ');
      return `<li class="card" data-tags="${esc((r.tags || []).join('|'))}" data-text="${esc(text)}">
        <a href="${link(id)}">
          ${r.image ? `<img src="${esc(r.image)}" alt="" loading="lazy">` : ''}
          <h2>${esc(r.title || id)}</h2>
          ${r.description ? `<p>${fmt(r.description)}</p>` : ''}
          ${times ? `<small>${esc(times)}</small>` : ''}
        </a></li>`;
    }).join('');

    const search = document.getElementById('search');
    const cards = [...list.children];
    let tag = '';
    const filter = () => {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      cards.forEach(c => {
        const ok = (!q || c.dataset.text.includes(q)) && (!tag || c.dataset.tags.split('|').includes(tag));
        c.hidden = !ok; if (ok) shown++;
      });
      document.getElementById('empty').hidden = shown > 0;
    };
    search.addEventListener('input', filter);
    tagsEl.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      tag = b.dataset.tag;
      tagsEl.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
      filter();
    });
  }

  return { home, recipe };
})();
