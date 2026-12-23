// Logo: show the image only if logo.png loads, else keep the placeholder mark
(function(){
  var img=document.getElementById('logo'),fb=document.getElementById('logo-fallback');
  var t=new Image();
  t.onload=function(){img.src='assets/logo.svg';img.hidden=false;fb.style.display='none'};
  t.src='assets/logo.svg';
})();

// Products
var products=[
  {n:'Kiambu',o:'Kenya',d:'Blackcurrant, brown sugar, crisp finish.',p:14,t:'filter'},
  {n:'Huila',o:'Colombia',d:'Red apple, caramel, round body.',p:12,t:'filter'},
  {n:'Sidama',o:'Ethiopia',d:'Peach, jasmine, tea-like.',p:15,t:'filter'},
  {n:'House Blend',o:'Brazil + Guatemala',d:'Dark chocolate, hazelnut. Built for milk.',p:11,t:'espresso'},
  {n:'Night Shift',o:'Sumatra',d:'Cedar, cocoa, heavy and sweet.',p:13,t:'espresso'},
  {n:'Cortado Lot',o:'Honduras',d:'Toffee, orange peel, balanced.',p:12,t:'espresso'}
];
var grid=document.getElementById('grid'),count=0,cEl=document.getElementById('count');
function render(f){
  grid.innerHTML='';
  products.filter(function(x){return f==='all'||x.t===f}).forEach(function(x){
    var li=document.createElement('article');li.className='item';
    li.innerHTML='<div class="bag">'+esc(x.n)+'</div><h3>'+esc(x.n)+'</h3><p>'+esc(x.o)+'. '+esc(x.d)+'</p><div class="foot"><span class="price">$'+Number(x.p)+'</span><button class="btn">Add to basket</button></div>';
    li.querySelector('button').onclick=function(){count++;cEl.textContent=count};
    grid.appendChild(li);
  });
}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
fetch('/api/products').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(rows){
  if(rows.length)products=rows.map(function(x){return{n:x.name,o:x.origin,d:x.description,p:x.price,t:x.type}});
}).catch(function(){}).then(function(){render('all')});
document.querySelectorAll('.chip').forEach(function(c){
  c.onclick=function(){
    document.querySelectorAll('.chip').forEach(function(o){o.setAttribute('aria-pressed',o===c)});
    render(c.dataset.f);
  };
});

// Mobile menu
var menu=document.getElementById('menu'),links=document.getElementById('links');
menu.onclick=function(){var o=links.classList.toggle('open');menu.setAttribute('aria-expanded',o)};
links.onclick=function(e){if(e.target.tagName==='A'){links.classList.remove('open');menu.setAttribute('aria-expanded','false')}};

// Theme toggle (kept in memory only)
document.getElementById('theme').onclick=function(){
  var r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
  r.dataset.theme=dark?'light':'dark';
};

// Contact form validation
document.getElementById('form').onsubmit=function(e){
  e.preventDefault();
  var f=[['name','Enter your name.'],['email','Enter a valid email address.'],['msg','Write a message.']],ok=true;
  f.forEach(function(x){
    var el=document.getElementById(x[0]),v=el.value.trim(),bad=!v||(x[0]==='email'&&!/^\S+@\S+\.\S+$/.test(v));
    el.setAttribute('aria-invalid',bad);
    document.getElementById('e-'+x[0]).textContent=bad?x[1]:'';
    if(bad)ok=false;
  });
  var s=document.getElementById('status');
  if(!ok){s.textContent='';return}
  var form=this;s.textContent='Sending\u2026';
  fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    name:document.getElementById('name').value.trim(),
    email:document.getElementById('email').value.trim(),
    message:document.getElementById('msg').value.trim()})})
  .then(function(r){if(!r.ok)throw 0;s.textContent='Message sent. We\u2019ll reply within one working day.';form.reset()})
  .catch(function(){s.textContent='Could not send your message. Please try again.'});
};

// Site content + WhatsApp from the admin dashboard (the text in the HTML is the fallback)
var WA_FALLBACK = '917044087250';
(function () {
  var a = document.getElementById('wa');
  function show(n, msg) {
    if (!/^\d{8,15}$/.test(n || '')) return;
    a.href = 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg || 'Hi Fieldnote, I have a question.');
    a.hidden = false;
  }
  show(WA_FALLBACK, 'Hi Fieldnote, I have a question.');
  fetch('/api/settings').then(function (r) { return r.ok ? r.json() : {}; }).then(function (c) {
    if (c.text) Object.keys(c.text).forEach(function (k) {
      var el = document.querySelector('[data-k="' + k + '"]');
      if (el) el.textContent = c.text[k];
    });
    var t = c.text || {};
    if (t.footer_email) document.getElementById('footer-email').textContent = t.footer_email;
    show(c.whatsapp || WA_FALLBACK, t.whatsapp_message || 'Hi Fieldnote, I have a question.');
  }).catch(function () {});
})();