(() => {
  const projects = [
  {
    "file": "pa.html",
    "title": "个人 AI 助手"
  },
  {
    "file": "call.html",
    "title": "豆包手机智能通话"
  },
  {
    "file": "system.html",
    "title": "交互组件与系统应用"
  },
  {
    "file": "keyboard.html",
    "title": "豆包输入法"
  },
  {
    "file": "coze.html",
    "title": "Coze"
  },
  {
    "file": "learning.html",
    "title": "河马爱学"
  },
  {
    "file": "profile.html",
    "title": "关于马兰"
  }
];
  const projectIndex = projects.findIndex(p => location.pathname.endsWith('/'+p.file));
  if (projectIndex < 0) return;
  const project = projects[projectIndex];
  const main = document.querySelector('main');
  const slides = projectIndex === 0
    ? [...main.querySelectorAll('.cover,.needs,.decision-study,.flow')]
    : [...main.querySelectorAll(':scope > section')];
  const titleOf = el => (el.querySelector('h4,h3,h2,h1')?.textContent || project.title).trim();
  const titles = slides.map(titleOf);
  slides.forEach((el,i) => {if (!el.id) el.id = 'p-'+(i+1)});
  const controls = document.createElement('div');
  controls.className = 'reader-controls';
  controls.innerHTML = '<a href="index.html#work">作品目录</a><button type="button" data-index>本篇目录</button><button type="button" data-back aria-label="上一页">上一页</button><span data-count aria-live="polite"></span><button type="button" data-forward aria-label="下一页">下一页</button><button type="button" data-mode>连续阅读</button>';
  document.body.append(controls);
  const menu = document.createElement('dialog');
  menu.className = 'book-menu';
  menu.setAttribute('aria-label','项目与章节目录');
  menu.innerHTML='<div class="book-menu-head"><b>阅读目录</b><button type="button" data-close>关闭</button></div><nav class="project-tabs" aria-label="切换项目"></nav><ol></ol>';
  document.body.append(menu);
  projects.forEach((p,i) => {
    const link=document.createElement('a');link.href=p.file;link.textContent=p.title;
    if(i===projectIndex)link.setAttribute('aria-current','page');
    menu.querySelector('nav').append(link);
  });
  slides.forEach((slide,i) => {
    const row=document.createElement('li'),button=document.createElement('button');
    const source = slide.querySelector('.original img') || slide.querySelector('img');
    if(source){
      const thumb = document.createElement('img');thumb.src=source.src;thumb.alt='';thumb.loading='lazy';
      button.append(thumb);
    }
    button.append(document.createTextNode(titles[i]));button.addEventListener('click',()=>{menu.close();go(i)});
    row.append(button);menu.querySelector('ol').append(row);
  });
  const back=controls.querySelector('[data-back]'),forward=controls.querySelector('[data-forward]');
  let current=0;
  let continuous=false;
  let lastShown = null;
  function sync() {
    const url=new URL(location.href);
    continuous=url.searchParams.get('view')==='read';
    const target=document.getElementById(decodeURIComponent(url.hash.slice(1)));
    let index=target?slides.findIndex(s=>s===target || s.contains(target) || target.contains(s)):-1;
    current=index<0?0:index;
    const active=slides[current];
    document.querySelectorAll('.book-hidden,.book-shell').forEach(el=>el.classList.remove('book-hidden','book-shell'));
    document.body.classList.toggle('book-paged',!continuous);
    if(!continuous){
      let node=active;
      while(node!==main){
        const parent=node.parentElement;
        [...parent.children].forEach(child=>{if(child!==node)child.classList.add('book-hidden')});
        if(parent!==main)parent.classList.add('book-shell');
        node=parent;
      }
    }
    if(!continuous && lastShown !== current && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      const offset = lastShown !== null && current < lastShown ? -12 : 12;
      active.animate([{opacity:.35,transform:'translateX('+offset+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:230,easing:'ease-out'});
    }
    lastShown=current;
    back.disabled=current===0;
    forward.disabled=current===slides.length-1 && projectIndex===projects.length-1;
    forward.textContent=current===slides.length-1 && projectIndex<projects.length-1?'下一项目':'下一页';
    forward.setAttribute('aria-label',forward.textContent);
    controls.querySelector('[data-count]').textContent=(current+1)+' / '+slides.length;
    controls.querySelector('[data-mode]').textContent=continuous?'分页阅读':'连续阅读';
    menu.querySelectorAll('li button').forEach((b,i)=>b.setAttribute('aria-current',i===current?'step':'false'));
    if(continuous && target)target.scrollIntoView();
    else window.scrollTo(0,0);
  }
  function go(index){
    if(index<0 || index>=slides.length)return;
    const url=new URL(location.href);url.hash=slides[index].id;
    history.pushState(null,'',url);sync();
  }
  back.onclick=()=>go(current-1);
  forward.onclick=()=>{
    if(current<slides.length-1)go(current+1);
    else if(projects[projectIndex+1])location.href=projects[projectIndex+1].file;
  };
  controls.querySelector('[data-index]').onclick=()=>menu.showModal();
  menu.querySelector('[data-close]').onclick=()=>menu.close();
  controls.querySelector('[data-mode]').onclick=()=>{
    const url=new URL(location.href);
    if(continuous){
      const visible=slides.findIndex(s=>s.getBoundingClientRect().bottom>80);
      url.hash=slides[Math.max(0,visible)].id;
      url.searchParams.delete('view');
    }else{url.hash=slides[current].id;url.searchParams.set('view','read')}
    history.pushState(null,'',url);sync();
  };
  window.addEventListener('hashchange',sync);
  window.addEventListener('popstate',sync);
  document.addEventListener('keydown',e=>{
    if(continuous || document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('input,textarea,select,[contenteditable=true]'))return;
    if(e.key==='ArrowRight' || e.key==='ArrowLeft'){e.preventDefault();(e.key==='ArrowRight'?forward:back).click()}
  });
  let start;
  main.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  main.addEventListener('touchend',e=>{
    if(!start || continuous || document.querySelector('dialog[open]'))return;
    const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;start=null;
    if(Math.abs(x)>85 && Math.abs(x)>2*Math.abs(y))(x<0?forward:back).click();
  },{passive:true});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(()=>{if(!continuous)return;
      const i=slides.findIndex(s=>s.getBoundingClientRect().bottom>80 && s.getBoundingClientRect().top<innerHeight);
      if(i>=0){current=i;back.disabled=i===0;forward.disabled=i===slides.length-1&&projectIndex===projects.length-1;
        forward.textContent=i===slides.length-1&&projectIndex<projects.length-1?'下一项目':'下一页';
        forward.setAttribute('aria-label',forward.textContent);controls.querySelector('[data-count]').textContent=(i+1)+' / '+slides.length;
        menu.querySelectorAll('li button').forEach((b,j)=>b.setAttribute('aria-current',j===i?'step':'false'));
      }
    },{rootMargin:'-70px 0px 0px 0px',threshold:[0,.25,.6,1]});
    slides.forEach(s=>observer.observe(s));
  }
  sync();
})();
