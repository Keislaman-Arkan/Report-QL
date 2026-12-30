// ============ SESSION & NAV ============
function saveSession() { localStorage.setItem('ikasi_session_v2', JSON.stringify(currentUser)); }
function loadSession() {
  const s = localStorage.getItem('ikasi_session_v2');
  if (s) { currentUser = JSON.parse(s); return true; }
  return false;
}
function clearSession() { localStorage.removeItem('ikasi_session_v2'); currentUser = null; }

async function refreshAndGoHome() {
  showToast('Menyegarkan data...', 'success');
  if (window.dataSdk.fetchAll) await window.dataSdk.fetchAll();
  navigate('dashboard');
}

function navigate(page) { 
  currentPage = page; 
  if (window.innerWidth < 768 && isSidebarOpen) toggleSidebar();
  renderPage(); 
}

function toggleSidebar() {
  isSidebarOpen = !isSidebarOpen;
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (isSidebarOpen) {
    sidebar.classList.remove('-translate-x-full');
    backdrop.classList.remove('hidden');
  } else {
    sidebar.classList.add('-translate-x-full');
    backdrop.classList.add('hidden');
  }
}

function updateSidebarActiveState() {
  document.querySelectorAll('.sidebar-item').forEach(el => {
    if (el.dataset.page === currentPage) {
      el.classList.add('active', 'text-white');
      el.classList.remove('text-emerald-100', 'border-transparent');
      el.style.borderLeftColor = '#34d399';
    } else {
      el.classList.remove('active', 'text-white');
      el.classList.add('text-emerald-100');
      el.style.borderLeftColor = 'transparent';
    }
  });
}


/**
 * Validasi sesi terhadap database Supabase untuk mencegah Role Spoofing di localStorage
 */
async function validateAndLoadSession() {
  const s = localStorage.getItem('ikasi_session_v2');
  if (!s) {
    currentUser = null;
    return false;
  }
  try {
    const parsed = JSON.parse(s);
    if (!parsed || !parsed.id || !parsed.role) {
      clearSession();
      return false;
    }
    
    if (!supabaseClient) {
      currentUser = parsed;
      return true;
    }
    
    if (parsed.role === 'student') {
      const { data, error } = await supabaseClient
        .from('students')
        .select('id, name, grade, kelas, nis')
        .eq('id', parsed.id)
        .maybeSingle();
      if (error || !data) {
        clearSession();
        return false;
      }
      currentUser = { name: data.name, role: 'student', id: data.id, kelas: data.kelas, grade: data.grade };
      saveSession();
      return true;
    } else {
      const { data, error } = await supabaseClient
        .from('users')
        .select('id, name, email, role')
        .eq('id', parsed.id)
        .maybeSingle();
      if (error || !data) {
        clearSession();
        return false;
      }
      // Penting: Role selalu diambil dari database resmi untuk mencegah manipulasi localStorage
      currentUser = { name: data.name, role: data.role, id: data.id, email: data.email };
      saveSession();
      return true;
    }
  } catch (e) {
    clearSession();
    return false;
  }
}
window.validateAndLoadSession = validateAndLoadSession;

/**
 * Modal universal untuk mengubah profil, kata sandi, dan pengaturan biometrik
 */
function showAccountPasswordModal() {
  if (!currentUser) return;
  const existing = document.getElementById('account-password-modal');
  if (existing) existing.remove();

  const isStudent = currentUser.role === 'student';
  const roleLabel = currentUser.role === 'admin' ? 'Administrator' : currentUser.role === 'guru' ? 'Guru' : 'Siswa';
  const bioUserKey = currentUser.username || currentUser.email || currentUser.name;
  const isBioActive = !isStudent && window.BiometricAuth && window.BiometricAuth.isEnrolled(bioUserKey);

  const modal = document.createElement('div');
  modal.id = 'account-password-modal';
  modal.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 fade-in space-y-4 my-auto">
      <div class="flex justify-between items-center pb-3 border-b border-slate-100">
        <div class="flex items-center gap-2.5">
          <div class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <i data-lucide="${isStudent ? 'key' : 'user-cog'}" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="font-bold text-base text-slate-800">${isStudent ? 'Ubah Kata Sandi Akun' : 'Pengaturan Akun & Keamanan'}</h3>
            <p class="text-xs text-slate-500">${escapeHtml(currentUser.name)} (${roleLabel})</p>
          </div>
        </div>
        <button onclick="document.getElementById('account-password-modal').remove()" class="text-slate-400 hover:text-slate-600 p-1"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      
      <div class="space-y-3">
        ${!isStudent ? `
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">Nama Profil</label>
            <input id="acc-profile-name" type="text" value="${escapeHtml(currentUser.name)}" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-sm" placeholder="Nama lengkap">
          </div>
        ` : ''}
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">Kata Sandi Saat Ini</label>
          <input id="acc-pwd-old" type="password" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-sm" placeholder="${isStudent ? 'Masukkan kata sandi lama Anda' : 'Wajib diisi jika ingin ubah kata sandi'}">
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">Kata Sandi Baru</label>
          <input id="acc-pwd-new" type="password" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-sm" placeholder="Minimal 6 karakter">
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">Konfirmasi Kata Sandi Baru</label>
          <input id="acc-pwd-confirm" type="password" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-sm" placeholder="Ulangi kata sandi baru">
        </div>
      </div>
      
      <p id="acc-pwd-error" class="text-rose-600 text-xs font-medium hidden bg-rose-50 p-2.5 rounded-lg border border-rose-200"></p>
      
      <div class="flex gap-3 pt-1">
        <button onclick="document.getElementById('account-password-modal').remove()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-sm font-semibold transition">Tutup</button>
        <button id="acc-pwd-submit-btn" onclick="saveAccountPassword()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-emerald-200 transition">${isStudent ? 'Simpan Sandi Baru' : 'Simpan Perubahan'}</button>
      </div>

      ${!isStudent ? `
        <div class="pt-4 mt-2 border-t border-slate-200 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <i data-lucide="fingerprint" class="w-4 h-4 text-emerald-600"></i>
              <span class="font-bold text-sm text-slate-800">Login Cepat Biometrik</span>
            </div>
            <span id="bio-status-badge" class="px-2.5 py-0.5 rounded-full text-xs font-bold ${isBioActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}">
              ${isBioActive ? 'Aktif' : 'Belum Aktif'}
            </span>
          </div>
          <div id="bio-support-info" class="text-xs text-slate-500 hidden"></div>
          <div id="bio-section-body" class="space-y-2.5">
            ${isBioActive ? `
              <p class="text-xs text-slate-600 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                Sidik Jari / Face ID / Windows Hello aktif untuk akun ini pada perangkat ini.
              </p>
              <button type="button" onclick="disableBiometricFromModal()" class="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 py-2 rounded-xl text-xs font-bold transition">
                Nonaktifkan Biometrik
              </button>
            ` : `
              <div>
                <label class="block text-xs font-semibold text-slate-600 mb-1">Konfirmasi Password Saat Ini</label>
                <input id="bio-enroll-password" type="password" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-sm" placeholder="Masukkan password Anda untuk aktivasi">
              </div>
              <p id="bio-enroll-error" class="text-rose-600 text-xs font-medium hidden bg-rose-50 p-2 rounded-lg border border-rose-200"></p>
              <button id="bio-enroll-btn" type="button" onclick="enrollBiometricFromModal()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm">
                <i data-lucide="scan-face" class="w-4 h-4"></i> Aktifkan Sidik Jari / Face ID
              </button>
            `}
          </div>
        </div>
      ` : ''}
    </div>
  `;
  document.body.appendChild(modal);
  if (window.lucide) lucide.createIcons();

  if (!isStudent && window.BiometricAuth) {
    window.BiometricAuth.getSupportDetail().then(detail => {
      const infoEl = document.getElementById('bio-support-info');
      const bodyEl = document.getElementById('bio-section-body');
      if (!infoEl) return;
      if (!detail.supported) {
        infoEl.textContent = detail.reason;
        infoEl.className = 'text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5';
        infoEl.classList.remove('hidden');
        if (bodyEl) bodyEl.classList.add('hidden');
      } else if (!detail.platformAvailable && !isBioActive) {
        infoEl.textContent = detail.reason;
        infoEl.className = 'text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-2.5';
        infoEl.classList.remove('hidden');
      }
    });
  }
}
window.showAccountPasswordModal = showAccountPasswordModal;
window.showChangePasswordModal = showAccountPasswordModal; // Kompatibilitas mundur

async function enrollBiometricFromModal() {
  const passInput = document.getElementById('bio-enroll-password');
  const errEl = document.getElementById('bio-enroll-error');
  const btn = document.getElementById('bio-enroll-btn');
  if (!passInput || !errEl || !btn) return;

  errEl.classList.add('hidden');
  const password = passInput.value;
  if (!password) {
    errEl.textContent = 'Masukkan password Anda saat ini untuk mengaktifkan biometrik.';
    errEl.classList.remove('hidden');
    return;
  }

  btn.disabled = true;
  const origHtml = btn.innerHTML;
  btn.textContent = 'Memverifikasi...';

  try {
    const authIdentifier = currentUser.email || currentUser.username || currentUser.name;
    const { error } = typeof window.signInWithSupabaseAuth === 'function'
      ? await window.signInWithSupabaseAuth(authIdentifier, password)
      : await supabaseClient.auth.signInWithPassword({ email: toAuthEmail(authIdentifier), password });
    if (error) {
      errEl.textContent = 'Password saat ini tidak sesuai.';
      errEl.classList.remove('hidden');
      btn.disabled = false;
      btn.innerHTML = origHtml;
      return;
    }

    const bioUsername = currentUser.username || currentUser.email || currentUser.name;
    await window.BiometricAuth.enroll({
      username: bioUsername,
      password,
      nama: currentUser.name
    });

    showToast('Login Cepat Biometrik berhasil diaktifkan!', 'success');
    showAccountPasswordModal();
  } catch (err) {
    errEl.textContent = err?.message || 'Gagal mengaktifkan biometrik.';
    errEl.classList.remove('hidden');
    btn.disabled = false;
    btn.innerHTML = origHtml;
  }
}
window.enrollBiometricFromModal = enrollBiometricFromModal;

function disableBiometricFromModal() {
  if (!window.BiometricAuth || !currentUser) return;
  const bioKey = currentUser.username || currentUser.email || currentUser.name;
  window.BiometricAuth.unenroll(bioKey);
  if (currentUser.email) window.BiometricAuth.unenroll(currentUser.email);
  showToast('Login Cepat Biometrik dinonaktifkan di perangkat ini.', 'success');
  showAccountPasswordModal();
}
window.disableBiometricFromModal = disableBiometricFromModal;

async function saveAccountPassword() {
  const isStudent = currentUser.role === 'student';
  const nameInput = document.getElementById('acc-profile-name');
  const newName = nameInput ? nameInput.value.trim() : currentUser.name;
  const oldPwd = document.getElementById('acc-pwd-old').value;
  const newPwd = document.getElementById('acc-pwd-new').value;
  const confirmPwd = document.getElementById('acc-pwd-confirm').value;
  const errorEl = document.getElementById('acc-pwd-error');
  const btn = document.getElementById('acc-pwd-submit-btn');
  
  errorEl.classList.add('hidden');

  const wantsPasswordChange = Boolean(oldPwd || newPwd || confirmPwd);
  if (isStudent && !wantsPasswordChange) {
    errorEl.textContent = 'Harap isi semua kolom kata sandi';
    errorEl.classList.remove('hidden');
    return;
  }

  if (!isStudent && !newName) {
    errorEl.textContent = 'Nama profil tidak boleh kosong';
    errorEl.classList.remove('hidden');
    return;
  }

  if (wantsPasswordChange) {
    if (!oldPwd || !newPwd || !confirmPwd) {
      errorEl.textContent = 'Harap isi semua kolom kata sandi';
      errorEl.classList.remove('hidden');
      return;
    }
    if (newPwd.length < 6) {
      errorEl.textContent = 'Kata sandi baru minimal harus 6 karakter';
      errorEl.classList.remove('hidden');
      return;
    }
    if (newPwd !== confirmPwd) {
      errorEl.textContent = 'Konfirmasi kata sandi baru tidak cocok';
      errorEl.classList.remove('hidden');
      return;
    }
  }

  if (!isStudent && !wantsPasswordChange && newName === currentUser.name) {
    document.getElementById('account-password-modal')?.remove();
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  try {
    if (isStudent) {
      let record = allData.find(d => d.type === 'student' && d.__backendId === currentUser.id);
      if (!record && supabaseClient) {
        const { data } = await supabaseClient.from('students').select('*').eq('id', currentUser.id).maybeSingle();
        record = data;
      }
      if (!record) throw new Error('Data santri/siswa tidak ditemukan');
      const expectedOld = record.password || record.nis || '123456';

      const isMatch = await verifyPassword(oldPwd, expectedOld);
      if (!isMatch) {
        errorEl.textContent = 'Kata sandi saat ini (lama) tidak sesuai';
        errorEl.classList.remove('hidden');
        btn.disabled = false;
        btn.textContent = 'Simpan Sandi Baru';
        return;
      }

      const hashed = await hashPassword(newPwd);
      if (supabaseClient) {
        const { error } = await supabaseClient.from('students').update({ password: hashed }).eq('id', currentUser.id);
        if (error) throw error;
      }
      if (record) record.password = hashed;
      showToast('Kata sandi Anda berhasil diperbarui!', 'success');
    } else {
      if (wantsPasswordChange) {
        const authIdentifier = currentUser.email || currentUser.username || currentUser.name;
        const { error: verifyErr } = typeof window.signInWithSupabaseAuth === 'function'
          ? await window.signInWithSupabaseAuth(authIdentifier, oldPwd)
          : await supabaseClient.auth.signInWithPassword({ email: toAuthEmail(authIdentifier), password: oldPwd });
        if (verifyErr) {
          errorEl.textContent = 'Kata sandi saat ini (lama) tidak sesuai';
          errorEl.classList.remove('hidden');
          btn.disabled = false;
          btn.textContent = 'Simpan Perubahan';
          return;
        }

        const { error: updAuthErr } = await supabaseClient.auth.updateUser({ password: newPwd });
        if (updAuthErr) throw updAuthErr;

        // Hapus data biometrik lokal agar tidak terjadi mismatch password
        if (window.BiometricAuth) {
          window.BiometricAuth.unenroll(currentUser.username || currentUser.email || currentUser.name);
          if (currentUser.email) window.BiometricAuth.unenroll(currentUser.email);
        }
      }

      if (newName !== currentUser.name && supabaseClient) {
        const { error: nameErr } = await supabaseClient.from('users').update({ name: newName }).eq('id', currentUser.id);
        if (nameErr) throw nameErr;
        currentUser.name = newName;
        saveSession();
        const record = allData.find(d => (d.type === 'user' || d.type === 'teacher') && d.__backendId === currentUser.id);
        if (record) record.name = newName;
      }

      showToast(wantsPasswordChange ? 'Profil & kata sandi berhasil diperbarui!' : 'Profil berhasil diperbarui!', 'success');
      if (typeof render === 'function') render();
    }

    const modalEl = document.getElementById('account-password-modal');
    if (modalEl) modalEl.remove();
  } catch (err) {
    console.error('Save password error:', err);
    errorEl.textContent = err.message || 'Gagal menyimpan perubahan ke database';
    errorEl.classList.remove('hidden');
    btn.disabled = false;
    btn.textContent = isStudent ? 'Simpan Sandi Baru' : 'Simpan Perubahan';
  }
}
window.saveAccountPassword = saveAccountPassword;
