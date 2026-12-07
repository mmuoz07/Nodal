(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hdr=document.querySelector('.site-header');
  function sc(){hdr.classList.toggle('scrolled',scrollY>8)} sc(); addEventListener('scroll',sc,{passive:true});

  // menú móvil
  var burger=document.querySelector('.burger'),menu=document.getElementById('menu');
  burger.addEventListener('click',function(){var o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o)});

  // desplegables
  var dds=document.querySelectorAll('.dropdown');
  function closeAll(except){dds.forEach(function(d){if(d!==except){d.classList.remove('open');d.querySelector('.dd-btn').setAttribute('aria-expanded','false')}})}
  dds.forEach(function(d){
    var b=d.querySelector('.dd-btn');
    b.addEventListener('click',function(e){e.stopPropagation();closeAll(d);var o=d.classList.toggle('open');b.setAttribute('aria-expanded',o)});
    d.addEventListener('mouseenter',function(){if(matchMedia('(hover:hover) and (min-width:821px)').matches){closeAll(d);d.classList.add('open');b.setAttribute('aria-expanded','true')}});
    d.addEventListener('mouseleave',function(){if(matchMedia('(hover:hover) and (min-width:821px)').matches){d.classList.remove('open');b.setAttribute('aria-expanded','false')}});
    d.querySelectorAll('.dd-panel a').forEach(function(a){a.addEventListener('click',function(){closeAll();menu.classList.remove('open')})});
  });
  document.addEventListener('click',function(){closeAll()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeAll();menu.classList.remove('open')}});

  // brillo de borde con el cursor
  document.querySelectorAll('.glow').forEach(function(el){
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--x',(e.clientX-r.left)+'px');el.style.setProperty('--y',(e.clientY-r.top)+'px')});
  });

  // aparición al hacer scroll
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{threshold:.12});
  document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});

  // comparador de rendimiento (solo en index)
  var pg=document.getElementById('pg');
  if(pg){
    var fmt=function(s){return s<60?s.toFixed(1)+' s':Math.floor(s/60)+' min '+Math.round(s%60)+' s'};
    var upd=function(){
      var p=+pg.value,cloud=3+p*.55,local=.4+p*.06;
      document.getElementById('pgv').textContent=p+(p===1?' página':' páginas');
      document.getElementById('t1').textContent=fmt(cloud);document.getElementById('t2').textContent=fmt(local);
      document.getElementById('b1').style.width='100%';document.getElementById('b2').style.width=Math.max(4,local/cloud*100)+'%';
    };
    pg.addEventListener('input',upd);
    var done=false;
    new IntersectionObserver(function(es,o){
      if(!es[0].isIntersecting||done)return;done=true;upd();
      document.querySelectorAll('[data-count]').forEach(function(c){
        var to=+c.dataset.count,suf=c.dataset.suf||'',t0=performance.now();
        if(reduce||!to){c.textContent=to+suf;return}
        (function f(t){var k=Math.min(1,(t-t0)/1100);c.textContent=Math.round(to*(1-Math.pow(1-k,3)))+suf;if(k<1)requestAnimationFrame(f)})(t0);
      });o.disconnect();
    },{threshold:.3}).observe(document.getElementById('perf'));
  }
})();
