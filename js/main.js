/**
 * 萌爪宠物洗护馆 - 主交互脚本 (v3.0)
 */
document.addEventListener('DOMContentLoaded', () => {
  let currentUser = null;

  function setToken(token) { localStorage.setItem('token', token); api.setToken(token); }
  function clearAuth() { localStorage.removeItem('token'); api.clearToken(); currentUser = null; }
  function isAdmin() { return currentUser && currentUser.role === 'admin'; }
  function isLoggedIn() { return !!currentUser; }

  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const bookingForm = document.getElementById('bookingForm');
  const serviceSelect = document.getElementById('serviceSelect');
  const petSelect = document.getElementById('petSelect');
  const nav = document.querySelector('nav');
  // ── Load Services ──
  (async function initServices() {
    try {
      var svcs = await api.getServices();
      serviceSelect.innerHTML = '';
      svcs.forEach(function (s) {
        serviceSelect.innerHTML += '<option value="' + s.id + '">' + (s.icon || '') + ' ' + s.name + ' (¥' + s.price + ')</option>';
      });
    } catch (_) {}
  })();
  // ── Auth UI ──
  let navRight;
  function buildAuthUI() {
    if (navRight) navRight.remove();
    navRight = document.createElement('div');
    navRight.id = 'navRight';
    navRight.style.cssText = 'display:flex;align-items:center;gap:12px;';
    nav.appendChild(navRight);

    if (isLoggedIn()) {
      navRight.innerHTML = '<span id="navUser" style="font-weight:600;color:#4a3728;font-size:14px;">👤 ' + currentUser.username + '</span>' +
        '<a href="#my" class="nav-link" style="text-decoration:none;color:#6b5b4f;font-size:14px;font-weight:500;">我的</a>';
      if (isAdmin()) {
        navRight.innerHTML += '<a href="#admin" class="nav-link" style="text-decoration:none;color:#6b5b4f;font-size:14px;font-weight:500;">管理</a>';
        document.getElementById('adminNav').style.display = '';
      }
      navRight.innerHTML += '<span id="logoutBtn" style="cursor:pointer;color:#e8833a;font-size:14px;font-weight:500;">退出</span>';
      document.getElementById('logoutBtn').addEventListener('click', logout);
    } else {
      navRight.innerHTML = '<span id="loginBtn" class="btn btn-outline" style="padding:8px 24px;font-size:13px;cursor:pointer;">登录</span>' +
        '<span id="registerBtn" class="btn btn-primary" style="padding:8px 24px;font-size:13px;cursor:pointer;">注册</span>';
      document.getElementById('loginBtn').addEventListener('click', () => showModal('login'));
      document.getElementById('registerBtn').addEventListener('click', () => showModal('register'));
      document.getElementById('adminNav').style.display = 'none';
    }
  }

  function showModal(type) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    const isRegister = type === 'register';
    overlay.innerHTML = '<div class="modal-box">' +
      '<span class="modal-close">&times;</span>' +
      '<h3>' + (isRegister ? '注册' : '登录') + '</h3>' +
      '<form id="authForm">' +
      '<div class="form-group"><label>手机号</label><input type="tel" name="phone" placeholder="请输入手机号" required></div>' +
      (isRegister ? '<div class="form-group"><label>用户名</label><input type="text" name="username" placeholder="请输入用户名" required></div>' : '') +
      '<div class="form-group"><label>密码</label><input type="password" name="password" placeholder="请输入密码（至少6位）" required minlength="6"></div>' +
      '<button type="submit" class="btn btn-primary" style="width:100%;text-align:center;">' + (isRegister ? '注册' : '登录') + '</button>' +
      '</form>' +
      '<p class="modal-switch">' + (isRegister ? '已有账号？' : '没有账号？') + '<a href="#" id="switchAuth">' + (isRegister ? '去登录' : '去注册') + '</a></p>' +
      '</div>';

    overlay.querySelector('.modal-close').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    overlay.querySelector('#switchAuth').addEventListener('click', (e) => {
      e.preventDefault(); overlay.remove(); showModal(isRegister ? 'login' : 'register');
    });

    overlay.querySelector('#authForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector('button');
      const origText = btn.textContent;
      btn.disabled = true; btn.textContent = '...';

      const formData = new FormData(e.target);
      const body = { phone: formData.get('phone'), password: formData.get('password') };
      if (isRegister) body.username = formData.get('username');

      try {
        if (isRegister) {
          await api.register(body);
        }
        const loginRes = await api.login({ phone: body.phone, password: body.password });
        setToken(loginRes.access_token);
        currentUser = loginRes.user;
        overlay.remove();
        refreshUI();
      } catch (err) {
        alert('操作失败: ' + err.message);
        btn.disabled = false; btn.textContent = origText;
      }
    });

    document.body.appendChild(overlay);
  }

  function logout() { clearAuth(); refreshUI(); }

  function refreshUI() {
    buildAuthUI();
    if (isLoggedIn()) { loadPetsForBooking(); loadMyBookings(); loadMyPets(); }
    if (isAdmin()) { loadAdminBookings(); document.getElementById('admin').style.display = ''; }
    else { var a = document.getElementById('admin'); if (a) a.style.display = 'none'; }
  }

  // ── Pet Management ──
  async function loadPetsForBooking() {
    try {
      const pets = await api.getPets();
      const petSelect = document.getElementById('petSelect');
      if (!petSelect) return;
      petSelect.innerHTML = '<option value="">选择已有宠物</option><option value="new">+ 新建宠物</option>';
      pets.forEach(p => {
        petSelect.innerHTML += '<option value="' + p.id + '">' + p.name + ' (' + p.species + ')</option>';
      });
    } catch (_) {}
  }

  async function loadMyPets() {
    const el = document.getElementById('myPetsList');
    if (!el) return;
    try {
      const pets = await api.getPets();
      if (pets.length === 0) { el.innerHTML = '<p style="text-align:center;color:#8b7355;">暂无宠物，点击下方添加~</p>'; return; }
      el.innerHTML = pets.map(p =>
        '<div class="pet-card" data-id="' + p.id + '">' +
        '<span class="pet-emoji">' + (p.species.includes('猫') ? '🐱' : p.species.includes('狗') ? '🐶' : '🐾') + '</span>' +
        '<div class="pet-info"><strong>' + p.name + '</strong><span>' + p.species + (p.breed ? ' · ' + p.breed : '') + (p.age ? ' · ' + p.age + '岁' : '') + '</span>' +
        (p.notes ? '<small>' + p.notes + '</small>' : '') + '</div>' +
        '<span class="pet-delete" data-id="' + p.id + '" title="删除">&times;</span></div>'
      ).join('');
      el.querySelectorAll('.pet-delete').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!confirm('确定删除？')) return;
          try { await api.deletePet(btn.dataset.id); loadPetsForBooking(); loadMyPets(); } catch (err) { alert('删除失败: ' + err.message); }
        });
      });
    } catch (_) {}
  }

  var addPetBtn = document.getElementById('btnAddPet');
  if (addPetBtn) {
    addPetBtn.addEventListener('click', () => {
      if (!isLoggedIn()) { alert('请先登录'); showModal('login'); return; }
      document.getElementById('petSelect').value = 'new';
      document.getElementById('newPetFields').style.display = '';
      window.location.hash = '#booking';
    });
  }

  // ── Booking ──
  async function loadMyBookings() {
    const el = document.getElementById('myBookingsList');
    if (!el) return;
    try {
      const bookings = await api.getMyBookings();
      if (bookings.length === 0) { el.innerHTML = '<p style="text-align:center;color:#8b7355;">暂无预约记录</p>'; return; }
      const sm = { pending: '⏳待确认', confirmed: '✅已确认', completed: '✔️已完成', cancelled: '❌已取消' };
      el.innerHTML = bookings.map(b =>
        '<div class="booking-item">' +
        '<div><strong>' + b.pet_name + '</strong> · ' + b.service_name + '</div>' +
        '<div>' + b.booking_date + '</div>' +
        '<div>' + (sm[b.status] || b.status) + '</div>' +
        (b.status === 'pending' ? '<button class="btn-cancel-booking" data-id="' + b.id + '">取消</button>' : '') +
        '</div>'
      ).join('');
      el.querySelectorAll('.btn-cancel-booking').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!confirm('确定取消？')) return;
          try { await api.cancelBooking(btn.dataset.id); loadMyBookings(); } catch (err) { alert('取消失败: ' + err.message); }
        });
      });
    } catch (_) {}
  }

  if (bookingForm) {
    petSelect.addEventListener('change', function () {
      document.getElementById('newPetFields').style.display = this.value === 'new' ? '' : 'none';
    });

    bookingForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!isLoggedIn()) { alert('请先登录'); showModal('login'); return; }

      var petId = petSelect.value;
      if (petId === 'new') {
        var name = document.getElementById('newPetName').value;
        if (!name) { alert('请输入宠物名字'); return; }
        try {
          var pet = await api.createPet({
            name: name,
            species: document.getElementById('newPetSpecies').value,
            breed: document.getElementById('newPetBreed').value || '',
            age: parseFloat(document.getElementById('newPetAge').value) || 0,
            notes: document.getElementById('newPetNotes').value || '',
          });
          petId = pet.id;
        } catch (err) { alert('创建宠物失败: ' + err.message); return; }
      }
      if (!petId || petId === 'new') { alert('请选择或新建宠物'); return; }

      var btn = this.querySelector('button');
      var origText = btn.textContent;
      btn.disabled = true; btn.textContent = '提交中...';
      try {
        await api.createBooking({
          pet_id: parseInt(petId),
          service_id: parseInt(serviceSelect.value),
          booking_date: this.querySelector('input[type="date"]').value,
          notes: this.querySelector('.booking-note').value || '',
        });
        btn.textContent = '✅ 预约已提交！';
        btn.style.background = '#4caf50';
        setTimeout(() => {
          btn.textContent = origText; btn.style.background = ''; this.reset();
          loadMyBookings(); loadPetsForBooking();
        }, 3000);
      } catch (err) { alert('预约失败: ' + err.message); btn.disabled = false; btn.textContent = origText; }
    });
  }

  // ── Admin ──
  async function loadAdminBookings() {
    var el = document.getElementById('adminBookingsList');
    if (!el) return;
    try {
      var bookings = await api.getAllBookings();
      if (bookings.length === 0) { el.innerHTML = '<p style="text-align:center;color:#8b7355;">暂无预约</p>'; return; }
      var sm = { pending: '⏳待确认', confirmed: '✅已确认', completed: '✔️已完成', cancelled: '❌已取消' };
      el.innerHTML = bookings.map(function (b) {
        var actions = '';
        if (b.status === 'pending') actions = '<button class="btn-admin-confirm" data-id="' + b.id + '">确认</button><button class="btn-admin-cancel" data-id="' + b.id + '">取消</button>';
        else if (b.status === 'confirmed') actions = '<button class="btn-admin-complete" data-id="' + b.id + '">完成</button>';
        return '<div class="booking-item">' +
          '<div><strong>' + b.user_name + '</strong> · ' + b.pet_name + '</div>' +
          '<div>' + b.service_name + ' · ' + b.booking_date + '</div>' +
          '<div>' + (sm[b.status] || b.status) + '</div>' +
          '<div>' + actions + '</div></div>';
      }).join('');
      el.querySelectorAll('.btn-admin-confirm').forEach(function (btn) {
        btn.addEventListener('click', async function () { try { await api.updateBookingStatus(btn.dataset.id, 'confirmed'); loadAdminBookings(); } catch (err) { alert(err.message); } });
      });
      el.querySelectorAll('.btn-admin-cancel').forEach(function (btn) {
        btn.addEventListener('click', async function () { try { await api.updateBookingStatus(btn.dataset.id, 'cancelled'); loadAdminBookings(); } catch (err) { alert(err.message); } });
      });
      el.querySelectorAll('.btn-admin-complete').forEach(function (btn) {
        btn.addEventListener('click', async function () { try { await api.updateBookingStatus(btn.dataset.id, 'completed'); loadAdminBookings(); } catch (err) { alert(err.message); } });
      });
    } catch (_) {}
  }

  // ── Navigation ──
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('active'); navLinks.classList.toggle('active');
    });
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('active'); navLinks.classList.remove('active');
      });
    });
  }

  window.addEventListener('scroll', function () {
    if (nav) nav.style.boxShadow = window.scrollY > 10 ? '0 2px 20px rgba(0,0,0,0.1)' : '0 2px 20px rgba(0,0,0,0.06)';
  });

  // ── Animations ──
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.style.opacity = '1'; entry.target.style.transform = 'translateY(0)'; }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.service-card, .price-card, .about-content').forEach(function (el) {
    el.style.opacity = '0'; el.style.transform = 'translateY(30px)'; el.style.transition = 'all 0.6s ease-out';
    observer.observe(el);
  });

  // ── Init ──
  var token = localStorage.getItem('token');
  if (token) {
    api.setToken(token);
    api.getMe().then(function (user) { currentUser = user; refreshUI(); }).catch(function () { clearAuth(); refreshUI(); });
  } else {
    refreshUI();
  }
});

