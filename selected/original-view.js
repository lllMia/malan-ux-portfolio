(() => {
  const viewer = document.createElement('dialog');
  viewer.className = 'original-view';
  viewer.setAttribute('aria-label','原稿放大查看');
  viewer.innerHTML = '<div class="zoom-head"><b></b><button type="button" data-size>适应宽度</button><button type="button" data-dismiss>关闭</button></div><div class="pan"><img alt=""></div>';
  document.body.append(viewer);
  const img = viewer.querySelector('img');
  const fit = viewer.querySelector('[data-size]');
  const pan = viewer.querySelector('.pan');
  function size(full) {
    img.style.width = full ? img.dataset.width + 'px' : '100%';
    fit.textContent = full ? '适应宽度' : '原始大小';
    pan.scrollTo(0,0);
  }
  fit.addEventListener('click',()=>size(fit.textContent === '原始大小'));
  viewer.querySelector('[data-dismiss]').addEventListener('click',()=>viewer.close());
  document.querySelectorAll('.original').forEach(link=>link.addEventListener('click',event=>{
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
    event.preventDefault();
    const picture = link.querySelector('img');
    img.alt = picture.alt;
    img.src = picture.src;
    img.dataset.width = picture.getAttribute('width');
    viewer.querySelector('b').textContent = picture.alt;
    viewer.showModal();size(true);
  }));
})();
