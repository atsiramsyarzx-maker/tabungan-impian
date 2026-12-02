(function(){
  var KEY='tabungan-impian-v1', goals=[], img='';
  function load(){try{var r=localStorage.getItem(KEY);goals=r?JSON.parse(r):[]}catch(e){goals=[]}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(goals))}catch(e){alert('Penyimpanan penuh. Hapus catatan lama atau pakai gambar yang lebih kecil.')}}
  function rp(n){return 'Rp '+Math.round(n).toLocaleString('id-ID')}
  function num(s){return parseInt(String(s).replace(/\D/g,''),10)||0}
  function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML}
  function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function fmtDate(s){var p=s.split('-');return new Date(p[0],p[1]-1,p[2]).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}
  function saved(g){return g.deposits.reduce(function(a,d){return a+d.amount},0)}
  function money(el){el.addEventListener('input',function(){var n=num(el.value);el.value=n?n.toLocaleString('id-ID'):''})}

  var $=function(id){return document.getElementById(id)};
  money($('target'));
  $('openForm').onclick=function(){$('form').classList.remove('hide');$('name').focus()};
  $('cancel').onclick=reset;
  function reset(){$('form').reset();$('form').classList.add('hide');img='';$('prev').style.display='none';$('dropTxt').textContent='Ketuk untuk memilih gambar'}
  $('drop').onclick=function(){$('file').click()};
  $('file').onchange=function(e){
    var f=e.target.files[0];if(!f)return;
    var r=new FileReader();
    r.onload=function(){var im=new Image();im.onload=function(){
      var w=700,s=Math.min(1,w/im.width),c=document.createElement('canvas');
      c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      img=c.toDataURL('image/jpeg',.8);$('prev').src=img;$('prev').style.display='block';$('dropTxt').textContent='Gambar dipilih. Ketuk untuk ganti.';
    };im.src=r.result};r.readAsDataURL(f);
  };
  $('form').onsubmit=function(e){
    e.preventDefault();
    var t=num($('target').value);if(!t||!$('name').value.trim())return;
    goals.unshift({id:Date.now(),name:$('name').value.trim(),target:t,img:img,deposits:[]});
    save();reset();render();
  };

  function render(){
    var L=$('list');
    if(!goals.length){L.innerHTML='<div class="panel empty">Belum ada catatan. Tekan “Catatan baru” untuk mulai menabung.</div>';return}
    L.innerHTML=goals.map(function(g){
      var s=saved(g),p=Math.min(100,s/g.target*100),done=s>=g.target;
      var days=new Set(g.deposits.map(function(d){return d.date})).size;
      var est='';
      if(done){est=''}else if(days>0&&s>0){var perDay=s/days,left=Math.ceil((g.target-s)/perDay);est='Rata-rata menabung '+rp(perDay)+' per hari. Perkiraan sisa sekitar '+left+' hari lagi.'}
      else{est='Mulai tabung hari ini untuk melihat perkiraan waktunya.'}
      var hist=g.deposits.slice().sort(function(a,b){return a.date<b.date?1:-1}).map(function(d){
        return '<li><span>'+fmtDate(d.date)+'</span><span><b>'+rp(d.amount)+'</b> <button class="x" data-del="'+g.id+'|'+d.id+'" aria-label="Hapus tabungan">✕</button></span></li>'}).join('');
      return '<article class="panel goal">'+
        (g.img?'<img class="pic" src="'+g.img+'" alt="'+esc(g.name)+'">':'<div class="noimg"></div>')+
        '<div class="body"><h2>'+esc(g.name)+'</h2>'+
        '<div class="nums"><span>Terkumpul <b>'+rp(s)+'</b> dari '+rp(g.target)+'</span><span class="pct">'+Math.floor(p)+'%</span></div>'+
        '<div class="track"><div class="fill'+(done?' done':'')+'" style="width:'+p+'%"></div></div>'+
        (done?'<div class="win">Target tercapai! Saatnya beli '+esc(g.name)+'. <button class="btn ghost" data-party="'+g.id+'" style="padding:4px 10px;margin-left:6px">Rayakan lagi</button></div>':
        '<form class="add" data-add="'+g.id+'"><input type="text" inputmode="numeric" placeholder="Tabungan hari ini (Rp)" required><input type="date" value="'+today()+'" required><button class="btn gold">Tambah</button></form>'+
        '<p class="est">'+est+'</p>')+
        '<details><summary>Riwayat tabungan ('+g.deposits.length+')</summary><ul>'+(hist||'<li>Belum ada tabungan.</li>')+'</ul></details>'+
        '<div class="row" style="margin-top:14px"><button class="btn danger" data-rm="'+g.id+'">Hapus catatan</button></div>'+
        '</div></article>';
    }).join('');
    L.querySelectorAll('.add input[type=text]').forEach(money);
  }

  $('list').addEventListener('submit',function(e){
    var f=e.target.closest('[data-add]');if(!f)return;e.preventDefault();
    var id=+f.dataset.add,amt=num(f.querySelector('input[type=text]').value),date=f.querySelector('input[type=date]').value;
    if(!amt)return;
    var g=goals.find(function(x){return x.id===id});
    var before=saved(g);
    g.deposits.push({id:Date.now(),amount:amt,date:date});
    save();render();
    if(before<g.target&&saved(g)>=g.target)celebrate(g);
  });
  $('list').addEventListener('click',function(e){
    var pt=e.target.closest('[data-party]');
    if(pt){celebrate(goals.find(function(x){return x.id==pt.dataset.party}));return}
    var d=e.target.closest('[data-del]'),r=e.target.closest('[data-rm]');
    if(d){var p=d.dataset.del.split('|'),g=goals.find(function(x){return x.id==p[0]});
      g.deposits=g.deposits.filter(function(x){return x.id!=p[1]});save();render()}
    if(r&&confirm('Hapus catatan ini beserta semua tabungannya?')){goals=goals.filter(function(x){return x.id!=r.dataset.rm});save();render()}
  });

  /* Perayaan: pesan selamat + kertas terbang */
  var cv=$('confetti'),cx=cv.getContext('2d'),parts=[],raf=0,until=0;
  function fit(){cv.width=innerWidth;cv.height=innerHeight}
  addEventListener('resize',fit);fit();
  var COLORS=['#f2c14e','#1f7a5c','#ff6b57','#4cc7e0','#b58cf0','#ffffff'];
  function spawn(n){for(var i=0;i<n;i++)parts.push({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*.3,w:7+Math.random()*7,h:10+Math.random()*10,vx:-1.5+Math.random()*3,vy:2+Math.random()*3.5,r:Math.random()*6,vr:-.2+Math.random()*.4,c:COLORS[i%COLORS.length],t:Math.random()*6})}
  function tick(now){
    cx.clearRect(0,0,cv.width,cv.height);
    if(now<until&&parts.length<260)spawn(4);
    parts=parts.filter(function(p){return p.y<cv.height+30});
    parts.forEach(function(p){
      p.t+=.05;p.x+=p.vx+Math.sin(p.t)*1.2;p.y+=p.vy;p.r+=p.vr;
      cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.scale(1,Math.cos(p.t*2));
      cx.fillStyle=p.c;cx.fillRect(-p.w/2,-p.h/2,p.w,p.h);cx.restore();
    });
    if(parts.length||now<until)raf=requestAnimationFrame(tick);else{raf=0;cx.clearRect(0,0,cv.width,cv.height)}
  }
  function celebrate(g){
    $('cgText').textContent='Tabunganmu untuk '+g.name+' sudah cukup. Kamu berhasil mengumpulkan '+rp(g.target)+'!';
    $('congrats').classList.remove('hide');$('cgClose').focus();
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    until=performance.now()+5000;spawn(120);
    if(!raf)raf=requestAnimationFrame(tick);
  }
  $('cgClose').onclick=function(){$('congrats').classList.add('hide')};

  load();render();
})();
