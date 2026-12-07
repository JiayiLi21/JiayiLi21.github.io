/* Set a verified public URL for each resource when the preprint is released. */
const DNA_CODE_PUBLIC_LINKS = Object.freeze({
  arxiv: '',
  github: '',
  huggingface: ''
});

(() => {
  if (!DNA_CODE_PUBLIC_LINKS.arxiv) return;
  let count = 0;
  document.querySelectorAll('[data-resource]').forEach(item => {
    const url = DNA_CODE_PUBLIC_LINKS[item.dataset.resource];
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.className = item.className;
    link.append(...item.childNodes);
    item.replaceWith(link);
    count++;
  });
  const status = document.querySelector('.resource-status');
  if (count === 3) status.remove();
  else status.textContent = 'More resources forthcoming';
})();
