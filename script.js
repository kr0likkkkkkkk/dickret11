// Фон: картинка повторяется по вертикали, каждый второй кусок отражён
(function(){
 const layer=document.createElement('div');layer.id='bg';document.body.prepend(layer);
 const RATIO=493/740; // высота/ширина bg.jpg
 function fill(){
  const w=document.documentElement.clientWidth, h=Math.ceil(w*RATIO);
  const H=Math.max(document.body.getBoundingClientRect().height,window.innerHeight)+120;
  const k=Math.ceil(H/h);
  layer.style.height=H+'px';
  if(layer.children.length===k&&layer.firstChild.style.height===h+'px')return;
  layer.innerHTML='';
  for(let i=0;i<k;i++){
   const d=document.createElement('div');
   d.style.height=h+'px';d.style.backgroundImage='url(bg.jpg)';
   if(i%2)d.className='flip';
   layer.appendChild(d);
  }
 }
 fill();
 addEventListener('resize',fill);
 new ResizeObserver(fill).observe(document.body);
})();

const EX={
 a:[[8,1,4,8,9],[14,11,5,8,12],[14,2,10,11,14],[13,1,8,3,9],[8,3,1,2,3]],
 b:[[11,9,10,15,1],[17,12,13,18,8],[9,8,15,12,11],[6,11,13,16,6],[12,14,14,10,9]],
 c:[[10,3,3,5,4],[5,6,3,4,6],[10,7,6,6,10],[8,9,1,11,6],[11,12,8,8,2]]
};
const E=1e-9, $=id=>document.getElementById(id);
const nSel=$('n');
for(let k=2;k<=10;k++){const o=document.createElement('option');o.value=k;o.textContent=k;nSel.appendChild(o)}
nSel.value=5;

function buildGrid(M){
 const n=+nSel.value;
 let h='<tr><th></th>';
 for(let j=0;j<n;j++)h+='<th>р'+(j+1)+'</th>';
 h+='</tr>';
 for(let i=0;i<n;i++){
  h+='<tr><th>'+(i+1)+'</th>';
  for(let j=0;j<n;j++)h+='<td><input type="number" step="any" inputmode="decimal" aria-label="Строка '+(i+1)+', столбец '+(j+1)+'" value="'+(M&&M[i]&&M[i][j]!==undefined?M[i][j]:'')+'"></td>';
  h+='</tr>';
 }
 $('grid').innerHTML=h;
}
function load(M){nSel.value=M.length;buildGrid(M)}
function readGrid(){
 const n=+nSel.value, ins=$('grid').querySelectorAll('input'), C=[];
 for(let i=0;i<n;i++){C.push([]);for(let j=0;j<n;j++){
  const s=ins[i*n+j].value.trim();
  if(s===''||isNaN(+s))return null;
  C[i].push(+s);
 }}
 return C;
}
nSel.onchange=()=>buildGrid();
$('ex1').onclick=()=>load(EX.a);
$('ex2').onclick=()=>load(EX.b);
$('ex3').onclick=()=>load(EX.c);
$('rnd').onclick=()=>{const n=+nSel.value;load(Array.from({length:n},()=>Array.from({length:n},()=>1+Math.floor(Math.random()*20))))};
$('clr').onclick=()=>{buildGrid();$('out').innerHTML='';$('err').textContent=''};
$('solve').onclick=()=>{
 const C=readGrid();
 if(!C){$('err').textContent='Заполните все клетки числами.';return}
 $('err').textContent='';
 try{render(solve(C),C)}catch(e){$('err').textContent='Не удалось решить: '+e.message}
};

const fmt=v=>String(Number(v.toFixed(6)));

function solve(C){
 const n=C.length, W=C.map(r=>r.slice()), U=Array(n).fill(-1), log=[];
 let primes=new Set(), plus=Array(n).fill(false);

 function snap(title,text,side,hit){
  let h='<div class="step"><h3>'+title+'</h3><p>'+text+'</p><div class="scroll"><table class="m st">';
  h+='<tr><td class="hd"></td>';
  for(let j=0;j<n;j++)h+='<td class="pm">'+(plus[j]?'+':'')+'</td>';
  h+='<td class="hd"></td>'+(side?'<td class="sd">a<sub>i</sub></td><td class="sd">a<sub>i</sub>−b<sub>i</sub></td>':'')+'</tr>';
  for(let i=0;i<n;i++){
   h+='<tr><td class="hd"></td>';
   for(let j=0;j<n;j++){
    let c=fmt(W[i][j]);
    if(U[i]===j)c='<span class="u">'+c+'</span>';
    else if(primes.has(i+','+j))c='<span class="pr">'+c+'′</span>';
    h+='<td class="'+(plus[j]?'pl':'')+'">'+c+'</td>';
   }
   h+='<td class="hd"></td>';
   if(side)h+=side[i]?'<td class="sd">'+fmt(side[i].a)+'</td><td class="sd">'+fmt(side[i].d)+'</td>':'<td class="sd"></td><td class="sd"></td>';
   h+='</tr>';
  }
  log.push(h+'</table></div></div>');
 }
 const counts=()=>{const c=Array(n).fill(0);U.forEach(u=>{if(u>=0)c[u]++});return c};

 // предварительный этап
 const cand=W.map(r=>{const m=Math.min(...r);return r.map((v,j)=>Math.abs(v-m)<E?j:-1).filter(j=>j>=0)});
 const used=Array(n).fill(0);
 cand.forEach((c,i)=>{if(c.length===1){U[i]=c[0];used[c[0]]++}});
 cand.forEach((c,i)=>{if(c.length>1){
  let j=c.slice().sort((x,y)=>used[x]-used[y])[0];U[i]=j;used[j]++}});
 snap('Предварительный этап','В каждой строке подчёркнут минимальный элемент. Строки с одним минимумом обработаны первыми, в остальных подчёркивания расставлены так, чтобы столбцы совпадали реже.');

 let outer=0;
 while(counts().some(c=>c!==1)){
  if(++outer>300)throw new Error('слишком много итераций');
  primes=new Set();
  let cnt=counts();
  plus=cnt.map(c=>c>1);
  let inner=0;
  while(true){
   if(++inner>300)throw new Error('слишком много шагов');
   // шаг 2
   const side=Array(n).fill(null);
   let th=Infinity, rs=[];
   for(let i=0;i<n;i++){
    if(!plus[U[i]])continue;
    let a=Infinity;
    for(let j=0;j<n;j++)if(!plus[j]&&W[i][j]<a)a=W[i][j];
    const d=a-W[i][U[i]];
    side[i]={a,d};
    if(d<th-E){th=d;rs=[i]}else if(Math.abs(d-th)<E)rs.push(i);
   }
   const plusList=plus.map((p,j)=>p?j+1:0).filter(x=>x).join(', ');
   snap(inner===1?'Шаги 1–2':'Шаг 2',
    'Отмечены «+» столбцы: '+plusList+'. Для строк с подчёркнутым элементом в «+»-столбце считаем a<sub>i</sub>−b<sub>i</sub>. Минимум θ = '+fmt(th)+', достигается в строке '+rs.map(r=>r+1).join(', ')+'.',side);
   // шаг 3
   for(let j=0;j<n;j++)if(plus[j])for(let i=0;i<n;i++)W[i][j]+=th;
   for(const r of rs){
    const a=side[r].a;
    for(let j=0;j<n;j++)if(!plus[j]&&Math.abs(W[r][j]-a)<E){primes.add(r+','+j);break}
   }
   snap('Шаг 3','Элементы «+»-столбцов увеличены на θ = '+fmt(th)+'. Элемент a<sub>r</sub> отмечен штрихом.');
   // шаг 4
   let only=-1;
   for(let j=0;j<n;j++){
    const hu=U.includes(j), hp=[...primes].some(p=>+p.split(',')[1]===j);
    if(hp&&hu)plus[j]=true;
    if(hp&&!hu&&only<0)only=j;
   }
   if(only>=0){
    let j=only, chain=[];
    for(let g=0;g<n+2;g++){
     const p=[...primes].find(p=>+p.split(',')[1]===j);
     if(!p)break;
     const i=+p.split(',')[0];
     primes.delete(p);
     const k=U[i];U[i]=j;
     chain.push('строка '+(i+1)+': подчёркивание перенесено из столбца '+(k+1)+' в столбец '+(j+1));
     if(U.includes(k))break;
     j=k;
    }
    snap('Шаги 4–6','Столбец '+(only+1)+' содержит только штрихованный элемент. Подчёркиваем его и снимаем штрих; прежнее подчёркивание в той же строке убираем ('+chain.join('; ')+').');
    break;
   }
   snap('Шаг 4','Столбцы с подчёркнутым и штрихованным элементами отмечены «+». Столбца только со штрихованным элементом нет, возвращаемся к шагу 2.');
  }
  primes=new Set();plus=Array(n).fill(false);
  const ok=counts().every(c=>c===1);
  snap('Шаг 7',ok?'В каждом столбце есть подчёркнутый элемент. Алгоритм закончен.':'Остались столбцы без подчёркнутых элементов. Убираем все пометки, кроме подчёркиваний, и переходим к шагу 1.');
 }
 const pairs=U.map((j,i)=>({i,j,c:C[i][j]}));
 return{pairs,total:pairs.reduce((s,p)=>s+p.c,0),log};
}

function render(R,C){
 const n=C.length;
 let h='<div class="panel res"><h2>Оптимальный план назначений</h2><p class="big">f = '+R.pairs.map(p=>fmt(p.c)).join(' + ')+' = '+fmt(R.total)+'</p>';
 h+='<p>'+R.pairs.map(p=>'работник '+(p.i+1)+' → работа '+(p.j+1)+' <span style="color:var(--mut)">('+fmt(p.c)+')</span>').join('<br>')+'</p>';
 h+='<div class="scroll"><table class="m st"><tr><td class="hd"></td>';
 for(let j=0;j<n;j++)h+='<td class="hd">р'+(j+1)+'</td>';
 h+='</tr>';
 for(let i=0;i<n;i++){
  h+='<tr><td class="hd">'+(i+1)+'</td>';
  for(let j=0;j<n;j++)h+='<td class="'+(R.pairs[i].j===j?'hit':'')+'">'+fmt(C[i][j])+'</td>';
  h+='</tr>';
 }
 h+='</table></div></div><h2 class="s">Ход решения</h2>'+R.log.join('');
 $('out').innerHTML=h;
 $('out').scrollIntoView({behavior:'smooth',block:'start'});
}
buildGrid(EX.a);
