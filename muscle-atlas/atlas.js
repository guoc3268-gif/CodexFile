'use strict';

const svgNamespace = 'http://www.w3.org/2000/svg';
const views = [...document.querySelectorAll('[data-view]')];
const search = document.querySelector('#search');
const catalog = document.querySelector('#muscles');
const empty = document.querySelector('#empty');
const searchStatus = document.querySelector('#search-status');
const regions = document.querySelector('#regions');
const guides = document.querySelector('#guides');
const figure = document.querySelector('.figure');
const allMuscles = Object.values(muscleViews).flat();
const muscleById = new Map(allMuscles.map((muscle) => [muscle.id, muscle]));
const viewById = new Map(
  Object.entries(muscleViews).flatMap(([name, muscles]) => muscles.map(({ id }) => [id, name])),
);

const selectedByView = { front: 'chest', back: 'traps' };
let view = 'front';

function svgElement(name, attributes) {
  const element = document.createElementNS(svgNamespace, name);
  for (const [attribute, value] of Object.entries(attributes)) {
    element.setAttribute(attribute, value);
  }
  return element;
}

function drawFigure() {
  const left = svgElement('g', {});
  for (const muscle of muscleViews[view]) {
    left.append(
      svgElement('path', { d: muscle.shape, class: 'muscle-shape', 'data-muscle': muscle.id }),
      svgElement('path', { d: muscle.shape, class: 'fibers' }),
    );
  }
  const right = left.cloneNode(true);
  right.setAttribute('transform', 'translate(280 0) scale(-1 1)');
  regions.replaceChildren(left, right);

  const [head, ...lines] = atlasGuides[view];
  const half = svgElement('path', { d: lines.join(' ') });
  const otherHalf = half.cloneNode();
  otherHalf.setAttribute('transform', 'translate(280 0) scale(-1 1)');
  guides.replaceChildren(svgElement('path', { d: head }), half, otherHalf);
}

function renderCatalog() {
  const query = search.value.trim().toLocaleLowerCase();
  const visible = query ? allMuscles.filter(({ name, english, region }) =>
    [name, english, region].some((value) => value.toLocaleLowerCase().includes(query)),
  ) : muscleViews[view];
  const focusedId = catalog.contains(document.activeElement) ? document.activeElement.dataset.select : null;
  const entries = document.createDocumentFragment();
  for (const muscle of visible) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.select = muscle.id;
    button.setAttribute('aria-pressed', String(muscle.id === selectedByView[view]));
    button.append(muscle.name);
    const side = document.createElement('small');
    side.textContent = query ? (viewById.get(muscle.id) === 'front' ? '正面' : '背面') : muscle.region;
    button.append(side);
    item.append(button);
    entries.append(item);
  }
  catalog.replaceChildren(entries);
  if (focusedId) catalog.querySelector(`[data-select="${focusedId}"]`)?.focus({ preventScroll: true });
  empty.hidden = visible.length !== 0;
  searchStatus.textContent = query ? `找到 ${visible.length} 项` : '';
}

function updateSelection() {
  const muscle = muscleById.get(selectedByView[view]);
  for (const shape of regions.querySelectorAll('[data-muscle]')) {
    shape.classList.toggle('selected', shape.dataset.muscle === muscle.id);
  }
  for (const [target, content] of Object.entries({
    'muscle-name': muscle.name,
    'muscle-en': muscle.english,
    'muscle-region': muscle.region,
    'muscle-location': muscle.location,
    'muscle-action': muscle.action,
    'muscle-example': muscle.example,
    'figure-name': muscle.name,
  })) {
    document.getElementById(target).textContent = content;
  }
  figure.style.setProperty('--label-y', `${muscle.labelY}%`);
  renderCatalog();
}

function setView(nextView) {
  view = nextView;
  for (const button of views) {
    button.setAttribute('aria-pressed', String(button.dataset.view === view));
  }
  drawFigure();
  updateSelection();
}

function selectMuscle(id) {
  const nextView = viewById.get(id);
  selectedByView[nextView] = id;
  if (nextView === view) {
    updateSelection();
  } else {
    setView(nextView);
  }
}

for (const button of views) {
  button.addEventListener('click', () => setView(button.dataset.view));
}
regions.addEventListener('click', (event) => {
  const shape = event.target.closest('[data-muscle]');
  if (shape) selectMuscle(shape.dataset.muscle);
});
catalog.addEventListener('click', (event) => {
  const button = event.target.closest('[data-select]');
  if (button) selectMuscle(button.dataset.select);
});
search.addEventListener('input', renderCatalog);

setView(view);
