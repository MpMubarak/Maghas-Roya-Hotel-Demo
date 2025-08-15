// Fake data + helpers
const GHS = n => new Intl.NumberFormat('en-GH',{style:'currency',currency:'GHS',maximumFractionDigits:0}).format(n);
const rooms = {
  dlx:{ name:'Deluxe King Room', price:650 },
  st: { name:'Standard Twin Room', price:420 },
  fm: { name:'Family Suite', price:900 }
};
let reservations = [
  { id:'RSV-24001', guest:'Ama Mensah', phone:'0240000001', email:'ama@example.com', room:'dlx', in:'2025-08-20', out:'2025-08-22', nights:2, total:1300, status:'Booked', paid:false },
  { id:'RSV-24002', guest:'Kwame Asare', phone:'0240000002', email:'kwame@example.com', room:'st',  in:'2025-08-18', out:'2025-08-19', nights:1, total:420, status:'Checked‑in', paid:true },
];

// Login → show dashboard (demo only)
document.getElementById('login-form').addEventListener('submit', e=>{
  e.preventDefault();
  document.getElementById('login').hidden = true;
  document.getElementById('dashboard').hidden = false;
  renderAll();
});

// Tabs
document.querySelectorAll('.tab').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.tab').forEach(x=> x.classList.remove('active'));
    btn.classList.add('active');
    const name = btn.dataset.tab;
    document.querySelectorAll('.tabview').forEach(v=> v.hidden = true);
    document.getElementById('tab-'+name).hidden = false;
  });
});

// Renderers
const resvBody = document.getElementById('resv-body');
const payBody = document.getElementById('pay-body');
const roomList = document.getElementById('room-list');

function renderKPIs(){
  const total = reservations.length;
  const inCount = reservations.filter(r=> r.status==='Checked‑in').length;
  const rev = reservations.filter(r=> r.paid).reduce((s,r)=> s + r.total, 0);
  const occ = Math.round((inCount/Math.max(1,total))*100);
  document.getElementById('k-book').textContent = total;
  document.getElementById('k-in').textContent = inCount;
  document.getElementById('k-rev').textContent = GHS(rev);
  document.getElementById('k-occ').textContent = occ+'%';
  document.getElementById('rep-rev').textContent = GHS(rev);
  document.getElementById('rep-occ').textContent = occ+'%';
  document.getElementById('rep-book').textContent = total;
  document.getElementById('rep-in').textContent = inCount;

  const map = { dlx:0, st:0, fm:0 };
  reservations.forEach(r=>{ if(r.paid) map[r.room]+=r.total; });
  const bars = document.getElementById('bars'); bars.innerHTML='';
  Object.keys(rooms).forEach(k=>{
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div style="display:flex;justify-content:space-between"><span>${rooms[k].name}</span><span>${GHS(map[k])}</span></div>`;
    const bar = document.createElement('div'); bar.className='bar';
    const inner = document.createElement('div'); inner.style.width = Math.min(100,(map[k]/5000)*100)+'%';
    bar.appendChild(inner); bars.appendChild(wrap); bars.appendChild(bar);
  });
}

function renderReservations(){
  resvBody.innerHTML='';
  reservations.forEach(r=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><code>${r.id}</code></td>
      <td>${r.guest}<div style="color:#cfd6e2;font-size:.85rem">${r.phone}</div></td>
      <td>${rooms[r.room].name}</td>
      <td>${r.in} → ${r.out}</td>
      <td>${r.nights}</td>
      <td>${GHS(r.total)}</td>
      <td>${r.status}</td>
      <td>${r.paid? '<span style="color:#6ee7a8">Yes</span>':'<span style="color:#f6d58e">No</span>'}</td>
      <td>
        <button class="btn outline" data-act="advance" data-id="${r.id}">Next Status</button>
        <button class="btn gold" data-act="toggle" data-id="${r.id}">${r.paid? 'Mark Unpaid':'Mark Paid'}</button>
        <button class="btn" style="background:#2b2d33" data-act="cancel" data-id="${r.id}">Cancel</button>
      </td>`;
    resvBody.appendChild(tr);
  });
}

function renderPayments(){
  payBody.innerHTML='';
  reservations.forEach(r=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><code>${r.id}</code></td>
      <td>${r.guest}</td>
      <td>${GHS(r.total)}</td>
      <td>${r.paid? 'Paid':'Unpaid'}</td>
      <td><button class="btn gold" data-act="toggle" data-id="${r.id}">${r.paid? 'Refund':'Mark as Paid'}</button></td>`;
    payBody.appendChild(tr);
  });
}

function bindActions(){
  document.querySelectorAll('[data-act]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.getAttribute('data-id');
      const act = btn.getAttribute('data-act');
      const i = reservations.findIndex(x=> x.id===id);
      if(i<0) return;
      if(act==='advance'){
        const order = ['Booked','Checked‑in','Checked‑out'];
        const next = order[Math.min(order.indexOf(reservations[i].status)+1, order.length-1)];
        reservations[i] = { ...reservations[i], status: next };
      } else if(act==='toggle'){
        reservations[i] = { ...reservations[i], paid: !reservations[i].paid };
      } else if(act==='cancel'){
        reservations.splice(i,1);
      }
      renderAll();
    });
  });
}

function renderRooms(){
  roomList.innerHTML='';
  Object.values(rooms).forEach(r=>{
    const li = document.createElement('li');
    li.innerHTML = `<span>${r.name}</span><b>${GHS(r.price)}</b>`;
    roomList.appendChild(li);
  });
}

document.getElementById('room-form').addEventListener('submit', e=>{
  e.preventDefault();
  const { name, price, features } = Object.fromEntries(new FormData(e.target));
  if(!name || !price) return alert('Enter room name and price');
  rooms[name.toLowerCase().replace(/\\s+/g,'_')] = { name, price: Number(price), features };
  e.target.reset(); renderRooms();
});

function renderAll(){
  renderKPIs(); renderReservations(); renderPayments(); renderRooms(); setTimeout(bindActions, 0);
}
