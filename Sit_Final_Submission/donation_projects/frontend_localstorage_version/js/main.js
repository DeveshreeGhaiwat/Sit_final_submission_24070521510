// main.js - frontend-only (localStorage) donation demo
// Keep simple: users, donations stored in localStorage
(function(){
  // Utility helpers
  const qs = s => document.querySelector(s);
  const pages = {home: qs('#home'), donate: qs('#donate'), donors: qs('#donors'), auth: qs('#auth')};
  const showPage = (name) => {
    Object.values(pages).forEach(p=>p.classList.add('hidden'));
    pages[name].classList.remove('hidden');
  };

  // Storage keys
  const USERS_KEY = 'go_users_v1';
  const DONATIONS_KEY = 'go_donations_v1';
  const SESSION_KEY = 'go_session_v1';

  // Simple storage helpers
  const getUsers = ()=> JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const setUsers = (u)=> localStorage.setItem(USERS_KEY, JSON.stringify(u));
  const getDonations = ()=> JSON.parse(localStorage.getItem(DONATIONS_KEY) || '[]');
  const setDonations = (d)=> localStorage.setItem(DONATIONS_KEY, JSON.stringify(d));
  const getSession = ()=> JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  const setSession = (s)=> localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  const clearSession = ()=> localStorage.removeItem(SESSION_KEY);

  // Auth UI
  const signupForm = qs('#signup-form');
  const loginForm = qs('#login-form');
  const signupFeedback = qs('#signup-feedback');
  const loginFeedback = qs('#login-feedback');
  const authUser = qs('#auth-user');
  const userNameSpan = qs('#user-name');

  // Donation UI
  const donationForm = qs('#donation-form');
  const donationFeedback = qs('#donation-feedback');
  const donorList = qs('#donor-list');

  // Nav buttons
  qs('#btn-show-home').addEventListener('click', ()=> showPage('home'));
  qs('#btn-show-donate').addEventListener('click', ()=> showPage('donate'));
  qs('#btn-show-donors').addEventListener('click', ()=> { renderDonations(); showPage('donors');});
  qs('#btn-show-auth').addEventListener('click', ()=> showPage('auth'));

  // Signup
  signupForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const name = qs('#signup-name').value.trim();
    const email = qs('#signup-email').value.trim().toLowerCase();
    const password = qs('#signup-password').value;
    const users = getUsers();
    if(users.find(u=>u.email===email)){
      signupFeedback.textContent = 'Email already registered.';
      return;
    }
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2,8);
    users.push({id,name,email,password});
    setUsers(users);
    setSession({id,name,email});
    signupFeedback.textContent = 'Signup successful. You are logged in.';
    updateAuthUI();
  });

  // Login
  loginForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const email = qs('#login-email').value.trim().toLowerCase();
    const password = qs('#login-password').value;
    const users = getUsers();
    const user = users.find(u=>u.email===email && u.password===password);
    if(!user){
      loginFeedback.textContent='Invalid credentials.';
      return;
    }
    setSession({id:user.id, name:user.name, email:user.email});
    loginFeedback.textContent='Logged in.';
    updateAuthUI();
  });

  // Logout
  qs('#logout').addEventListener('click', ()=>{
    clearSession();
    updateAuthUI();
  });

  // Donation submit
  donationForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const session = getSession();
    if(!session){
      donationFeedback.textContent = 'Please login before donating.';
      return;
    }
    const amount = Number(qs('#donation-amount').value);
    const message = qs('#donation-message').value.trim();
    if(!amount || amount<=0){ donationFeedback.textContent='Enter a valid amount.'; return; }
    const donations = getDonations();
    const donation = {
      id: Date.now().toString(36),
      userId: session.id,
      name: session.name,
      email: session.email,
      amount,
      message,
      date: new Date().toISOString()
    };
    donations.unshift(donation);
    setDonations(donations);
    donationFeedback.textContent = 'Thank you for your donation 🧡';
    donationForm.reset();
    renderDonations();
  });

  // Render donations list (public)
  function renderDonations(){
    const donations = getDonations();
    if(!donations.length){
      donorList.innerHTML = '<p class="feedback">No donations yet.</p>';
      return;
    }
    donorList.innerHTML = donations.map(d=>`
      <div class="donation">
        <strong>${escapeHtml(d.name)}</strong> — $${Number(d.amount).toFixed(2)} <small>on ${new Date(d.date).toLocaleString()}</small>
        <div>${escapeHtml(d.message||'—')}</div>
      </div>
    `).join('');
  }

  // Update auth UI
  function updateAuthUI(){
    const s = getSession();
    if(s){
      authUser.classList.remove('hidden');
      userNameSpan.textContent = s.name;
    } else {
      authUser.classList.add('hidden');
      userNameSpan.textContent = '';
    }
  }

  // small helper
  function escapeHtml(str){ return String(str||'').replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; }); }

  // initial render
  updateAuthUI();
  renderDonations();
  showPage('home');

  // Expose for debugging
  window._go_app = {getUsers, getDonations, getSession, setUsers, setDonations, clearSession};
})();
