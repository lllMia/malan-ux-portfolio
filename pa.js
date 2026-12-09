const originals = Array.from(document.querySelectorAll('[data-zoom]'));
const viewer = document.getElementById('viewer');
const previous = document.getElementById('prev');
const next = document.getElementById('next');
let current = 0;

function showOriginal(index) {
  current = index;
  const link = originals[index];
  const caption = link.closest('figure').querySelector('figcaption');
  const picture = document.getElementById('viewer-img');
  picture.src = link.href;
  picture.alt = link.querySelector('img').alt;
  document.getElementById('viewer-title').textContent = caption.querySelector('b').textContent;
  document.getElementById('viewer-caption').textContent = caption.querySelector('p').textContent;
  document.getElementById('counter').textContent = (index + 1) + ' / ' + originals.length;
  previous.disabled = index === 0;
  next.disabled = index === originals.length - 1;
}

originals.forEach((link, index) => link.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showOriginal(index);
  viewer.showModal();
}));
previous.addEventListener('click', () => showOriginal(current - 1));
next.addEventListener('click', () => showOriginal(current + 1));
document.getElementById('close').addEventListener('click', () => viewer.close());
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' && !previous.disabled) previous.click();
  if (event.key === 'ArrowRight' && !next.disabled) next.click();
});
