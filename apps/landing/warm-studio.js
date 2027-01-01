let warming = false;
function warmStudio() {
  if (warming || navigator.connection?.saveData) return;
  warming = true;
  const { paths } = getHostedCorpus();
  for (const path of paths) {
    fetch(new URL(path, document.baseURI), {cache:'force-cache', priority:'low'})
      .then(response => response.ok && response.blob())
      .catch(() => {});
  }
}
for (const link of document.querySelectorAll('[data-studio]')) {
  link.addEventListener('pointerenter', warmStudio, {once:true});
  link.addEventListener('focus', warmStudio, {once:true});
}
window.addEventListener('load', () => {
  if (['slow-2g', '2g'].includes(navigator.connection?.effectiveType)) return;
  if ('requestIdleCallback' in window) requestIdleCallback(warmStudio, {timeout:2000});
  else setTimeout(warmStudio, 1000);
}, {once:true});
