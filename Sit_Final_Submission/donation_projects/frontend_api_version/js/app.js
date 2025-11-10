// app.js - frontend that calls the backend API at http://localhost:4000
const API = 'http://localhost:4000/api';
const qs = s=>document.querySelector(s);
const pages = {home: qs('#home'), donate: qs('#donate'), donors: qs('#donors'), auth: qs('#auth')};
const show = name => { Object.values(pages).forEach(p=>p.classList.add('hidden')); pages[name].classList.remove('hidden'); }

qs('#btn-home').addEventListener('click', ()=> show('home'));
qs('#btn-donate').addEventListener('click', ()=> show('donate'));
qs('#btn-donors').addEventListener('click', ()=> { fetchDonations(); show('donors'); });
qs('#btn-auth').addEventListener('click', ()=> show('auth'));

const signupForm = qs('#signup-form'), loginForm = qs('#login-form');
const smsg = qs('#s-msg'), lmsg = qs('#l-msg'), userArea = qs('#user-area'), uname = qs('#u-name');
const donationForm = qs('#donation-form'), dmsg = qs('#donation-msg'), donorList = qs('#donor-list');
let token = localStorage.getItem('go_api_token');

function setToken(t,user){
  token = t;
  if(t) localStorage.setItem('go_api_token', t);
  else localStorage.removeItem('go_api_token');
  if(user){
    userArea.classList.remove('hidden');
    uname.textContent = user.name;
  } else {
    userArea.classList.add('hidden');
    uname.textContent = '';
  }
}

// Signup
signupForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  smsg.textContent = 'Please wait...';
  const res = await fetch(API+'/auth/signup', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({
    name: qs('#s-name').value, email: qs('#s-email').value, password: qs('#s-pass').value
  })});
  const data = await res.json();
  if(!res.ok){ smsg.textContent = data.message || 'Error'; return; }
  smsg.textContent = 'Signup successful. Please login.';
});

// Login
loginForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  lmsg.textContent = 'Logging in...';
  const res = await fetch(API+'/auth/login', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({
    email: qs('#l-email').value, password: qs('#l-pass').value
  })});
  const data = await res.json();
  if(!res.ok){ lmsg.textContent = data.message || 'Login failed'; return; }
  setToken(data.token, data.user);
  lmsg.textContent = 'Logged in';
});

// Logout
qs('#logout').addEventListener('click', ()=> setToken(null,null));

// Donate (protected)
donationForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  if(!token){ dmsg.textContent = 'Please login first.'; return; }
  dmsg.textContent = 'Sending...';
  const res = await fetch(API+'/donations', {method:'POST', headers:{'content-type':'application/json','authorization':'Bearer '+token}, body: JSON.stringify({
    amount: Number(qs('#amount').value), message: qs('#message').value
  })});
  const data = await res.json();
  if(!res.ok){ dmsg.textContent = data.message || 'Error'; return; }
  dmsg.textContent = 'Thank you for donating!';
  fetchDonations();
  donationForm.reset();
});

// Fetch donations (public)
async function fetchDonations(){
  donorList.innerHTML = 'Loading...';
  const res = await fetch(API+'/donations');
  const data = await res.json();
  if(!res.ok){ donorList.innerHTML = '<div class="feedback">Failed to load</div>'; return; }
  if(!data.length) { donorList.innerHTML = '<div class="feedback">No donations yet</div>'; return; }
  donorList.innerHTML = data.map(d=>`<div class="donation"><strong>${escapeHtml(d.name)}</strong> — $${Number(d.amount).toFixed(2)} <div>${escapeHtml(d.message||'—')}</div><small>${new Date(d.date).toLocaleString()}</small></div>`).join('');
}

function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g,(m)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]); }

// init
if(token) { uname.textContent = localStorage.getItem('go_user_name') || ''; userArea.classList.remove('hidden'); }
fetchDonations();
