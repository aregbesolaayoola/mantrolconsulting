const viewer = document.querySelector('#photo-viewer');
const photo = viewer.querySelector('img');
const caption = viewer.querySelector('output');
let album = [];
let position = 0;

function showPhoto(index) {
  position = (index + album.length) % album.length;
  const link = album[position];
  photo.src = link.href;
  photo.alt = link.querySelector('img').alt;
  caption.textContent = (position + 1) + ' / ' + album.length + ' · ' + link.textContent.trim();
}

for (const gallery of document.querySelectorAll('.gallery')) {
  const links = [...gallery.querySelectorAll('a')].filter(link => link.querySelector('img') && /\.(webp|jpe?g|png)$/i.test(link.pathname));
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    album = links;
    showPhoto(index);
    viewer.showModal();
  }));
}

viewer.querySelector('.previous').onclick = () => showPhoto(position - 1);
viewer.querySelector('.next').onclick = () => showPhoto(position + 1);
viewer.querySelector('.close').onclick = () => viewer.close();
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(position + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
let start;
photo.addEventListener('pointerdown', event => {
  if (!event.isPrimary) return;
  start = [event.clientX, event.clientY];
  photo.setPointerCapture(event.pointerId);
});
photo.addEventListener('pointercancel', () => { start = null; });
photo.addEventListener('pointerup', event => {
  if (!start || !event.isPrimary) return;
  const dx = event.clientX - start[0];
  const dy = event.clientY - start[1];
  start = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) showPhoto(position + (dx < 0 ? 1 : -1));
});
