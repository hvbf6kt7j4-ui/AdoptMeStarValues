var seen={};pets=pets.filter(function(p){return seen[p.n]?false:(seen[p.n]=true)});
var a1=Array(9).fill(null),a2=Array(9).fill(null),cs=1,ci=0,md={f:0,r:0,n:0,m:0},curRty='All';
var imgCache=JSON.parse(localStorage.getItem('am_imgs4')||'{}');
var wish=JSON.parse(localStorage.getItem('am_wish')||'[]');
var badgeUrls={
  f:'https://telegra.ph',
  r:'https://telegra.ph',
  n:'https://telegra.ph',
  m:'https://telegra.ph'
};

function trackChanges(){
  var oldSnap=JSON.parse(localStorage.getItem('am_snap3')||'null');
  var log=JSON.parse(localStorage.getItem('am_chg3')||'[]');
  var curSnap={},today=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  var newEdits=[];
  var labels={np:'No Potion',r:'Ride',f:'Fly',fr:'Fly Ride',nnp:'Neon',nfr:'NFR',mnp:'Mega',mfr:'MFR'};
  pets.forEach(function(p){
    curSnap[p.n]={};
    for(var k in labels){
      if(p[k]!==undefined){
        curSnap[p.n][k]=p[k];
        if(oldSnap&&oldSnap[p.n]&&oldSnap[p.n][k]!==undefined&&oldSnap[p.n][k]!==p[k]){
          var diff=Number((p[k]-oldSnap[p.n][k]).toFixed(2));
          var fullName=p.n+' ('+labels[k]+')';
          log=log.filter(function(item){return item.n!==fullName});
          newEdits.push({n:fullName,imgN:p.n,oldV:oldSnap[p.n][k],newV:p[k],diff:diff,date:today});
        }
      }
    }
  });
  if(newEdits.length){
    log=newEdits.concat(log).slice(0,50);
    localStorage.setItem('am_chg3',JSON.stringify(log));
    localStorage.setItem('am_chg_d3',today);
  }
  localStorage.setItem('am_snap3',JSON.stringify(curSnap));
}

function renderChanges(){
  var box=document.getElementById('chgList'),log=JSON.parse(localStorage.getItem('am_chg3')||'[]');
  var d=localStorage.getItem('am_chg_d3');
  document.getElementById('chgDate').innerText=d?('Last updated: '+d):'Waiting for first value edit...';
  box.innerHTML='';
  if(!log.length){box.innerHTML='<div style="text-align:center;opacity:.65;padding:18px;font-size:13px">Change any number in pets.js and reload the page — it will appear here automatically!</div>';return}
  log.forEach(function(it){
    var row=document.createElement('div');row.className='chg-row';
    var up=it.diff>0,sign=up?'+':'';
    row.innerHTML='<div class="chg-left"><img><div><b>'+it.n+'</b><div style="font-size:11px;opacity:.75">'+it.oldV+' → '+it.newV+' • '+it.date+'</div></div></div>'+
    '<div class="chg-badge '+(up?'chg-up':'chg-dn')+'">'+sign+it.diff+'</div>';
    loadWikiImg(it.imgN||it.n,row.querySelector('img'));
    box.appendChild(row);
  });
}

function mTog(){document.getElementById('menu').classList.toggle('open')}
function openM(id){document.getElementById(id).style.display='flex'}
function closeM(id){document.getElementById(id).style.display='none'}
function go(p){document.querySelectorAll('.page').forEach(function(e){e.classList.remove('act')});document.getElementById('p-'+p).classList.add('act');mTog();if(p=='wish')renderWish();if(p=='chg')renderChanges()}
function setTheme(t){document.body.className=t;localStorage.setItem('am_th',t);mTog()}
if(localStorage.getItem('am_th'))document.body.className=localStorage.getItem('am_th');

function updWishCnt(){document.getElementById('wCnt').innerText=wish.length?'('+wish.length+')':''}

function toggleWish(e,p,curV,btn){
  e.stopPropagation();
  var key=p.n+'_'+md.f+md.r+md.n+md.m;
  var idx=wish.findIndex(function(x){return x.k===key});
  if(idx!==-1){wish.splice(idx,1);btn.classList.remove('on')}
  else{wish.push({k:key,n:p.n,v:curV,m:{f:md.f,r:md.r,n:md.n,m:md.m}});btn.classList.remove('on');void btn.offsetWidth;btn.classList.add('on')}
  localStorage.setItem('am_wish',JSON.stringify(wish));
  updWishCnt();
}

function getBadgesHtml(m){
  return (m.m?'<img src="'+badgeUrls.m+'">':'')+
         (m.n?'<img src="'+badgeUrls.n+'">':'')+
         (m.f?'<img src="'+badgeUrls.f+'">':'')+
         (m.r?'<img src="'+badgeUrls.r+'">':'');
}

function renderWish(){
  var g=document.getElementById('wGrid'),tot=0;g.innerHTML='';
  if(!wish.length){g.innerHTML='<div style="grid-column:1/-1;text-align:center;opacity:.6;padding:20px;font-size:13px">Your wishlist is empty. Tap ♥ on any pet!</div>';document.getElementById('wTot').innerText='0';return}
  wish.forEach(function(it,idx){
    tot+=it.v;
    var d=document.createElement('div');d.className='slot';
    d.innerHTML='<div class="hrt on">♥</div><img class="pimg"><b>'+it.n+'</b><span style="color:var(--a)">'+it.v+'</span><div class="badges">'+getBadgesHtml(it.m)+'</div>';
    loadWikiImg(it.n,d.querySelector('.pimg'));
    d.querySelector('.hrt').onclick=function(e){e.stopPropagation();wish.splice(idx,1);localStorage.setItem('am_wish',JSON.stringify(wish));updWishCnt();renderWish()};
    g.appendChild(d);
  });
  document.getElementById('wTot').innerText=Number(tot.toFixed(2));
}

function loadWikiImg(name,el){
  el.style.display='none';el.referrerPolicy='no-referrer';
  el.onerror=function(){el.style.display='none'};
  if(imgCache[name]){el.src=imgCache[name];el.style.display='block';return}
  var domain='adoptme'+'.fandom'+'.com';
  var file='File:'+name.replace(/ /g,'_')+'.png';
  var u='https:/'+'/'+domain+'/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url&titles='+encodeURIComponent(file);
  fetch(u).then(function(r){return r.json()}).then(function(d){
    var pages=d.query.pages;
    for(var id in pages){
      if(pages[id].imageinfo&&pages[id].imageinfo[0]){
        imgCache[name]=pages[id].imageinfo[0].url;
        localStorage.setItem('am_imgs4',JSON.stringify(imgCache));
        el.src=imgCache[name];el.style.display='block';break;
      }
    }
  });
}

function flyPet(cardEl,name,onDone){
  var target=document.getElementById('g'+cs).children[ci];
  if(!cardEl||!target){onDone();return}
  var r1=cardEl.getBoundingClientRect(),r2=target.getBoundingClientRect();
  var flyer=document.createElement('div');
  flyer.style.cssText='position:fixed;z-index:999;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:16px;background:var(--c);border:2px solid var(--a);box-shadow:0 12px 30px var(--glow);font-size:10px;font-weight:bold;color:var(--a);transition:all .42s cubic-bezier(.22,1,.36,1)';
  flyer.style.left=r1.left+'px';flyer.style.top=r1.top+'px';flyer.style.width=r1.width+'px';flyer.style.height=r1.height+'px';
  var im=cardEl.querySelector('img');
  if(im&&im.src&&im.style.display!=='none'){var cIm=im.cloneNode();cIm.style.cssText='width:42px;height:42px;object-fit:contain';flyer.appendChild(cIm)}
  else{flyer.innerText=name}
  document.body.appendChild(flyer);
  requestAnimationFrame(function(){flyer.style.left=r2.left+'px';flyer.style.top=r2.top+'px';flyer.style.width=r2.width+'px';flyer.style.height=r2.height+'px';flyer.style.transform='scale(1.08)'});
  setTimeout(function(){flyer.remove();onDone()},420);
}

function calcVal(p){
  if(p.np===undefined)return p.v||0;
  if(md.m)return(md.f||md.r)?p.mfr:p.mnp;
  if(md.n)return(md.f||md.r)?p.nfr:p.nnp;
  if(md.f&&md.r)return p.fr;
  if(md.f)return p.f;
  if(md.r)return p.r;
  return p.np;
}

function tMod(k){if(k=='n'&&!md.n)md.m=0;if(k=='m'&&!md.m)md.n=0;md[k]=md[k]?0:1;['f','r','n','m'].forEach(function(x){document.getElementById('b'+x).className='mbtn'+(md[x]?' act':'')});renderPets()}
function setRty(r,el){curRty=r;document.querySelectorAll('.tab').forEach(function(t){t.classList.remove('act')});el.classList.add('act');renderPets()}

function draw(){
  [a1,a2].forEach(function(arr,s){
    var g=document.getElementById('g'+(s+1));g.innerHTML='';
    arr.forEach(function(it,i){
      var d=document.createElement('div');d.className='slot';
      if(it){
        d.innerHTML='<img class="pimg"><b>'+it.n+'</b><span style="color:var(--a)">'+it.v+'</span><div class="badges">'+getBadgesHtml(it.m)+'</div>';
        loadWikiImg(it.n,d.querySelector('.pimg'));
        d.onclick=function(){arr[i]=null;draw()};
      }else{
        d.innerHTML='<b style="font-size:22px;color:var(--a)">+</b>';
        d.onclick=function(){cs=s+1;ci=i;md={f:0,r:0,n:0,m:0};['f','r','n','m'].forEach(function(x){document.getElementById('b'+x).className='mbtn'});document.getElementById('pSearch').value='';renderPets();openM('petMod')};
      }
      g.appendChild(d);
    });
  });
  var t1=a1.reduce(function(s,x){return s+(x?x.v:0)},0),t2=a2.reduce(function(s,x){return s+(x?x.v:0)},0);
  document.getElementById('s1').innerText=Number(t1.toFixed(2));document.getElementById('s2').innerText=Number(t2.toFixed(2));
  var st=document.getElementById('stat'),df=Number((t2-t1).toFixed(2));
  st.innerText=Math.abs(df)<=0.05?'FAIR':(df>0?'WIN +'+df:'LOSE '+df);
  st.style.color=Math.abs(df)<=0.05?'var(--a)':(df>0?'#69f0ae':'#ff5252');
}

function renderPets(){
  var pl=document.getElementById('pList'),q=document.getElementById('pSearch').value.toLowerCase();pl.innerHTML='';
  var list=pets.filter(function(p){return(curRty=='All'||p.rty==curRty)&&p.n.toLowerCase().indexOf(q)!==-1});
  var total=Math.max(100,list.length);
  for(var i=0;i<total;i++)(function(idx){
    var c=document.createElement('div');c.className='card';
    if(list[idx]){
      var p=list[idx],curV=calcVal(p);
      var key=p.n+'_'+md.f+md.r+md.n+md.m;
      var isOn=wish.some(function(x){return x.k===key});
      c.innerHTML='<div class="hrt'+(isOn?' on':'')+'">♥</div><img><b>'+p.n+'</b><span style="color:var(--a)">'+curV+'</span>';
      loadWikiImg(p.n,c.querySelector('img'));
      c.querySelector('.hrt').onclick=function(e){toggleWish(e,p,curV,this)};
      c.onclick=function(){
        var o={n:p.n,v:curV,m:{f:md.f,r:md.r,n:md.n,m:md.m}};
        closeM('petMod');
flyPet(c,p.n,function(){if(cs==1)a1[ci]=o;else a2[ci]=o;draw()});
};
}else{c.style.opacity='.4';c.innerText='#'+(idx+1)}
pl.appendChild(c);
})(i);
}
trackChanges();updWishCnt();draw();
