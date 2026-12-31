const dbUrl = window.SUPABASE_URL || localStorage.getItem('SUPABASE_URL') || '';
const dbKey = window.SUPABASE_ANON_KEY || localStorage.getItem('SUPABASE_ANON_KEY') || '';
let supabaseClient = null;
if (dbUrl && dbKey && !dbUrl.includes('MASUKKAN_') && !dbKey.includes('MASUKKAN_')) {
  supabaseClient = window.supabase.createClient(dbUrl, dbKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: 'ql_supabase_auth_v1',
      storage: window.localStorage
    }
  });
}

window.elementSdk = {
  init: function(config) { if (config && config.onConfigChange) config.onConfigChange(config.defaultConfig || {}); },
  setConfig: function(cfg) {}
};

window.dataSdk = {
  init: async function(handler) {
    window._dataHandler = handler;
    if (supabaseClient && currentUser && ['student', 'guru', 'admin'].includes(currentUser.role)) {
      await this.fetchAll();
    }
    return { isOk: true };
  },

  // Helper untuk menarik seluruh baris data dari tabel Supabase dengan pagination otomatis,
  // mengatasi batas default 1.000 data per query dari PostgREST/Supabase.
  fetchTableAll: async function(tableName) {
    if (!supabaseClient) return [];
    let allRows = [];
    let from = 0;
    const step = 1000;
    while (true) {
      const { data, error } = await supabaseClient
        .from(tableName)
        .select('*')
        .range(from, from + step - 1);
      
      if (error) {
        console.error(`Gagal mengambil data dari tabel ${tableName}:`, error);
        break;
      }
      if (data && data.length > 0) {
        allRows.push(...data);
        if (data.length < step) break;
        from += step;
      } else {
        break;
      }
    }
    return allRows;
  },
  
  fetchAll: async function() {
    if (!supabaseClient) return;
    if (!currentUser || !['student', 'guru', 'admin'].includes(currentUser.role)) {
      return;
    }
    try {
      let usersData = [];
      let studentsData = [];
      let reportsData = [];
      let settingsData = [];

      // Keamanan Tingkat Lanjut: Isolasi Data Santri / Siswa (SEC-AUD-01)
      // Jika role adalah Siswa, hanya muat profil & laporan miliknya sendiri
      if (currentUser.role === 'student') {
        const [studentRes, reportsRes, settingsRows] = await Promise.all([
          supabaseClient.from('students').select('*').eq('id', currentUser.id),
          supabaseClient.from('reports').select('*').eq('student_id', currentUser.id),
          this.fetchTableAll('settings')
        ]);
        studentsData = studentRes.data || [];
        reportsData = reportsRes.data || [];
        settingsData = settingsRows || [];
        // Akun guru/users TIDAK dimuat ke browser siswa
      } else {
        // Role Guru / Admin memuat data lengkap untuk pengelolaan kurikulum
        [usersData, studentsData, reportsData, settingsData] = await Promise.all([
          this.fetchTableAll('users'),
          this.fetchTableAll('students'),
          this.fetchTableAll('reports'),
          this.fetchTableAll('settings')
        ]);
      }

      let combinedData = [];
      usersData.forEach(u => combinedData.push({...u, __backendId: u.id, type: u.role === 'guru' ? 'teacher' : 'user'}));
      studentsData.forEach(s => combinedData.push({...s, __backendId: s.id, type: 'student'}));
      reportsData.forEach(r => combinedData.push({...r, __backendId: r.id, type: 'report'}));
      settingsData.forEach(set => combinedData.push({...set, __backendId: set.id, type: 'setting'}));
      
      if(window._dataHandler) window._dataHandler.onDataChanged(combinedData);
    } catch (e) {
      console.error("Gagal mengambil data dari Supabase", e);
    }
  },

  create: async function(data, skipFetch = false) {
    if (!supabaseClient) return { isOk: false, error: 'Koneksi database Supabase belum terhubung.' };
    let table = '', payload = {};
    if (data.type === 'student') {
      table = 'students';
      payload = { name: data.name, grade: data.grade, kelas: data.kelas, nis: data.nis, password: data.password, class_updated_at: data.class_updated_at, iqro_jilid: data.iqro_jilid, iqro_halaman: data.iqro_halaman, target_juz: data.target_juz, target_hafalan_surat: data.target_hafalan_surat, target_hafalan_ayat_dari: data.target_hafalan_ayat_dari, target_hafalan_ayat_sampai: data.target_hafalan_ayat_sampai };
    } else if (data.type === 'report') {
      table = 'reports';
      payload = { student_id: data.student_id, report_type: data.report_type, tanggal: data.tanggal, status: data.status, iqro_jilid: data.iqro_jilid, iqro_halaman: data.iqro_halaman, juz: data.juz, surat: data.surat, ayat_dari: data.ayat_dari, ayat_sampai: data.ayat_sampai, catatan: data.catatan };
    } else if (data.type === 'teacher' || data.type === 'user') {
      table = 'users';
      payload = { name: data.name, email: data.email, password: data.password, role: data.role, nip: data.nip, phone: data.phone, specialization: data.specialization };
    } else if (data.type === 'setting') {
      table = 'settings';
      payload = { subject: data.subject, data: data.data };
    }
    
    // Pastikan kata sandi selalu di-hash sebelum disimpan
    if (payload.password && typeof hashPassword === 'function' && !payload.password.startsWith('sha256:')) {
      payload.password = await hashPassword(payload.password);
    }
    
    // Pastikan kata sandi selalu di-hash sebelum disimpan
    if (payload.password && typeof hashPassword === 'function' && !payload.password.startsWith('sha256:')) {
      payload.password = await hashPassword(payload.password);
    }
    const { data: insertedData, error } = await supabaseClient.from(table).insert([payload]).select();
    if (error) {
      console.error(`Gagal insert ke tabel ${table}:`, error);
    }
    if (!error && !skipFetch) await this.fetchAll();
    return { isOk: !error, error: error?.message || null };
  },

  update: async function(data, skipFetch = false) {
    if (!supabaseClient) return { isOk: false, error: 'Koneksi database Supabase belum terhubung.' };
    let table = '', payload = {};
    if (data.type === 'student') {
      table = 'students';
      payload = { name: data.name, grade: data.grade, kelas: data.kelas, nis: data.nis, password: data.password, class_updated_at: data.class_updated_at, iqro_jilid: data.iqro_jilid, iqro_halaman: data.iqro_halaman, target_juz: data.target_juz, target_hafalan_surat: data.target_hafalan_surat, target_hafalan_ayat_dari: data.target_hafalan_ayat_dari, target_hafalan_ayat_sampai: data.target_hafalan_ayat_sampai };
    } else if (data.type === 'teacher' || data.type === 'user') {
      table = 'users';
      payload = { name: data.name, email: data.email, password: data.password, role: data.role, nip: data.nip, phone: data.phone, specialization: data.specialization };
    } else if (data.type === 'setting') {
      table = 'settings';
      payload = { data: data.data }; 
    } else if (data.type === 'report') {
      table = 'reports';
      payload = { student_id: data.student_id, report_type: data.report_type, tanggal: data.tanggal, status: data.status, iqro_jilid: data.iqro_jilid, iqro_halaman: data.iqro_halaman, juz: data.juz, surat: data.surat, ayat_dari: data.ayat_dari, ayat_sampai: data.ayat_sampai, catatan: data.catatan };
    }
    
    // Pastikan kata sandi baru selalu di-hash saat update
    if (payload.password && typeof hashPassword === 'function' && !payload.password.startsWith('sha256:')) {
      payload.password = await hashPassword(payload.password);
    }
    
    // Pastikan kata sandi baru selalu di-hash saat update
    if (payload.password && typeof hashPassword === 'function' && !payload.password.startsWith('sha256:')) {
      payload.password = await hashPassword(payload.password);
    }
    const { error } = await supabaseClient.from(table).update(payload).eq('id', data.__backendId);
    if (error) {
      console.error(`Gagal update tabel ${table}:`, error);
    }
    if (!error && !skipFetch) await this.fetchAll();
    return { isOk: !error, error: error?.message || null };
  },

  delete: async function(data, skipFetch = false) {
    if (!supabaseClient) return { isOk: false, error: 'Koneksi database Supabase belum terhubung.' };
    let table = '';
    if (data.type === 'student') table = 'students';
    else if (data.type === 'report') table = 'reports';
    else if (data.type === 'teacher' || data.type === 'user') table = 'users';
    else if (data.type === 'setting') table = 'settings';
    const { error } = await supabaseClient.from(table).delete().eq('id', data.__backendId);
    if (error) {
      console.error(`Gagal delete tabel ${table}:`, error);
    }
    if (!error && !skipFetch) await this.fetchAll();
    return { isOk: !error, error: error?.message || null };
  }
};
