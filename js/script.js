const GHS = n => new Intl.NumberFormat('en-GH',{style:'currency',currency:'GHS',maximumFractionDigits:0}).format(n);
const prices = { dlx:650, st:420, fm:900 };

// slider
(function(){
  const slides = Array.from(document.querySelectorAll('.slide'));
  let i=0; setInterval(()=>{ slides[i].classList.remove('active'); i=(i+1)%slides.length; slides[i].classList.add('active'); }, 5500);
})();

// booking modal
const modal = document.getElementById('book-modal');
document.getElementById('open-book').addEventListener('click', e=>{ e.preventDefault(); modal.classList.add('open'); });
document.getElementById('close-book').addEventListener('click', ()=> modal.classList.remove('open'));
modal.addEventListener('click', e=>{ if(e.target===modal) modal.classList.remove('open'); });
document.querySelectorAll('.book').forEach(b=> b.addEventListener('click', e=>{ e.preventDefault(); modal.classList.add('open'); }));

// form estimate
const form = document.getElementById('book-form');
const sumN = document.getElementById('sum-nights');
const sumT = document.getElementById('sum-total');
function nights(a,b){ if(!a||!b) return 1; const A=new Date(a), B=new Date(b); return Math.max(1, Math.round((B-A)/(1000*60*60*24))); }
function updateEstimate(){
  const data = Object.fromEntries(new FormData(form));
  const n = nights(data.in, data.out);
  sumN.textContent = `Nights: ${n}`;
  const room = (data.room || 'dlx'); const price = prices[room] || 0;
  sumT.textContent = `Estimated Total: ${GHS(n*price)}`;
}
['input','change'].forEach(ev=> form.addEventListener(ev, updateEstimate));
updateEstimate();

form.addEventListener('submit', e=>{
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  alert('Reservation submitted! Our team will contact you shortly.');
  form.reset(); updateEstimate(); modal.classList.remove('open');
});

// footer year
document.getElementById('year').textContent = new Date().getFullYear();
