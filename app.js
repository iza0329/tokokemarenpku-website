// Konfigurasi dipertahankan dari ZIP sumber terbaru.
const WHATSAPP_NUMBER = '6282172700611';
const WHATSAPP_DISPLAY = '0821-7270-0611';
const PRICE_BY_SIZE = { medium: 25000, mini: 30000 };
const MINI_PIECES_PER_PACK = 10;
const FLAVORS = [
  { id:'pandan', name:'Pandan', description:'Aroma pandan yang khas', medium:'public/images/mediumpandan.webp', mini:'public/images/minipandan.webp' },
  { id:'durian', name:'Durian', description:'Pilihan untuk pencinta durian', medium:'public/images/mediumdurian.webp', mini:'public/images/minidurian.webp' },
  { id:'coklat', name:'Coklat', description:'Sentuhan coklat yang kaya', medium:'public/images/mediumcoklat.webp', mini:'public/images/minicoklat.webp' },
  { id:'labu', name:'Labu', description:'Cita rasa labu yang hangat', medium:'public/images/mediumlabu.webp', mini:'public/images/minilabu.webp' }
];
const $ = id => document.getElementById(id);
const rupiah = value => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(value);
const waUrl = message => `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ''}`;


document.querySelectorAll('[data-wa]').forEach(link => {
  link.href = waUrl();
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
});
$('year').textContent = new Date().getFullYear();

const productPhoto = (id, size) => FLAVORS.find(f => f.id === id)[size];
function productCard(flavor,size){
  const label = size === 'medium' ? 'Medium' : 'Mini · isi 10 buah';
  const price = rupiah(PRICE_BY_SIZE[size]);
  return `<article class="product-card">
    <div class="product-image"><img src="${productPhoto(flavor.id,size)}" alt="Bolu Kemojo ${flavor.name} ukuran ${size}" loading="lazy"><span class="product-tag">${size.toUpperCase()}</span></div>
    <div class="product-content"><h3>${flavor.name}</h3><p>${flavor.description}.</p>
      <div class="product-footer"><span class="product-price">${price}<small>${size === 'mini' ? 'per paket (10 buah)' : 'per bolu'}</small></span><button class="product-select" type="button" data-add-flavor="${flavor.id}" data-size="${size}">Pilih rasa ↗</button></div>
      <span class="product-size">Bolu Kemojo · ${label}</span>
    </div></article>`;
}
$('mediumProducts').innerHTML = FLAVORS.map(flavor => productCard(flavor,'medium')).join('');
$('miniProducts').innerHTML = FLAVORS.map(flavor => productCard(flavor,'mini')).join('');

const sizeName = size => size === 'medium' ? 'Medium' : 'Mini';
const unit = size => size === 'medium' ? 'bolu' : 'paket';
const cart = new Map();
function qty(){return Math.max(1,Math.min(99,Math.floor(Number($('pickQty').value)||1)));}
function orderItems(){return [...cart.values()];}
function totalFor(items){return items.reduce((sum,i)=>sum+PRICE_BY_SIZE[i.size]*i.quantity,0);}
function updateSummary(){
 const items=orderItems();
 $('cartCount').textContent=items.length+' pilihan';
 $('orderLines').innerHTML=items.length?items.map(i=>`<div class="compact-line"><div class="cart-product"><img class="cart-thumb" src="${productPhoto(i.id,i.size)}" alt="Bolu Kemojo ${i.name} ${sizeName(i.size)}" width="64" height="64"><div class="cart-product-text"><strong>${sizeName(i.size)} · ${i.name}</strong><small>${rupiah(PRICE_BY_SIZE[i.size])} / ${unit(i.size)}</small></div></div><div class="line-actions"><button type="button" data-key="${i.size}-${i.id}" data-delta="-1" aria-label="Kurangi ${sizeName(i.size)} ${i.name}" ${i.quantity===1?'disabled':''}>−</button><span>${i.quantity}</span><button type="button" data-key="${i.size}-${i.id}" data-delta="1" aria-label="Tambah ${sizeName(i.size)} ${i.name}" ${i.quantity===99?'disabled':''}>+</button><button type="button" data-key="${i.size}-${i.id}" data-remove aria-label="Hapus ${sizeName(i.size)} ${i.name}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/></svg></button></div></div>`).join(''):'<p class="compact-empty">Belum ada produk. Tambahkan pilihanmu di atas.</p>';
 $('estimatedTotal').textContent=rupiah(totalFor(items));
}
function updatePicker(){ $('qtyLabel').textContent='Jumlah'; $('pickQty').setAttribute('aria-label','Jumlah '+unit($('pickSize').value)); $('miniHint').hidden=$('pickSize').value!=='mini'; $('pickMinus').disabled=qty()<=1; $('pickPlus').disabled=qty()>=99; }
function addItem(size,id,count){const f=FLAVORS.find(f=>f.id===id);const key=size+'-'+id;const prev=cart.get(key)?.quantity||0;cart.set(key,{size,id,name:f.name,quantity:Math.min(99,prev+count)});updateSummary();$('formStatus').textContent=prev+count>99?'Maksimal 99 per pilihan.':`${sizeName(size)} ${f.name} ditambahkan.`;}
$('pickSize').addEventListener('change',updatePicker);
$('pickQty').addEventListener('input',updatePicker);
$('pickQty').addEventListener('change',()=>{$('pickQty').value=qty();updatePicker();});
for(const [id,step] of [['pickMinus',-1],['pickPlus',1]])$(id).addEventListener('click',()=>{$('pickQty').value=Math.max(1,Math.min(99,qty()+step));updatePicker();});
$('addItem').addEventListener('click',()=>{addItem($('pickSize').value,$('pickFlavor').value,qty());$('pickQty').value=1;updatePicker();});
$('orderLines').addEventListener('click',e=>{const b=e.target.closest('button[data-key]');if(!b)return;const key=b.dataset.key;const i=cart.get(key);if(!i)return;if(b.hasAttribute('data-remove'))cart.delete(key);else i.quantity=Math.max(1,Math.min(99,i.quantity+Number(b.dataset.delta)));updateSummary();$('formStatus').textContent='Daftar pesanan diperbarui.';const next=[...$('orderLines').querySelectorAll('button')].find(x=>x.dataset.key===key&&!x.disabled&&x.dataset.delta===b.dataset.delta);(next||$('addItem')).focus({preventScroll:true});});
function goToOrder(flavorId,size){addItem(size,flavorId,1);showToast(`Pilihan ${FLAVORS.find(f=>f.id===flavorId).name} · ${sizeName(size)} ditambahkan`);$('pesan').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
document.querySelectorAll('[data-add-flavor]').forEach(b=>b.addEventListener('click',()=>goToOrder(b.dataset.addFlavor,b.dataset.size)));
$('orderForm').addEventListener('submit',event=>{event.preventDefault();const name=$('customerName').value.trim();const items=orderItems();if(!name){$('customerName').focus();return;}if(!items.length){$('formStatus').textContent='Tambahkan minimal satu produk terlebih dahulu.';$('pickSize').focus();return;}const lines=['Halo Kemaren! Saya ingin memesan Bolu Kemojo.',`Nama: ${name}`,'Rincian pesanan:',...items.map(i=>`- ${sizeName(i.size)} ${i.name}: ${i.quantity} ${unit(i.size)}${i.size==='mini'?` (${i.quantity*MINI_PIECES_PER_PACK} buah kecil)`:''} — ${rupiah(i.quantity*PRICE_BY_SIZE[i.size])}`),`Estimasi total: ${rupiah(totalFor(items))}`,'Mohon konfirmasi ketersediaan, harga, dan pengiriman. Terima kasih!'];$('formStatus').textContent=`Pesanan disiapkan untuk WhatsApp ${WHATSAPP_DISPLAY}.`;window.location.assign(waUrl(lines.join('\n')));});
updatePicker();

// Navigasi mobile
const menuToggle = $('menuToggle');
const navLinks = $('navLinks');
function setMenu(open){
  menuToggle.setAttribute('aria-expanded',String(open));
  menuToggle.innerHTML = open ? 'Tutup <span>×</span>' : 'Menu <span>☰</span>';
  navLinks.classList.toggle('open',open);
}
menuToggle.addEventListener('click',() => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click',() => setMenu(false)));
document.addEventListener('click',event => {
  if(menuToggle.getAttribute('aria-expanded') === 'true' && !event.target.closest('.site-header')) setMenu(false);
});
document.addEventListener('keydown',event => {
  if(event.key === 'Escape') setMenu(false);
});

const floatingOrder = $('floatingOrder');
const backTop = $('backTop');
function updateScrollActions(){
  const y = window.scrollY;
  const formRect = $('orderForm').getBoundingClientRect();
  document.body.classList.toggle('checkout-in-view', formRect.top < innerHeight - 60 && formRect.bottom > 120);
  const showOrder = y > 520 && matchMedia('(max-width: 760px)').matches && $('pesan').getBoundingClientRect().top > window.innerHeight * .8;
  floatingOrder.classList.toggle('visible',showOrder);
  floatingOrder.hidden = !showOrder;
  backTop.classList.toggle('visible',y > 650);
}
window.addEventListener('scroll',updateScrollActions,{passive:true});
window.addEventListener('resize',updateScrollActions);
backTop.addEventListener('click',() => window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
updateSummary();
updateScrollActions();

// Studio interaction layer: local SVG icons, catalog filter, scroll state.
const paths = {
 arrow:'<path d="M7 17 17 7M7 7h10v10"/>', down:'<path d="M12 4v16m-6-6 6 6 6-6"/>', up:'<path d="M12 20V4m-6 6 6-6 6 6"/>',
 pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 heart:'<path d="M20.8 8.6c0 4.4-8.8 9.7-8.8 9.7S3.2 13 3.2 8.6a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z"/>',
 home:'<path d="m3 11 9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>',
 flower:'<path d="M12 12c-9-3-7-10-2-9 2 0 2 4 2 9 3-9 10-7 9-2 0 2-4 2-9 2 9 3 7 10 2 9-2 0-2-4-2-9-3 9-10 7-9 2 0-2 4-2 9-2Z"/>',
 chat:'<path d="M20 11.5a8 8 0 0 1-8 8 8 8 0 0 1-3.6-.9L4 20l1.4-4.4A8 8 0 1 1 20 11.5Z"/><path d="M8 8c0 4 4 8 8 8l1-2-3-1-1 1-3-3 1-1-1-3Z"/>',
 bag:'<rect x="4" y="7" width="16" height="14" rx="3"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
 tiktok:'<path d="M14 3v12a5 5 0 1 1-5-5h1m4-7c0 4 3 6 6 6"/>',
 box:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 10h18M10 5v5"/>'
};
function svgIcon(name){return `<svg class="studio-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.arrow}</svg>`;}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svgIcon(el.dataset.icon));
document.querySelectorAll('.benefit-icon').forEach((el,i)=>el.innerHTML=svgIcon(['flower','home','heart'][i]));
document.querySelectorAll('.location-pin').forEach(el=>el.innerHTML=svgIcon('pin'));
document.querySelectorAll('.note-star').forEach(el=>el.innerHTML=svgIcon('flower'));
document.querySelectorAll('.footer-socials i').forEach(el=>el.outerHTML=svgIcon(el.className.includes('instagram')?'instagram':'tiktok'));
backTop.innerHTML=svgIcon('up');
document.querySelectorAll('.button,.product-select,.review-button,.text-button,.light-link,.floating-order').forEach(el=>{const txt=el.textContent.trim();if(!/[↗↓]$/.test(txt))return;el.innerHTML=txt.slice(0,-1).trim()+' '+svgIcon(txt.endsWith('↓')?'down':el.hasAttribute('data-wa')||txt.includes('WhatsApp')?'chat':txt.includes('lokasi')?'pin':txt.includes('Pesan')?'bag':'arrow');});
let toastTimer;function showToast(message){const el=document.querySelector('.selection-toast');el.textContent=message;el.classList.add('shown');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('shown'),2800);}
const filters=document.querySelectorAll('[data-filter]');
filters.forEach(btn=>btn.addEventListener('click',()=>{const mode=btn.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));for(const size of ['medium','mini']){const grid=$(size+'Products');const hide=mode!=='all'&&mode!==size;grid.hidden=hide;grid.previousElementSibling.hidden=hide;}}));
const navSections=[...document.querySelectorAll('main section[id]')];
function studioScroll(){const max=document.documentElement.scrollHeight-innerHeight;document.querySelector('.reading-progress').style.width=(max>0?100*scrollY/max:0)+'%';let active=navSections[0];navSections.forEach(s=>{if(s.getBoundingClientRect().top<=140)active=s;});navLinks.querySelectorAll('a:not(.button)').forEach(a=>{if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
window.addEventListener('scroll',studioScroll,{passive:true});window.addEventListener('resize',studioScroll);studioScroll();
// Layers: replayable entrance motion, scroll-linked depth and gentle pointer feedback.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const selector='main h1,main h2,main h3,main p,main .eyebrow,main .button,main .text-button,.hero-note,.hero-seal,.photo-stack,.hero-caption,.trust-strip > div,.section-top,.catalog-filter,.size-intro,.product-card,.benefit-grid article,.benefit-icon,.story-photo,.review-card,.reviews-footer,.faq-list details,.order-form,.quantity-control,.order-summary,.location-card,.location-pin,.contact-banner,.footer-main > div,.footer-socials a';
const elements=[...document.querySelectorAll(selector)];
const animateIn=(el)=>{if(reduce.matches||!el.animate)return; if(el.closest(".product-card,#orderForm"))return; const i=Array.from(el.parentElement.children).indexOf(el); const isCard=el.matches('article,.product-card,.photo-stack,.order-form,.contact-banner'); const icon=el.matches('.hero-seal,.benefit-icon,.location-pin'); el.animate([{opacity:el.matches(".product-card")?.96:.85,translate:`${el.matches(".product-card")?0:isCard?(i%2?8:-8):0}px ${el.matches(".product-card")?5:isCard?12:6}px`,scale:icon?.92:1},{opacity:1,translate:'0 0',scale:1}],{duration:el.matches(".product-card")?350:isCard?500:380,delay:Math.min(i*25,100),easing:'cubic-bezier(.2,.75,.25,1)'});};
if('IntersectionObserver' in window){const seen=new WeakMap();const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting&&!seen.get(e.target))animateIn(e.target);seen.set(e.target,e.isIntersecting);}},{threshold:.08});elements.forEach(e=>io.observe(e));}
let frame=0; const depth=[...document.querySelectorAll('.photo-stack,.story-photo,.hero-seal')];function scrollDepth(){frame=0;for(const el of depth){const r=el.getBoundingClientRect();const shift=reduce.matches?0:Math.max(-9,Math.min(9,(innerHeight/2-r.top-r.height/2)*.025));el.style.setProperty('--scroll-depth',shift+'px');}}window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(scrollDepth)},{passive:true});scrollDepth();
const ticker=document.querySelector('.ticker-toggle');const announcement=document.querySelector('.announcement');ticker.addEventListener('click',()=>{const paused=announcement.classList.toggle('ticker-paused');ticker.setAttribute('aria-pressed',String(paused));ticker.setAttribute('aria-label',paused?'Lanjutkan teks berjalan':'Jeda teks berjalan');ticker.textContent=paused?'▶':'Ⅱ';});
reduce.addEventListener('change',()=>{if(reduce.matches)document.getAnimations().forEach(a=>a.cancel());scrollDepth();});

// Measure ticker travel rather than clipping the message on narrow screens.
const tickerViewport=document.querySelector('.ticker-viewport');
const tickerTrack=document.querySelector('.ticker-track');
function fitTicker(){tickerTrack.style.setProperty('--ticker-distance',`${tickerViewport.clientWidth-tickerTrack.scrollWidth}px`);}
fitTicker();window.addEventListener('resize',fitTicker);if(document.fonts)document.fonts.ready.then(fitTicker);
if('ResizeObserver' in window)new ResizeObserver(fitTicker).observe(tickerViewport);
