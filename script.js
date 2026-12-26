(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const petals = $('#petals');

  // Lightweight illustrated petal drift: each petal is an image asset, not a CSS-drawn flower.
  function createPetals(count=24) {
    if (!petals) return;
    for (let i=0;i<count;i++) {
      const p=document.createElement('img');
      p.className='petal';
      p.src='assets/petal.webp';
      p.alt='';
      p.setAttribute('aria-hidden','true');
      p.style.left=Math.random()*100+'%';
      p.style.animationDuration=(7+Math.random()*8)+'s';
      p.style.animationDelay=(Math.random()*3)+'s';
      p.style.setProperty('--drift',(Math.random()*180-90)+'px');
      p.style.setProperty('--spin',(Math.random()*540-270)+'deg');
      p.style.width=(10+Math.random()*13)+'px';
      petals.appendChild(p);
      setTimeout(()=>p.remove(),17000);
    }
  }
  createPetals(16);
  setInterval(()=>createPetals(4),4200);

  function observeReveals(){
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target);}
    }),{threshold:.12});
    $$('.reveal').forEach(el=>io.observe(el));
  }

  // Mobile navigation
  const menu=$('#menuToggle');
  if(menu) menu.addEventListener('click',()=>$('.nav-links').classList.toggle('mobile-open'));
  $$('.nav-links a').forEach(a=>a.addEventListener('click',()=>$('.nav-links').classList.remove('mobile-open')));

  // Scratch-to-reveal date card
  const canvas=$('#scratchCanvas');
  if(canvas){
    const ctx=canvas.getContext('2d'); let scratching=false, scratched=0;
    function paintScratch(){
      const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
      canvas.width=r.width*dpr;canvas.height=r.height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      const g=ctx.createLinearGradient(0,0,r.width,r.height);
      g.addColorStop(0,'#c6a36b');g.addColorStop(.5,'#e3c58f');g.addColorStop(1,'#b58d53');
      ctx.fillStyle=g;ctx.fillRect(0,0,r.width,r.height);
      ctx.fillStyle='#fff2d8';ctx.font='italic 17px Georgia';ctx.textAlign='center';
      ctx.fillText('✧  scratch here  ✧',r.width/2,r.height/2+6);
      ctx.globalCompositeOperation='destination-out';
    }
    paintScratch();window.addEventListener('resize',()=>{if(canvas.isConnected)paintScratch();});
    function scratch(e){
      if(!scratching)return;
      const r=canvas.getBoundingClientRect();
      ctx.beginPath();ctx.arc(e.clientX-r.left,e.clientY-r.top,18,0,Math.PI*2);ctx.fill();
      scratched++;
      if(scratched>45){canvas.style.opacity='0';canvas.style.transition='opacity .5s';setTimeout(()=>canvas.remove(),550);}
    }
    canvas.addEventListener('pointerdown',e=>{scratching=true;canvas.setPointerCapture(e.pointerId);scratch(e);});
    canvas.addEventListener('pointermove',scratch);
    ['pointerup','pointercancel','pointerleave'].forEach(ev=>canvas.addEventListener(ev,()=>scratching=false));
  }

  // Gallery carousel: replace these sample photographs with your own.
  const photos=[
    ['https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1000&q=90','A moment to keep'],
    ['https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=90','A day full of magic'],
    ['https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=90','The little details'],
    ['https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=90','Just the two of us'],
    ['https://images.unsplash.com/photo-1507504031003-b417219a0dea?auto=format&fit=crop&w=1000&q=90','Forever starts here']
  ];
  let current=0;
  const main=$('#mainPhoto'),caption=$('#photoCaption'),dots=$$('#galleryDots button'),backs=$$('.photo-back');
  function showPhoto(n){
    if(!main)return;
    current=(n+photos.length)%photos.length;main.style.opacity='.2';
    setTimeout(()=>{main.src=photos[current][0];caption.textContent=photos[current][1];main.style.opacity='1';},160);
    dots.forEach((d,i)=>d.classList.toggle('active',i===current));
    if(backs[0])backs[0].style.transform=`rotate(${-9-current*1.2}deg) translateX(${-current*2}px)`;
    if(backs[1])backs[1].style.transform=`rotate(${8+current*1.2}deg) translateX(${current*2}px)`;
  }
  $('#prevPhoto')?.addEventListener('click',()=>showPhoto(current-1));
  $('#nextPhoto')?.addEventListener('click',()=>showPhoto(current+1));
  dots.forEach((d,i)=>d.addEventListener('click',()=>showPhoto(i)));
  let touchX=0;
  $('.photo-stage')?.addEventListener('touchstart',e=>touchX=e.touches[0].clientX,{passive:true});
  $('.photo-stage')?.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45)showPhoto(current+(dx<0?1:-1));},{passive:true});

  // Front-end demo forms; connect a service to store submissions permanently.
  $('#rsvpForm')?.addEventListener('submit',e=>{
    e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));
    $('#rsvpFeedback').textContent=`Thank you, ${data.name}! Your reply has been noted in this preview.`;
    e.currentTarget.reset();
  });
  $('#wishForm')?.addEventListener('submit',e=>{
    e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));
    const card=document.createElement('div');card.className='wish-note';
    const quote=document.createElement('span');quote.textContent='“'+data.wish+'”';
    const name=document.createElement('b');name.textContent='— '+data.wishName;
    card.append(quote,name);$('#wishesWall').prepend(card);
    $('#wishSuccess').classList.remove('show');void $('#wishSuccess').offsetWidth;$('#wishSuccess').classList.add('show');
    createPetals(22);e.currentTarget.reset();
  });
  const back=$('#backTop');
  window.addEventListener('scroll',()=>back?.classList.toggle('show',scrollY>600),{passive:true});
  back?.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
  observeReveals();
})();