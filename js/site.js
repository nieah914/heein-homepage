(function(){
  var NS='http://www.w3.org/2000/svg';
  function rect(p,x,y,w,h){var r=document.createElementNS(NS,'rect');r.setAttribute('x',x);r.setAttribute('y',y);r.setAttribute('width',w);r.setAttribute('height',h);p.appendChild(r);}

  /* 음원 정산 배경: 파형 막대 + 장부 칸 (직접 계산해 그림) */
  var wave=document.getElementById('wave'), ledger=document.getElementById('ledger');
  for(var i=0;i<100;i++){
    var t=i/99;
    var a=Math.abs(Math.sin(i*0.37)*0.55+Math.sin(i*0.11+1)*0.35+Math.sin(i*1.3)*0.18);
    var env=0.35+0.65*Math.sin(Math.PI*t);
    var h=Math.max(10,Math.round(a*env*330));
    rect(wave,220+i*10.2,450-h,5,h*2);
  }
  [150,250,350,450,550,650,750].forEach(function(y,k){
    rect(ledger,40,y-58,60+((k*37)%70),8);
    rect(ledger,1040,y-58,90+((k*53)%80),8);
    rect(ledger,1280,y-58,70+((k*29)%50),8);
    rect(ledger,1460,y-58,60+((k*41)%60),8);
  });

  /* 헤더: 스크롤하면 단색 */
  var header=document.getElementById('header');
  function onScroll(){header.classList.toggle('is-solid',window.scrollY>40);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* 슬라이더 */
  var slides=[].slice.call(document.querySelectorAll('.slide'));
  var tabs=[].slice.call(document.querySelectorAll('.tab'));
  var bar=document.getElementById('bar'), count=document.getElementById('count'), tabNow=document.getElementById('tabNow');
  var pauseBtn=document.getElementById('pause'), pauseIcon=document.getElementById('pauseIcon');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  var tabList=document.getElementById('tabList');
  var cur=-1;
  /* 자동 넘김을 멈추는 이유들. 하나라도 참이면 막대가 그 자리에서 멈춘다 */
  var hold={user:false,menu:false,focus:false,hidden:false};

  function syncBar(){
    bar.classList.toggle('paused',hold.user||hold.menu||hold.focus||hold.hidden);
  }
  /* 막대를 처음부터 다시: 슬라이드가 바뀔 때만 부른다 */
  function resetBar(){
    var pos=((cur+1)/slides.length*100)+'%';
    bar.classList.remove('run');
    bar.style.setProperty('--pos',pos);
    if(reduce.matches){bar.style.width=pos;return;}
    bar.style.width='';
    void bar.offsetWidth;
    bar.classList.add('run');
  }
  /* 지금 슬라이드 안, 또는 키보드로 들어온 탭 위에 포커스가 있으면 넘기지 않는다 */
  function focusHeld(el){
    if(!el||el.nodeType!==1){return false;}
    if(cur>=0&&slides[cur].contains(el)){return true;}
    if(tabList.contains(el)){try{return el.matches(':focus-visible');}catch(err){return true;}}
    return false;
  }
  function go(n){
    var next=(n+slides.length)%slides.length;
    var changed=next!==cur;
    cur=next;
    slides.forEach(function(s,i){
      var on=i===cur;
      s.classList.toggle('is-active',on);
      s.setAttribute('aria-hidden',on?'false':'true');
      s.inert=!on;
    });
    tabs.forEach(function(t,i){
      var on=i===cur;
      t.setAttribute('aria-selected',on?'true':'false');
      t.tabIndex=on?0:-1;
    });
    tabNow.textContent=slides[cur].dataset.title;
    count.textContent='0'+(cur+1)+' / 0'+slides.length;
    hold.focus=focusHeld(document.activeElement);
    if(changed){resetBar();}
    syncBar();
  }
  bar.addEventListener('animationend',function(){go(cur+1);});
  document.querySelectorAll('[data-step]').forEach(function(b){b.addEventListener('click',function(){go(cur+Number(b.dataset.step));});});
  tabs.forEach(function(t){t.addEventListener('click',function(){go(Number(t.dataset.go));});});
  tabList.addEventListener('keydown',function(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey){return;}
    var i=tabs.indexOf(e.target), n;
    if(i<0){return;}
    if(e.key==='ArrowRight'){n=i+1;}
    else if(e.key==='ArrowLeft'){n=i-1;}
    else if(e.key==='Home'){n=0;}
    else if(e.key==='End'){n=tabs.length-1;}
    else{return;}
    e.preventDefault();
    go(n);
    tabs[cur].focus();
  });
  document.addEventListener('focusin',function(e){hold.focus=focusHeld(e.target);syncBar();});
  document.addEventListener('focusout',function(e){hold.focus=focusHeld(e.relatedTarget);syncBar();});
  document.addEventListener('visibilitychange',function(){hold.hidden=document.hidden;syncBar();});
  pauseBtn.addEventListener('click',function(){
    hold.user=!hold.user;
    pauseBtn.setAttribute('aria-pressed',String(hold.user));
    pauseBtn.setAttribute('aria-label',hold.user?'자동 넘김 다시 시작':'자동 넘김 멈춤');
    pauseIcon.setAttribute('d',hold.user?'M2 0l8 5-8 5z':'M1 0h3v10H1zM6 0h3v10H6z');
    syncBar();
  });
  if(reduce.matches){pauseBtn.hidden=true;}
  if(reduce.addEventListener){reduce.addEventListener('change',function(){pauseBtn.hidden=reduce.matches;resetBar();syncBar();});}
  hold.hidden=document.hidden;
  go(0);

  /* 문의 이메일: 주소 전체를 소스에 두지 않고, 나뉜 두 조각을 여기서 이어 mailto 링크로 바꾼다 */
  [].slice.call(document.querySelectorAll('a[data-u][data-d]')).forEach(function(a){
    var addr=a.dataset.u+String.fromCharCode(64)+a.dataset.d;
    a.href='mailto:'+addr;
    a.textContent=addr;
  });

  /* 메뉴 패널 */
  var panel=document.getElementById('panel'), dim=document.getElementById('dim');
  var menuBtn=document.getElementById('menuBtn'), closeBtn=document.getElementById('closeBtn');
  var behind=[].slice.call(document.querySelectorAll('body > .skip, body > header, body > main, body > footer'));
  function isOpen(){return document.documentElement.classList.contains('menu-open');}
  function setMenu(open){
    document.documentElement.classList.toggle('menu-open',open);
    document.body.style.overflow=open?'hidden':'';
    panel.inert=!open;
    behind.forEach(function(el){el.inert=open;});   /* 열린 동안 뒤 화면은 조작 불가, 닫으면 해제 */
    menuBtn.setAttribute('aria-expanded',String(open));
    hold.menu=open;syncBar();
    (open?closeBtn:menuBtn).focus();
  }
  /* Tab / Shift+Tab 이 패널 안에서만 돌게 한다 */
  function trapTab(e){
    var f=[].slice.call(panel.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])'));
    if(!f.length){e.preventDefault();return;}
    var first=f[0], last=f[f.length-1], a=document.activeElement, inside=panel.contains(a);
    if(e.shiftKey){if(a===first||!inside){e.preventDefault();last.focus();}}
    else if(a===last||!inside){e.preventDefault();first.focus();}
  }
  menuBtn.addEventListener('click',function(){setMenu(true);});
  closeBtn.addEventListener('click',function(){setMenu(false);});
  dim.addEventListener('click',function(){setMenu(false);});
  panel.addEventListener('click',function(e){if(e.target.closest('nav a, a.logo')){setMenu(false);}});
  document.addEventListener('keydown',function(e){
    if(!isOpen()){return;}
    if(e.key==='Escape'){setMenu(false);}
    else if(e.key==='Tab'){trapTab(e);}
  });
})();

/* 수행 실적 표 접기, 접힌 실적 카드로 가는 링크 */
(function () {
  var track = document.getElementById('track');
  var btn = track && track.querySelector('.track-toggle');
  if (btn) {
    var set = function (open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      track.classList.toggle('is-collapsed', !open);
    };
    btn.hidden = false;
    set(false);
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      set(open);
      if (!open) { track.scrollIntoView({ block: 'start' }); btn.focus({ preventScroll: true }); }
    });
  }
  var openFor = function (hash) {
    if (!hash || hash.length < 2) return null;
    var el = document.getElementById(decodeURIComponent(hash.slice(1)));
    var d = el && el.closest('details');
    if (!d || d.open) return null;
    d.open = true;
    return el;
  };
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) openFor(a.getAttribute('href'));
  });
  var initial = openFor(location.hash);
  if (initial) {
    var go = function () { initial.scrollIntoView({ block: 'start' }); };
    setTimeout(go, 0);
    window.addEventListener('load', go, { once: true });
  }
  window.addEventListener('hashchange', function () {
    var el = openFor(location.hash);
    if (el) el.scrollIntoView({ block: 'start' });
  });
})();
