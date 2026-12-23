(function(){
  // 왼쪽 목차: 지금 읽는 글 표시
  var links=[].slice.call(document.querySelectorAll('.side a[href^="#"]'));
  if(links.length&&'IntersectionObserver' in window){
    var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.remove('on')});var a=map[e.target.id];if(a)a.classList.add('on')}})},{rootMargin:'-90px 0px -70% 0px'});
    Object.keys(map).forEach(function(id){var el=document.getElementById(id);if(el)io.observe(el)});
  }
  // 검색: 글·질문 거르기
  var q=document.getElementById('q');
  if(q){
    var items=[].slice.call(document.querySelectorAll('[data-search]'));
    var empty=document.getElementById('empty');
    var run=function(){
      var v=q.value.trim().toLowerCase(),n=0;
      items.forEach(function(it){var hit=!v||it.textContent.toLowerCase().indexOf(v)>=0;it.hidden=!hit;if(hit)n++;if(hit&&v&&it.tagName==='DETAILS')it.open=true});
      document.querySelectorAll('.faq-group').forEach(function(g){g.hidden=!g.querySelector('[data-search]:not([hidden])')});
      if(empty)empty.hidden=n>0;
    };
    q.addEventListener('input',run);
    var p=new URLSearchParams(location.search).get('q');if(p){q.value=p;run()}
  }
  // 자주 묻는 질문 탭
  var tabs=[].slice.call(document.querySelectorAll('.tabs button'));
  tabs.forEach(function(b){b.addEventListener('click',function(){
    tabs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    var k=b.dataset.k;
    document.querySelectorAll('.faq-group').forEach(function(g){g.style.display=(k==='all'||g.dataset.k===k)?'':'none'});
  })});
  var k0=new URLSearchParams(location.search).get('k');
  tabs.forEach(function(b){if(b.dataset.k===k0)b.click()});
})();
