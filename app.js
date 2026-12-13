'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const dialog=$('dialog'), search=dialog.querySelector('input');
all('.menu').forEach(button=>button.onclick=()=>{dialog.showModal();search.focus()});
dialog.querySelector('button').onclick=()=>dialog.close();
search.oninput=()=>{
 const q=search.value.trim().normalize('NFKC').toLowerCase();
 for(const group of all('.group')){
  const links=[...group.querySelectorAll('a:not(.gtitle)')];
  for(const a of links)a.hidden=!(a.textContent+' '+$(a.hash).textContent+' '+group.firstChild.textContent).normalize('NFKC').toLowerCase().includes(q);
  group.hidden=links.every(a=>a.hidden);
 }
 dialog.querySelector('p').hidden=!!$('.group:not([hidden])');
};
function jumpTo(hash){
 const el=document.getElementById(hash.slice(1));if(!el)return;
 if(el.tagName==='DETAILS')el.open=true;
 el.scrollIntoView();
}
dialog.onclick=e=>{let a=e.target.closest('a');if(a){dialog.close();if(location.hash===a.hash)jumpTo(a.hash)}};
if($('#jump'))$('#jump').onchange=e=>{let id=e.target.value;if(id){location.hash=id;jumpTo('#'+id);e.target.value=''}};
window.addEventListener('hashchange',()=>jumpTo(location.hash));
if(location.hash)requestAnimationFrame(()=>jumpTo(location.hash));
function progress(){
 const top=scrollY, total=document.documentElement.scrollHeight-innerHeight;
 $('.progress').style.width=100*top/Math.max(total,1)+'%';
 let active=all('.episode, #summary').filter(e=>e.getBoundingClientRect().top<=120).length;
 all('nav a').forEach((a,i)=>a.classList.toggle('active',active===i+1))
}
window.addEventListener('scroll',progress,{passive:true});progress();
const passed=new Set();
function score(){
 $('#score').textContent='おさらい　'+passed.size+' / 5 問正解';
 $('#retry').innerHTML=passed.size===5?'全問正解！　黒板そうじ、大成功。':all('.check').map((_,i)=>passed.has(i)?'':'<a href="#q'+i+'">第'+(i+1)+'話の問題へ</a>').join('');
}
all('.check').forEach((el,i)=>{
 el.id='q'+i;
 const out=el.lastElementChild, btns=[...el.querySelectorAll('button')];
 btns.forEach((b,j)=>b.onclick=()=>{
  btns.forEach(t=>t.className='');
  const ok=j===[0,1,0,1,0][i];
  b.className=ok?'right':'wrong';
  if(ok)passed.add(i);else passed.delete(i);
  out.textContent=(ok?'正解！　':'もう一度考えよう。')+out.dataset.why;score();
 })
});score();
const yellow='#ffce59',white='#fffae8',mint='#8de6cf',ink='#102e28';
const line=(x,y,X,Y,c=white,w=2,d='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'" stroke-linecap="round"/>';
const rect=(x,y,w,h,c,r=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const txt=(x,y,s,a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'">'+s+'</text>';
const path=(p,c,w=3)=>'<polyline points="'+p+'" fill="none" stroke="'+c+'" stroke-linejoin="round" stroke-width="'+w+'"/>';
const eraser=(x,y)=>rect(x-20,y-12,40,26,ink)+rect(x-18,y-10,36,17,'#ffa73c')+line(x-13,y-5,x+13,y-5,yellow,3);
const pico=(x,y)=>line(x,y-24,x,y-12)+dot(x,y-24,4,yellow)+rect(x-19,y-15,38,30,white,12)+rect(x-14,y-10,28,19,ink,8)+dot(x-6,y,3,mint)+dot(x+6,y,3,mint);
const spring=(x,end,y)=>path(Array.from({length:31},(_,i)=>(x+(end-x)*i/30)+','+(y+(i===0||i===30?0:i%2?9:-9))).join(' '),mint,2);
const fmt=(v,d=1)=>(Math.abs(v)<0.5*10**-d?0:v).toFixed(d);
function car(t,z){
 const u=4*t,f=Math.sqrt(Math.abs(z*z-1));
 if(z===1)return 1-(1+u)*Math.exp(-u);
 const a=z<1?Math.cos:Math.cosh,b=z<1?Math.sin:Math.sinh;
 return 1-Math.exp(-z*u)*(a(f*u)+z*b(f*u)/f);
}
const labs=[
 {buttons:[],ranges:[['最初の位置',10,110,5,60,' cm']],time:4,init(m,[x]){
  return {hint:x===80?'もう目標にいるよ。差がゼロなら動く必要はない。':'最初の誤差は '+(80-x)+' cm。'+(x<80?'右':'左')+'へ進むにつれて差が縮み、速さも落ちる。毎秒の指令速度は残りの差の1.4倍だよ。',
   frame:t=>{
    const pos=80+(x-80)*Math.exp(-1.4*t),X=30+pos*3;
    let svg=txt(200,32,'測る　→　比べる　→　動かす')+line(30,151,390,151);
    for(let i=0;i<=100;i+=20)svg+=line(30+i*3,151,30+i*3,161)+txt(30+i*3,182,i);
    return [svg+txt(388,182,'cm','end')+line(270,74,270,151,mint,3,'4 5')+txt(270,66,'目標 80')+line(X,100,270,100,yellow,4)+eraser(X,129)+txt(200,218,'指令速度　'+fmt((80-pos)*1.4)+' cm/秒'),'位置 '+fmt(pos)+' cm　差 '+fmt(80-pos)+' cm'];
   }}
 }},
 {buttons:['弱い','境目','強い'],ranges:[],time:6,init(m){
  const z=[.25,1,2][m],x=t=>42+55*t,y=v=>200-68*v;
  let last=0,peak=1,curve=[];
  for(let i=0;i<=1200;i++){
   const v=car(i/200,z);if(Math.abs(v-1)>.02)last=i;peak=Math.max(peak,v);
   if(i%4===0)curve.push(x(i/200)+','+y(v));
  }
  const bg=txt(16,23,['不足減衰','臨界減衰','過減衰'][m]+'　ζ = '+z,'start')+line(18,41,18,74,white,5)+line(235,34,235,80,mint,2,'4 4')+
   line(42,84,42,200)+line(42,200,372,200)+line(42,y(1),372,y(1),mint,2,'5 4')+txt(35,136,'目標','end')+txt(42,222,'0')+txt(365,222,'6秒')+path(curve.join(' '),'#7aa297',2);
  return {hint:'行きすぎ '+fmt((peak-1)*100)+'％、2％整定時間は約'+fmt((last+1)/200,2)+'秒。横軸は時間、縦軸は位置。点線が目標だよ。',
   frame:t=>{
    const v=car(t,z),a=54+181*v;
    return [bg+spring(18,a-22,57)+rect(a-22,43,44,23,'#ff9950')+dot(a-13,69,6,ink)+dot(a+13,69,6,ink)+path(curve.slice(0,Math.floor(t*50)+1).join(' '),yellow)+dot(x(t),y(v),5,yellow),'目標を100とした位置　'+fmt(100*v)];
   }}
 }},
 {buttons:['FF','P','PI','FF＋P'],ranges:[['Pの強さ',1,5,.5,3,'']],time:6,init(m,[k]){
  const pos=[5];let acc=0;
  for(let i=0;i<1200;i++){
   const e=10+.05*i-pos[i],v=[10,k*e,k*e+4*acc,10+k*e][m];
   pos.push(pos[i]+v/200);acc+=e/200;
  }
  const X=v=>36+4.45*v;
  return {hint:['予定の毎秒10 cmだけで進む。最初の5 cmは縮まらない。','差に応じて速さを出す。時間がたつと、遅れは10 ÷ '+k+' ≈ '+fmt(10/k,2)+' cmに近づく。','差を積み上げて速さを補う（Ki＝4）。小さなPでは追い越しも起きる。','最初から毎秒10 cmで走り、差の分だけ加減速する。'][m],
   frame:t=>{
    const goal=10+10*t,p=pos[Math.floor(200*t)],a=X(goal),b=X(p);
    return [txt(18,28,'ピコ　毎秒10 cm','start')+line(30,91,374,91,white,1,'3 6')+line(30,180,374,180,white,1,'3 6')+line(a,65,a,184,mint,2,'5 5')+line(b,117,b,168,yellow)+line(b,117,a,117,yellow,4)+pico(a,69)+eraser(b,160)+txt(18,215,'黒板消し　'+fmt(p)+' cm','start')+txt(380,215,'目標　'+fmt(goal)+' cm','end'),'2つの位置の差　'+fmt(goal-p,2)+' cm'];
   }}
 }},
 {buttons:['PD','PID','PD＋重力補償'],ranges:[['先端のおもり',.2,1,.2,.6,' kg']],time:6,init(m,[mass]){
  let q=0,v=0,sum=0;const data=[];
  for(let i=0;i<=1200;i++){
   const g=mass*9.8*.3*Math.cos(q),u=-6*q-2*v+(m===1? -6*sum:m===2?g:0);
   data.push([q,u]);sum+=q/200;
   v+=(u-g)/(.16+mass*.09)/200;q+=v/200;
  }
  return {hint:['おもりが腕を下げる。少し下がるとPが支える分を出して、そこでつり合う。','最初は下がるけれど、Iにたまった分が重さを支え、水平に戻っていく。','重さが正確に分かる設定。最初から重力を打ち消すので、腕が下がらずに済む。'][m]+' 腕の長さは30 cm。腕自体の重力は補償済みとする。',
   frame:t=>{
    const [q,u]=data[Math.floor(t*200)],x=80+174*Math.cos(q),y=64-174*Math.sin(q);
    return [txt(20,28,'目標　水平 0°','start')+rect(62,65,36,126,'#97bcaf')+rect(34,185,92,15,white)+line(80,64,360,64,mint,3,'5 5')+line(80,64,x,y,ink,25)+line(80,64,x,y,white,17)+dot(80,64,21,ink)+dot(80,64,14,mint)+dot(x,y,10,ink)+line(x,y,x,y+22)+rect(x-25,y+18,50,17+mass*26,yellow)+txt(355,y+38,mass+' kg','end')+txt(200,222,'モーターのトルク　'+fmt(u,2)+' N·m'),'腕の角度　'+fmt(q*180/Math.PI,2)+'°'];
   }}
 }},
 {buttons:['へこみを指定','力を指定'],ranges:[['硬さ',1,4,.5,2,' N/cm'],['へこみ',1,5,1,3,' cm']],time:2,init(m,[k,r]){
  const force=m?r:k*r,dist=m?r/k:r;
  return {hint:(m?'力から動く量を求める、アドミッタンスの考え方。':'動いた量から返す力を求める、インピーダンスの考え方。')+' N（ニュートン）は力の単位。ゆっくり押した後のつり合いを比べるよ。',
   frame:t=>{
    const scale=(1-Math.cos(Math.PI*t/2))/2,d=scale*dist,x=291-d*32;
    return [txt(200,29,'黒板　　　　　　スポンジ　　　　　手')+rect(47,43,15,141,white)+rect(62,62,x-62,105,'#e69832')+spring(67,x-7,115)+line(291,49,291,190,white,2,'3 5')+rect(x,54,15,121,white)+rect(x+15,99,85,32,'#f9cea1',14)+line(x+64,76,x+26,76,yellow,4)+path((x+38)+',66 '+(x+26)+',76 '+(x+38)+',86',yellow)+txt(200,216,'力 ＝ 硬さ × へこみ'),'へこみ '+fmt(d,2)+' cm　力 '+fmt(force*scale)+' N'];
   }}
 }}
];
function mount(lab,i){
 const el=$('#lab'+(i+1)+' .sim');
 el.innerHTML='<div class="screen"><svg role="img" viewBox="0 0 400 238" aria-label="'+el.parentNode.querySelector('h3').textContent+'"></svg><div class="read"></div></div><div class="control"><div class="buttons">'+lab.buttons.map(s=>'<button>'+s+'</button>').join('')+'</div>'+lab.ranges.map(([label,min,max,step,val])=>'<label><span class="track"><span>'+label+'</span><output></output></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>').join('')+'<button class="play">▶ 再生</button><span class="clock"></span><p></p></div>';
 let m=0,t=0,anim,run=false,model,since,started=false;
 const q=s=>el.querySelector(s),btns=[...el.querySelectorAll('.buttons button')],ranges=[...el.querySelectorAll('input')],play=q('.play');
 function show(){
  const [svg,message]=model.frame(t);
  q('svg').innerHTML=svg;q('.read').textContent=message;
  q('.clock').textContent=i===4?(t===lab.time?'つり合い':t===0?'押す前':'押し込み中'):t.toFixed(1)+' / '+lab.time+' 秒';
  play.textContent=run?'Ⅱ 一時停止':t===lab.time?'↻ もう一度':t?'▶ 続き':'▶ 再生';
 }
 function stop(){run=false;cancelAnimationFrame(anim)}
 function tick(now){
  t=Math.max(0,Math.min(lab.time,(now-since)/1000));if(t>=lab.time)stop();else anim=requestAnimationFrame(tick);show();
 }
 function go(){
  started=true;if(t>=lab.time)t=0;since=performance.now()-t*1000;run=true;anim=requestAnimationFrame(tick);show();
 }
 function setup(start){
  stop();t=0;
  btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===m));
  if(i===2)ranges[0].closest('label').hidden=m===0;
  const values=ranges.map((r,j)=>{
   let labName=lab.ranges[j][0],unit=lab.ranges[j][5];
   if(i===4&&j===1&&m){labName='押す力';unit=' N'}
   r.parentNode.querySelector('.track span').textContent=labName;
   r.parentNode.querySelector('output').textContent=r.value+unit;
   r.setAttribute('aria-label',labName);return +r.value;
  });
  model=lab.init(m,values);q('.control p').textContent=model.hint;
  if(start)go();else show();
 }
 btns.forEach((b,j)=>b.onclick=()=>{m=j;setup(true)});
 ranges.forEach(r=>r.oninput=()=>setup(true));
 play.onclick=()=>{if(run){stop();show()}else go()};
 setup(false);
 new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&!started&&!matchMedia('(prefers-reduced-motion: reduce)').matches)go();
  else if(!entry.isIntersecting&&run){stop();show()}
 },{threshold:.32}).observe(el);
}
labs.forEach(mount);
