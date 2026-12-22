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
    li.innerHTML='<div class="bag">'+x.n+'</div><h3>'+x.n+'</h3><p>'+x.o+'. '+x.d+'</p><div class="foot"><span class="price">$'+x.p+'</span><button class="btn">Add to basket</button></div>';
    li.querySelector('button').onclick=function(){count++;cEl.textContent=count};
    grid.appendChild(li);
  });
}
render('all');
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
  if(ok){s.textContent='Message sent. We\u2019ll reply within one working day.';this.reset()}else{s.textContent=''}
};
