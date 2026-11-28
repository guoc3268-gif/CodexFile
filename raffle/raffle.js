'use strict';

const form = document.querySelector('#raffle');
const names = document.querySelector('#names');
const participants = document.querySelector('#participants');
const count = document.querySelector('#count');
const error = document.querySelector('#error');
const status = document.querySelector('#status');
const winners = document.querySelector('#winners');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let revealAnimation;
const randomBuffer = new Uint32Array(1);

function randomIndex(size) {
  const range = 2 ** 32;
  const limit = range - (range % size);
  // Reject the tail so every index has the same probability.
  do {
    crypto.getRandomValues(randomBuffer);
  } while (randomBuffer[0] >= limit);
  return randomBuffer[0] % size;
}

function getEntries() {
  return [...new Set(names.value.split(/\r?\n/u).map((name) => name.trim()).filter(Boolean))];
}

function clearError() {
  error.textContent = '';
  names.removeAttribute('aria-invalid');
  count.removeAttribute('aria-invalid');
}

function updateParticipants() {
  participants.textContent = `${getEntries().length} 位参与者`;
}

form.addEventListener('input', (event) => {
  clearError();
  if (event.target === names) updateParticipants();
});
window.addEventListener('pageshow', updateParticipants);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const entries = getEntries();
  const total = count.valueAsNumber;

  clearError();

  if (entries.length === 0) {
    error.textContent = '请至少输入一个名字或编号。';
    names.setAttribute('aria-invalid', 'true');
    names.focus();
    return;
  }

  if (!Number.isInteger(total) || total < 1 || total > entries.length) {
    error.textContent = `请输入 1 到 ${entries.length} 之间的整数。`;
    count.setAttribute('aria-invalid', 'true');
    count.focus();
    return;
  }

  const result = document.createDocumentFragment();
  for (let index = 0; index < total; index += 1) {
    const chosen = index + randomIndex(entries.length - index);
    [entries[index], entries[chosen]] = [entries[chosen], entries[index]];
    const item = document.createElement('li');
    item.textContent = entries[index];
    result.append(item);
  }
  winners.replaceChildren(result);
  revealAnimation?.cancel();
  if (!reducedMotion.matches) {
    revealAnimation = winners.animate(
      [{ opacity: 0.35, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 420, easing: 'cubic-bezier(.18,.72,.25,1)' }
    );
  }
  status.textContent = `从 ${entries.length} 位参与者中抽出 ${total} 位。`;
});
