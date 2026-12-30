// ============ RENDER ENGINE ============
let isStudentLoginMode = false;
let isExplicitLogout = false;
let sessionKeepAliveTimer = null;

function render() {
  const app = document.getElementById('app');
  if (!currentUser) { 
    app.className = "h-full w-full overflow-auto";
    renderLogin(app); 
  } else if (currentUser.role === 'student') {
    app.className = "h-full w-full overflow-y-auto bg-slate-50";
    renderStudentDashboard(app);
  } else { 
    app.className = "h-full w-full flex flex-col md:flex-row overflow-hidden bg-slate-50";
    renderMain(app); 
  }
  if(window.lucide) lucide.createIcons();
}

function renderLogin(app) {
  app.innerHTML = `
  <div class="h-full w-full flex items-center justify-center bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-600 p-4 pt-[max(1rem,env(safe-area-inset-top))]">
    <div class="bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md fade-in">
      <div class="text-center mb-8">
        <div class="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4"><i data-lucide="book-open" class="w-8 h-8 text-emerald-600"></i></div>
        <h1 class="text-2xl font-bold text-slate-800">Qur'an Learning</h1>
        <p class="text-slate-500 mt-1">Sistem Manajemen Pembelajaran Al-Qur'an</p>
      </div>
      <div id="login-form">
        ${isStudentLoginMode ? `
          <div class="mb-4">
            <label class="block text-sm font-medium text-slate-700 mb-1">NIS / Nama Siswa</label>
            <input id="login-user" type="text" onkeydown="if(event.key==='Enter') handleLogin()" class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Masukkan NIS atau Nama Anda">
          </div>
          <div class="mb-6">
            <label class="block text-sm font-medium text-slate-700 mb-1">Kata Sandi</label>
            <input id="login-pass" type="password" onkeydown="if(event.key==='Enter') handleLogin()" class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Masukkan Kata Sandi">
          </div>
          <button id="login-submit-btn" onclick="handleLogin()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg transition">Masuk sebagai Siswa</button>
          <button type="button" onclick="isStudentLoginMode=false;render()" class="w-full mt-3 border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-2.5 rounded-lg transition">Masuk sebagai Guru / Admin</button>
        ` : `
          <div class="mb-4">
            <label class="block text-sm font-medium text-slate-700 mb-1">Username / Email</label>
            <input id="login-user" type="text" autocomplete="username" onkeydown="if(event.key==='Enter') handleLogin()" class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Masukkan username">
          </div>
          <div class="mb-6">
            <label class="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input id="login-pass" type="password" autocomplete="current-password" onkeydown="if(event.key==='Enter') handleLogin()" class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Masukkan password">
          </div>
          <div class="flex items-stretch gap-2.5">
            <button id="login-submit-btn" onclick="handleLogin()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg transition">Masuk</button>
            <button id="biometric-login-btn" type="button" onclick="handleBiometricLogin()" title="Login Cepat Biometrik (Sidik Jari / Face ID)" aria-label="Login Cepat Biometrik (Sidik Jari / Face ID)" class="w-[72px] shrink-0 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition flex items-center justify-center gap-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5" aria-hidden="true">
                <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/>
                <path d="M14 13.12c0 2.38 0 6.38-1 8.88"/>
                <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/>
                <path d="M2 12a10 10 0 0 1 18-6"/>
                <path d="M2 16h.01"/>
                <path d="M21.8 16c.2-2 .131-5.354 0-6"/>
                <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/>
                <path d="M8.65 22c.21-.66.45-1.32.57-2"/>
                <path d="M9 6.8a6 6 0 0 1 9 5.2v2"/>
              </svg>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5" aria-hidden="true">
                <path d="M3 7V5a2 2 0 0 1 2-2h2"/>
                <path d="M17 3h2a2 2 0 0 1 2 2v2"/>
                <path d="M21 17v2a2 2 0 0 1-2 2h-2"/>
                <path d="M7 21H5a2 2 0 0 1-2-2v-2"/>
                <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
                <path d="M9 9h.01"/>
                <path d="M15 9h.01"/>
              </svg>
            </button>
          </div>
          <button type="button" onclick="isStudentLoginMode=true;render()" class="w-full mt-3 border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-2.5 rounded-lg transition">Masuk sebagai Siswa</button>
          <p class="text-xs text-slate-400 text-center mt-3">Lupa password? Hubungi Admin untuk reset kata sandi.</p>
        `}
        <p id="login-error" class="text-red-500 text-sm mt-3 hidden"></p>
      </div>
    </div>
  </div>`;
}

async function resolveUserProfileFromAuth(authUser, fallbackUsername = '') {
  if (!supabaseClient || !authUser) return null;

  let profile = null;
  const byUid = await supabaseClient
    .from('users')
    .select('id, name, email, role, user_id')
    .eq('user_id', authUser.id)
    .maybeSingle();

  if (!byUid.error && byUid.data) {
    profile = byUid.data;
  } else {
    const emailCandidates = [authUser.email, fallbackUsername].filter(Boolean);
    if (emailCandidates.length > 0) {
      const cleanEmail = String(authUser.email || '').replace(/["\\]/g, '').trim();
      const localPart = cleanEmail.includes('@') ? cleanEmail.split('@')[0] : cleanEmail;
      const filters = [];
      if (cleanEmail) filters.push(`email.ilike."${cleanEmail}"`);
      if (localPart) {
        filters.push(`email.ilike."${localPart}"`);
        filters.push(`name.ilike."${localPart}"`);
      }
      if (fallbackUsername) {
        const cleanFb = String(fallbackUsername).replace(/["\\]/g, '').trim();
        if (cleanFb) {
          filters.push(`email.ilike."${cleanFb}"`);
          filters.push(`name.ilike."${cleanFb}"`);
        }
      }
      const { data: list } = await supabaseClient
        .from('users')
        .select('id, name, email, role, user_id')
        .or(filters.join(','))
        .limit(1);
      if (list && list.length > 0) {
        profile = list[0];
        if (!profile.user_id) {
          await supabaseClient.from('users').update({ user_id: authUser.id }).eq('id', profile.id);
        }
      }
    }
  }

  return profile;
}

async function signInWithSupabaseAuth(usernameOrEmail, password) {
  const tryLogin = async (email, pwd) => {
    let res = await supabaseClient.auth.signInWithPassword({ email, password: pwd });
    if (res.error && pwd && pwd.length < 6) {
      res = await supabaseClient.auth.signInWithPassword({
        email,
        password: pwd.padEnd(6, '0')
      });
    }
    return res;
  };

  const primaryEmail = toAuthEmail(usernameOrEmail);
  let authRes = await tryLogin(primaryEmail, password);

  if (authRes.error && !String(usernameOrEmail).includes('@')) {
    const cleanInput = String(usernameOrEmail).replace(/["\\]/g, '').trim();
    const { data: candidate } = await supabaseClient
      .from('users')
      .select('email')
      .or(`name.ilike."${cleanInput}",email.ilike."${cleanInput}"`)
      .limit(1)
      .maybeSingle();

    if (candidate && candidate.email) {
      const altEmail = toAuthEmail(candidate.email);
      if (altEmail && altEmail !== primaryEmail) {
        authRes = await tryLogin(altEmail, password);
      }
    }
  }

  return authRes;
}
window.signInWithSupabaseAuth = signInWithSupabaseAuth;

async function handleBiometricLogin() {
  const bioBtn = document.getElementById('biometric-login-btn');
  const errEl = document.getElementById('login-error');
  if (errEl) errEl.classList.add('hidden');

  if (!window.BiometricAuth) {
    showLoginError('Modul biometrik belum termuat.');
    return;
  }

  const typedUser = document.getElementById('login-user')?.value.trim() || '';
  if (!window.BiometricAuth.isEnrolled()) {
    showLoginError('Login biometrik belum aktif di perangkat ini. Silakan login manual terlebih dahulu, lalu aktifkan di Pengaturan Akun.');
    return;
  }

  const originalHtml = bioBtn ? bioBtn.innerHTML : '';
  if (bioBtn) {
    bioBtn.disabled = true;
    bioBtn.innerHTML = '<svg class="w-5 h-5 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>';
  }

  try {
    if (!supabaseClient) {
      showLoginError('Koneksi database belum terhubung');
      return;
    }

    const creds = await window.BiometricAuth.authenticate(typedUser || undefined);
    const { data, error } = await signInWithSupabaseAuth(creds.username, creds.password);

    if (error || !data?.user) {
      showLoginError('Kredensial biometrik tidak valid atau password telah diubah. Silakan login manual.');
      return;
    }

    const profile = await resolveUserProfileFromAuth(data.user, creds.username);
    if (!profile) {
      await supabaseClient.auth.signOut().catch(() => {});
      showLoginError('Profil pengguna tidak ditemukan di database.');
      return;
    }

    currentUser = {
      name: profile.name,
      role: profile.role,
      id: profile.id,
      email: profile.email || data.user.email,
      username: creds.username,
      user_id: data.user.id
    };
    saveSession();
    await window.dataSdk.fetchAll();
    render();
  } catch (err) {
    showLoginError(err?.message || 'Gagal melakukan login biometrik.');
  } finally {
    if (bioBtn && document.body.contains(bioBtn)) {
      bioBtn.disabled = false;
      bioBtn.innerHTML = originalHtml;
    }
  }
}


async function handleLogin() {
  const userRaw = document.getElementById('login-user').value.trim();
  const pass = document.getElementById('login-pass').value;
  if (!userRaw || !pass) { showLoginError('Harap isi semua kolom'); return; }
  
  // Sanitasi input pengguna untuk mencegah manipulasi filter PostgREST (SEC-AUD-04)
  const user = userRaw.replace(/["\\]/g, '').trim();
  if (!user) { showLoginError('Karakter tidak valid pada NIS / Username'); return; }
  
  const submitBtn = document.getElementById('login-submit-btn') || document.querySelector('#login-form button');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="inline-flex items-center gap-2">Memverifikasi...</span>';
  }

  try {
    if (!supabaseClient) {
      showLoginError('Koneksi database belum terhubung');
      return;
    }

    if (isStudentLoginMode) {
      // Query hanya siswa yang cocok berdasarkan NIS atau nama (tanpa unduh seluruh tabel)
      const { data: students, error } = await supabaseClient
        .from('students')
        .select('*')
        .or(`nis.eq."${user}",name.ilike."${user}"`);

      if (error) {
        console.error("Login error:", error);
        showLoginError('Terjadi kesalahan saat memeriksa akun');
        return;
      }

      let matchedStudent = null;
      if (students && students.length > 0) {
        for (const s of students) {
          const expected = s.password || s.nis || '123456';
          const isMatch = await verifyPassword(pass, expected);
          if (isMatch) {
            matchedStudent = s;
            // Upgrade otomatis password lama ke sha256 ber-salt
            if (!s.password || !s.password.startsWith('sha256:')) {
              const newHash = await hashPassword(pass);
              await supabaseClient.from('students').update({ password: newHash }).eq('id', s.id);
            }
            break;
          }
        }
      }

      if (matchedStudent) {
        currentUser = {
          name: matchedStudent.name,
          role: 'student',
          id: matchedStudent.id,
          kelas: matchedStudent.kelas,
          grade: matchedStudent.grade
        };
        saveSession();
        // Muat data hanya setelah otentikasi valid
        await window.dataSdk.fetchAll();
        render();
        return;
      }
      showLoginError('NIS / Nama atau kata sandi salah');
      return;
    }

    // Login Guru / Admin menggunakan Supabase Auth
    const authRes = await signInWithSupabaseAuth(user, pass);

    if (!authRes.error && authRes.data?.user) {
      const profile = await resolveUserProfileFromAuth(authRes.data.user, user);
      if (!profile) {
        await supabaseClient.auth.signOut().catch(() => {});
        showLoginError('Akun Auth valid tetapi profil tidak ditemukan di tabel users.');
        return;
      }

      currentUser = {
        name: profile.name,
        role: profile.role,
        id: profile.id,
        email: profile.email || authRes.data.user.email,
        username: user,
        user_id: authRes.data.user.id
      };
      saveSession();
      await window.dataSdk.fetchAll();
      render();
      return;
    }

    // Perlindungan instalasi baru: Jika database belum memiliki Admin sama sekali
    if (user === 'admin' && pass === 'admin123') {
      const { data: anyAdmin } = await supabaseClient.from('users').select('id').eq('role', 'admin').limit(1);
      if (!anyAdmin || anyAdmin.length === 0) {
        showFirstTimeAdminSetupModal();
        return;
      }
    }

    showLoginError('Username / Email atau password salah');
  } catch (err) {
    console.error('Login exception:', err);
    showLoginError('Gagal memproses login');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = isStudentLoginMode ? 'Masuk sebagai Siswa' : 'Masuk';
    }
  }
}

function showFirstTimeAdminSetupModal() {
  const modal = document.createElement('div');
  modal.id = 'first-admin-modal';
  modal.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 fade-in space-y-4">
      <div class="text-center">
        <div class="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3 text-amber-600">
          <i data-lucide="shield-alert" class="w-6 h-6"></i>
        </div>
        <h3 class="font-bold text-lg text-slate-800">Inisialisasi Admin Pertama</h3>
        <p class="text-xs text-slate-500 mt-1">Belum ada akun Administrator di database. Buat kata sandi baru yang aman untuk akun Admin Anda sekarang.</p>
      </div>
      <div class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Username Admin</label>
          <input id="init-admin-user" type="text" value="admin" class="w-full px-3 py-2 border rounded-xl text-sm outline-none bg-slate-50" readonly>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi Baru</label>
          <input id="init-admin-pass" type="password" class="w-full px-3 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Minimal 6 karakter">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Konfirmasi Kata Sandi</label>
          <input id="init-admin-confirm" type="password" class="w-full px-3 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Ulangi kata sandi">
        </div>
      </div>
      <p id="init-admin-err" class="text-rose-600 text-xs font-medium hidden"></p>
      <div class="flex gap-2 pt-2">
        <button onclick="document.getElementById('first-admin-modal').remove()" class="flex-1 bg-slate-100 py-2.5 rounded-xl text-sm font-semibold text-slate-700">Batal</button>
        <button onclick="saveFirstTimeAdmin()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-sm font-semibold shadow-md">Simpan Admin</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  if (window.lucide) lucide.createIcons();
}

async function saveFirstTimeAdmin() {
  const pass = document.getElementById('init-admin-pass').value;
  const confirm = document.getElementById('init-admin-confirm').value;
  const errEl = document.getElementById('init-admin-err');
  
  if (!pass || pass.length < 6) {
    errEl.textContent = 'Kata sandi minimal 6 karakter';
    errEl.classList.remove('hidden');
    return;
  }
  if (pass !== confirm) {
    errEl.textContent = 'Konfirmasi kata sandi tidak cocok';
    errEl.classList.remove('hidden');
    return;
  }

  const adminEmail = 'admin@quranlearning.local';
  const { data: authData, error: authErr } = await supabaseClient.auth.signUp({
    email: adminEmail,
    password: pass,
    options: { data: { name: 'Admin', role: 'admin' } }
  });

  if (authErr) {
    errEl.textContent = 'Gagal mendaftarkan Admin di Supabase Auth: ' + authErr.message;
    errEl.classList.remove('hidden');
    return;
  }

  const hashed = await hashPassword(pass);
  const { data, error } = await supabaseClient.from('users').insert([{
    name: 'Admin',
    email: adminEmail,
    password: hashed,
    role: 'admin',
    user_id: authData?.user?.id || null,
    specialization: 'Administrator Sistem'
  }]).select().single();

  if (error) {
    errEl.textContent = 'Gagal membuat admin: ' + error.message;
    errEl.classList.remove('hidden');
    return;
  }

  currentUser = { name: data.name, role: data.role, id: data.id, email: data.email, username: 'admin', user_id: authData?.user?.id || null };
  saveSession();
  document.getElementById('first-admin-modal').remove();
  showToast('Akun Administrator berhasil dibuat!', 'success');
  await window.dataSdk.fetchAll();
  render();
}


function loginAsVisitor() { currentUser = { name: 'Pengunjung', role: 'visitor', id: 'visitor' }; saveSession(); render(); }
function showLoginError(msg) { const el = document.getElementById('login-error'); if (el) { el.textContent = msg; el.classList.remove('hidden'); } }
async function handleLogout() {
  isExplicitLogout = true;
  if (supabaseClient && currentUser && currentUser.role !== 'student' && currentUser.role !== 'visitor') {
    await supabaseClient.auth.signOut().catch(() => {});
  }
  clearSession();
  currentPage = 'dashboard';
  isStudentLoginMode = false;
  render();
  setTimeout(() => { isExplicitLogout = false; }, 1000);
}

// ============ MAIN LAYOUT & SIDEBAR ============
function renderMain(app) {
  const isAdmin = currentUser.role === 'admin';
  
  const menuItems = [
    { id: 'dashboard', icon: 'layout-dashboard', label: 'Dashboard' },
    { id: 'students', icon: 'users', label: 'Data Siswa' },
    { id: 'teachers', icon: 'user-check', label: 'Data Guru' },
    { id: 'halaqoh', icon: 'layers', label: 'Halaqoh' },
    { id: 'report-bacaan', icon: 'book', label: 'Laporan Bacaan' },
    { id: 'report-hafalan', icon: 'bookmark', label: 'Laporan Hafalan' },
    { id: 'report-history', icon: 'history', label: 'Riwayat Laporan' },
    { id: 'reports', icon: 'file-text', label: 'Rekap Laporan' },
    { id: 'statistics', icon: 'bar-chart-2', label: 'Statistik' },
    { id: 'raport', icon: 'award', label: 'Raport' },
  ];
  if (isAdmin) {
    menuItems.push({ id: 'settings', icon: 'settings', label: 'Pengaturan' });
    menuItems.push({ id: 'user-management', icon: 'shield', label: 'Manajemen User' });
    menuItems.push({ id: 'guru-account', icon: 'user-cog', label: 'Akun Guru' });
  }

  app.innerHTML = `
  <!-- Mobile Header -->
  <header class="md:hidden bg-emerald-800 text-white flex items-center justify-between p-4 pt-[max(1rem,env(safe-area-inset-top))] shadow-md z-40 w-full shrink-0">
    <div class="flex items-center gap-3 cursor-pointer hover:opacity-80 transition" onclick="refreshAndGoHome()">
      <div class="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"><i data-lucide="book-open" class="w-4 h-4"></i></div>
      <h1 class="font-bold text-lg">Qur'an Learning</h1>
    </div>
    
    <div class="flex items-center gap-1.5">
      <button onclick="showAccountPasswordModal()" class="p-2 bg-emerald-700/80 hover:bg-emerald-600 rounded-lg transition" title="Ubah Kata Sandi"><i data-lucide="key" class="w-5 h-5"></i></button>
      <button onclick="toggleSidebar()" class="p-2 bg-emerald-700 rounded-lg hover:bg-emerald-600"><i data-lucide="menu" class="w-6 h-6"></i></button>
    </div>
  </header>

  <!-- Sidebar Backdrop (Mobile) -->
  <div id="sidebar-backdrop" onclick="toggleSidebar()" class="fixed inset-0 bg-black/50 z-40 hidden md:hidden"></div>

  <!-- Sidebar -->
  <aside id="sidebar" class="fixed md:static inset-y-0 left-0 w-64 bg-gradient-to-b from-emerald-800 to-emerald-900 text-white flex flex-col h-full transform -translate-x-full md:translate-x-0 transition-transform duration-300 ease-in-out z-50 shadow-2xl md:shadow-none pt-[env(safe-area-inset-top)] md:pt-0 pb-[env(safe-area-inset-bottom)]">
    <div class="p-5 border-b border-emerald-700 hidden md:block cursor-pointer hover:bg-emerald-800/50 transition" onclick="refreshAndGoHome()">
      <h1 class="font-bold text-lg flex items-center gap-2"><i data-lucide="book-open" class="w-5 h-5 text-emerald-300"></i> Qur'an Learning</h1>
      <p class="text-emerald-300 text-xs mt-1 ml-7">${escapeHtml(currentUser.name)} (${escapeHtml(currentUser.role)})</p>
    </div>
    <div class="p-5 border-b border-emerald-700 md:hidden flex justify-between items-center">
       <div>
         <p class="font-semibold">${escapeHtml(currentUser.name)}</p>
         <p class="text-emerald-300 text-xs">${currentUser.role}</p>
       </div>
       <button onclick="toggleSidebar()" class="p-1"><i data-lucide="x" class="w-6 h-6"></i></button>
    </div>
    <nav class="flex-1 p-3 space-y-1 overflow-y-auto">
      ${menuItems.map(m => `
        <button data-page="${m.id}" onclick="navigate('${m.id}')" class="sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-sm border-l-4 border-transparent">
          <i data-lucide="${m.icon}" class="w-4 h-4"></i> ${m.label}
        </button>
      `).join('')}
    </nav>
    <div class="p-4 border-t border-emerald-700 space-y-1">
      <button onclick="showAccountPasswordModal()" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-left text-sm text-emerald-100 hover:text-white hover:bg-white/10 transition">
        <i data-lucide="user-cog" class="w-4 h-4"></i> Pengaturan Akun
      </button>
      <button onclick="handleLogout()" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-left text-sm text-emerald-200 hover:text-white hover:bg-white/10 transition">
        <i data-lucide="log-out" class="w-4 h-4"></i> Logout
      </button>
    </div>
  </aside>

  <!-- Main Content Area -->
  <main id="main-content" class="flex-1 overflow-y-auto h-full p-4 md:p-6 bg-slate-50 w-full pb-[max(1.5rem,env(safe-area-inset-bottom))]"></main>
  `;
  
  renderPage();
}

function renderPage(options = {}) {
  const main = document.getElementById('main-content');
  if (!main) return;
  
  const adminPages = ['settings', 'user-management', 'guru-account'];
  if (adminPages.includes(currentPage) && currentUser.role !== 'admin') {
    currentPage = 'dashboard'; 
  }

  if (!options.keepScroll) {
    window.scrollTo(0,0);
  }
  updateSidebarActiveState();

  switch(currentPage) {
    case 'dashboard': renderDashboard(main); break;
    case 'students': renderStudents(main); break;
    case 'teachers': renderTeachers(main); break;
    case 'halaqoh': renderHalaqoh(main, options); break;
    case 'report-bacaan': renderReportBacaan(main); break;
    case 'report-hafalan': renderReportHafalan(main); break;
    case 'report-history': renderReportHistory(main); break;
    case 'reports': renderReports(main); break;
    case 'statistics': renderStatistics(main); break;
    case 'raport': renderRaport(main); break;
    case 'settings': renderSettings(main); break;
    case 'user-management': renderUserManagement(main); break;
    case 'guru-account': renderGuruAccount(main); break;
    default: renderDashboard(main);
  }
  if(window.lucide) lucide.createIcons();
}

// ============ INIT ============
async function refreshAuthSessionIfNeeded() {
  if (!supabaseClient || !supabaseClient.auth) return;
  if (!currentUser || currentUser.role === 'student' || currentUser.role === 'visitor') return;
  try {
    const { data } = await supabaseClient.auth.getSession();
    const session = data?.session;
    if (!session) {
      await supabaseClient.auth.refreshSession().catch(() => {});
      return;
    }
    const expiresAtMs = (session.expires_at || 0) * 1000;
    // Refresh proaktif jika sisa masa berlaku token < 15 menit
    if (expiresAtMs && expiresAtMs - Date.now() < 15 * 60 * 1000) {
      await supabaseClient.auth.refreshSession().catch(() => {});
    }
  } catch (e) {
    // Abaikan error jaringan sementara agar user tidak ter-logout saat offline
  }
}

function setupSessionKeepAlive() {
  if (sessionKeepAliveTimer) clearInterval(sessionKeepAliveTimer);
  sessionKeepAliveTimer = setInterval(refreshAuthSessionIfNeeded, 10 * 60 * 1000);

  if (!window._qlVisibilityListenerAttached) {
    window._qlVisibilityListenerAttached = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        refreshAuthSessionIfNeeded();
      }
    });
    window.addEventListener('online', () => {
      refreshAuthSessionIfNeeded();
    });
  }
}

async function initApp() {
  window.elementSdk.init({ defaultConfig, onConfigChange: async (cfg) => { document.body.style.fontFamily = `${cfg.font_family || defaultConfig.font_family}, sans-serif`; } });
  
  const url = window.SUPABASE_URL || localStorage.getItem('SUPABASE_URL');
  const key = window.SUPABASE_ANON_KEY || localStorage.getItem('SUPABASE_ANON_KEY');
  
  if (!url || !key || url.includes('MASUKKAN_') || key.includes('MASUKKAN_')) {
    renderConfigForm();
    return;
  }
  
  if (supabaseClient && supabaseClient.auth) {
    supabaseClient.auth.onAuthStateChange(async (event) => {
      if (event === 'SIGNED_OUT' && currentUser && currentUser.role !== 'student' && currentUser.role !== 'visitor') {
        if (!isExplicitLogout) {
          // Coba pulihkan sesi terlebih dahulu; jangan langsung logout jika hanya gangguan sementara
          const { data } = await supabaseClient.auth.refreshSession().catch(() => ({ data: null }));
          if (data?.session?.user) return;
          if (!navigator.onLine) return;
        }
        clearSession();
        currentPage = 'dashboard';
        isStudentLoginMode = false;
        render();
      }
    });

    let { data: sessionData } = await supabaseClient.auth.getSession();
    if (!sessionData?.session) {
      const refreshed = await supabaseClient.auth.refreshSession().catch(() => ({ data: null }));
      if (refreshed?.data?.session) sessionData = refreshed.data;
    }

    const authUser = sessionData?.session?.user;
    if (authUser) {
      const profile = await resolveUserProfileFromAuth(authUser);
      if (profile) {
        currentUser = {
          name: profile.name,
          role: profile.role,
          id: profile.id,
          email: profile.email || authUser.email,
          username: profile.email || authUser.email,
          user_id: authUser.id
        };
        saveSession();
      }
    } else {
      // Pertahankan sesi lokal untuk mode student, visitor, maupun fallback sementara
      await validateAndLoadSession();
    }
    setupSessionKeepAlive();
  } else {
    loadSession();
  }

  await window.dataSdk.init({ 
    onDataChanged(data) { 
      allData = data; 
      if (currentUser) {
        if (currentPage === 'halaqoh' && typeof renderHalaqohContent === 'function' && document.getElementById('halaqoh-active-container')) {
          renderHalaqohContent({ animateSwitch: false });
        } else {
          renderPage({ keepScroll: true });
        }
      } 
      if(window.lucide) lucide.createIcons(); 
    } 
  });
  render();
}
initApp();

function renderConfigForm() {
  const app = document.getElementById('app');
  app.className = "h-full w-full flex items-center justify-center bg-slate-100 p-4";
  app.innerHTML = `
    <div class="bg-white rounded-2xl shadow-xl p-6 md:p-8 w-full max-w-md fade-in">
      <div class="text-center mb-6">
        <div class="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3"><i data-lucide="database" class="w-6 h-6 text-amber-600"></i></div>
        <h2 class="text-xl font-bold text-slate-800">Konfigurasi Database</h2>
        <p class="text-sm text-slate-500 mt-1">Supabase belum dikonfigurasi. Masukkan detail koneksi database Anda.</p>
      </div>
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1">Supabase URL</label>
          <input id="cfg-url" type="text" class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm" placeholder="https://xxxx.supabase.co">
        </div>
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1">Supabase Anon Key</label>
          <input id="cfg-key" type="password" class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...">
        </div>
        <button onclick="saveDbConfig()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg transition shadow-md">Simpan Konfigurasi</button>
      </div>
    </div>
  `;
  if (window.lucide) lucide.createIcons();
}

function saveDbConfig() {
  const url = document.getElementById('cfg-url').value.trim();
  const key = document.getElementById('cfg-key').value.trim();
  if (!url || !key) { showToast('Harap isi semua kolom', 'error'); return; }
  
  localStorage.setItem('SUPABASE_URL', url);
  localStorage.setItem('SUPABASE_ANON_KEY', key);
  showToast('Konfigurasi disimpan! Memuat ulang...', 'success');
  setTimeout(() => window.location.reload(), 1000);
}
