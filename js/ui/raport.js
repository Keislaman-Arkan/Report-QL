// ============ RAPORT PEMBELAJARAN AL-QUR'AN ============

const RAPORT_CATATAN_OPTIONS = [
  "Alhamdulillah, ananda menunjukkan perkembangan yang baik dalam belajar, membaca, dan menghafal Al-Qur'an. Pertahankan semangat dan terus tingkatkan kemampuannya.",
  "Alhamdulillah, ananda memiliki semangat belajar serta kemampuan membaca dan menghafal Al-Qur'an yang baik. Semoga semakin istiqamah dalam belajar.",
  "Alhamdulillah, ananda menunjukkan usaha yang cukup baik dalam belajar, membaca, dan menghafal Al-Qur'an. Terus tingkatkan kelancaran bacaan serta ketepatan penerapan tajwid nya.",
  "Alhamdulillah, ananda telah mengikuti pembelajaran Al-Qur'an dengan cukup baik. Terus berlatih untuk memperbaiki kualitas bacaan, makharijul huruf, dan panjang pendeknya.",
  "Ananda masih perlu meningkatkan semangat dan ketekunan dalam belajar, membaca, serta menghafal Al-Qur'an. Terus berlatih memperbaiki bacaan dan penerapan tajwid pada hukum bacaan mad thobi'I nya.",
  "Ananda masih membutuhkan bimbingan dan latihan secara rutin, khususnya dalam kelancaran membaca, bacaan panjang pendeknya, ketepatan huruf , dan bacaan tajwid lainnya."
];

const RAPORT_SIKAP_ASPEK = [
  { key: 'adab', label: 'Adab', indikator: "Menunjukan adab yang baik terhadap Al Qu'an dan Guru." },
  { key: 'kedisiplinan', label: 'Kedisiplinan', indikator: "Tertib, dan disiplin mengikuti kegiatan belajar Al Qur'an." },
  { key: 'semangat', label: 'Semangat', indikator: "Semangat, dan bersungguh sungguh dalam belajar." },
  { key: 'tanggungJawab', label: 'Tanggung Jawab', indikator: "Berusaha menyelesaikan tugas dan Target pembelajaran." },
  { key: 'kemandirian', label: 'Kemandirian', indikator: "Mempunyai inisiatif menghafal, membaca, dan mengulang tanpa selalu diarahkan." }
];

let raportFilterHalaqohId = '';
let raportFilterKelas = '';
let raportSearchQuery = '';
let raportShowAll = false;
let raportActiveSubTab = 'siswa'; // 'siswa' | 'pengaturan'
let editingRaportStudentId = null;

function hasActiveRaportFilter() {
  return Boolean(
    raportFilterHalaqohId ||
    raportFilterKelas ||
    (raportSearchQuery && raportSearchQuery.trim()) ||
    raportShowAll
  );
}

function showAllRaports() {
  raportShowAll = true;
  renderPage();
}

function resetRaportFilters() {
  raportFilterHalaqohId = '';
  raportFilterKelas = '';
  raportSearchQuery = '';
  raportShowAll = false;
  renderPage();
}

function handleRaportSearchInput(val) {
  raportSearchQuery = val;
  const area = document.getElementById('raport-content-area');
  if (area) {
    const isAdmin = currentUser.role === 'admin';
    const cfg = getRaportConfig();
    const halaqohList = getHalaqohList();
    const visibleHalaqohList = isAdmin
      ? halaqohList
      : halaqohList.filter(h =>
          h.teacher_id === currentUser.id ||
          (h.teacher_name && currentUser.name && h.teacher_name.toLowerCase() === currentUser.name.toLowerCase())
        );
    area.innerHTML = renderRaportListContentHtml(cfg, isAdmin, visibleHalaqohList);
    if (window.lucide) lucide.createIcons();
  }
}

function getRaportConfig() {
  const setting = allData.find(x => x.type === 'setting' && x.subject === 'raport_config');
  const data = setting?.data || {};
  return {
    schoolName: data.schoolName || 'SDIT ARKAN CENDEKIA',
    tahunPelajaran: data.tahunPelajaran || '2026/2027',
    semester: data.semester || 'GANJIL',
    semesterStart: data.semesterStart || '',
    semesterEnd: data.semesterEnd || '',
    tempat: data.tempat || 'Bekasi',
    tanggalCetak: data.tanggalCetak || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    koordinatorName: data.koordinatorName || 'Rifki Ihsanul Hakim, S.Pd.'
  };
}

function getRaportSemesterTarget(grade, semester) {
  const setting = allData.find(x => x.type === 'setting' && x.subject === 'raport_targets');
  const allTargets = setting?.data || {};
  const key = `${grade}_${semester}`;
  const t = allTargets[key] || {};
  return {
    iqroJilidAwal: parseInt(t.iqroJilidAwal) || 1,
    iqroHalAwal: parseInt(t.iqroHalAwal) || 1,
    iqroJilidAkhir: parseInt(t.iqroJilidAkhir) || 6,
    iqroHalAkhir: parseInt(t.iqroHalAkhir) || 30,
    suratAwal: t.suratAwal || 'An-Naas',
    suratAkhir: t.suratAkhir || 'Al Fajr'
  };
}

function getRaportGradeInfo(score) {
  const num = Number(score);
  if (isNaN(num)) return { predikat: '-', ket: '-' };
  if (num >= 90) return { predikat: 'A', ket: 'Mumtaz' };
  if (num >= 80) return { predikat: 'B', ket: 'Jayyid Jiddan' };
  if (num >= 75) return { predikat: 'C', ket: 'Jayyid' };
  return { predikat: 'D', ket: 'Rasib' };
}

function statusToRaportScore(status) {
  const s = normalizeReportStatus(status);
  if (s === 'Mumtaz') return 92;
  if (s === 'Jayyid jiddan') return 85;
  if (s === 'Jayyid') return 77;
  if (s === 'Rasib') return 70;
  return 85;
}

function getStudentHalaqohTeacher(studentId) {
  const list = getHalaqohList();
  const h = list.find(item => (item.student_ids || []).includes(studentId));
  return h ? (h.teacher_name || '') : '';
}

function getRaportSubjectKey(studentId, cfg) {
  const tp = String(cfg.tahunPelajaran || '2026/2027').replace(/[^a-zA-Z0-9]/g, '');
  const sem = String(cfg.semester || 'GANJIL').toUpperCase();
  return `raport_student_${tp}_${sem}_${studentId}`;
}

function computeDefaultRaportData(student, cfg) {
  const reports = getReports().filter(r => r.student_id === student.__backendId);
  const filtered = reports.filter(r => {
    const d = String(r.tanggal || '').slice(0, 10);
    if (cfg.semesterStart && d && d < cfg.semesterStart) return false;
    if (cfg.semesterEnd && d && d > cfg.semesterEnd) return false;
    return true;
  });

  const sortAsc = (a, b) => new Date(a.tanggal || 0) - new Date(b.tanggal || 0) || new Date(a.created_at || 0) - new Date(b.created_at || 0);
  const bacaanList = filtered.filter(r => r.report_type === 'iqro' || r.report_type === 'quran').sort(sortAsc);
  const hafalanList = filtered.filter(r => r.report_type === 'hafalan').sort(sortAsc);

  const avgScore = (arr) => {
    if (!arr.length) return 85;
    const sum = arr.reduce((acc, item) => acc + statusToRaportScore(item.status), 0);
    return Math.round(sum / arr.length);
  };

  const nilaiTahsin = avgScore(bacaanList);
  const nilaiHafalan = avgScore(hafalanList);

  let perkBacaanJenis = "Iqro'";
  let perkBacaanNilai1 = String(student.iqro_jilid || 1);
  let perkBacaanLabel2 = 'Hal';
  let perkBacaanNilai2 = String(student.iqro_halaman || 1);

  if (bacaanList.length > 0) {
    const lastB = bacaanList[bacaanList.length - 1];
    if (lastB.report_type === 'iqro') {
      perkBacaanJenis = "Iqro'";
      perkBacaanNilai1 = String(lastB.iqro_jilid || 1);
      perkBacaanLabel2 = 'Hal';
      perkBacaanNilai2 = String(lastB.iqro_halaman || 1);
    } else {
      perkBacaanJenis = "Al-Qur'an";
      perkBacaanNilai1 = lastB.surat || `Juz ${lastB.juz || 1}`;
      perkBacaanLabel2 = 'Ayat';
      perkBacaanNilai2 = String(lastB.ayat_sampai || lastB.ayat_dari || 1);
    }
  }

  let hafalSuratAwal = 'An-Naas';
  let hafalAyatAwal = '6';
  let hafalSuratAkhir = 'An-Naas';
  let hafalAyatAkhir = '6';
  if (hafalanList.length > 0) {
    const firstH = hafalanList[0];
    const lastH = hafalanList[hafalanList.length - 1];
    hafalSuratAwal = firstH.surat || '-';
    hafalAyatAwal = String(firstH.ayat_sampai || firstH.ayat_dari || '-');
    hafalSuratAkhir = lastH.surat || '-';
    hafalAyatAkhir = String(lastH.ayat_sampai || lastH.ayat_dari || '-');
  }

  return {
    guruName: getStudentHalaqohTeacher(student.__backendId) || currentUser?.name || 'Guru Qur\'an Learning',
    nilaiTahsin,
    nilaiHafalan,
    perkBacaanJenis,
    perkBacaanNilai1,
    perkBacaanLabel2,
    perkBacaanNilai2,
    hafalSuratAwal,
    hafalAyatAwal,
    hafalSuratAkhir,
    hafalAyatAkhir,
    fashih: nilaiTahsin,
    tartil: nilaiTahsin,
    lancar: nilaiTahsin,
    tajwid: nilaiTahsin,
    sikap: {
      adab: 'A',
      kedisiplinan: 'A',
      semangat: 'A',
      tanggungJawab: 'A',
      kemandirian: 'A'
    },
    catatan: RAPORT_CATATAN_OPTIONS[1],
    isSaved: false
  };
}

function getStudentRaportData(student, cfg) {
  const defaults = computeDefaultRaportData(student, cfg);
  const key = getRaportSubjectKey(student.__backendId, cfg);
  const saved = allData.find(x => x.type === 'setting' && x.subject === key)?.data;
  if (!saved) return defaults;
  return {
    ...defaults,
    ...saved,
    sikap: { ...defaults.sikap, ...(saved.sikap || {}) },
    // Selalu sinkronkan nama guru dari halaqoh jika belum di-override khusus
    guruName: saved.guruName || defaults.guruName,
    isSaved: true
  };
}

function renderRaport(el) {
  if (!currentUser || currentUser.role === 'student' || currentUser.role === 'visitor') return;

  const isAdmin = currentUser.role === 'admin';
  if (!isAdmin && !isRaportGuruEnabled()) {
    el.innerHTML = `
      <div class="fade-in min-h-[70vh] flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl p-8 md:p-12 max-w-md w-full text-center shadow-sm border border-slate-100">
          <div class="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i data-lucide="construction" class="w-8 h-8"></i>
          </div>
          <h2 class="text-xl font-bold text-slate-800 mb-2">Raport dalam pengembangan</h2>
          <p class="text-sm text-slate-500">Fitur Raport saat ini belum diaktifkan untuk Guru. Silakan hubungi Admin apabila sudah siap digunakan.</p>
        </div>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  const cfg = getRaportConfig();
  const halaqohList = getHalaqohList();
  const visibleHalaqohList = isAdmin
    ? halaqohList
    : halaqohList.filter(h =>
        h.teacher_id === currentUser.id ||
        (h.teacher_name && currentUser.name && h.teacher_name.toLowerCase() === currentUser.name.toLowerCase())
      );

  const classes = getAllClassesFlat();

  el.innerHTML = `
  <div class="fade-in max-w-7xl mx-auto space-y-6">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h2 class="text-2xl font-bold text-slate-800 flex items-center gap-2.5">
          <div class="p-2 bg-emerald-100 rounded-xl text-emerald-700"><i data-lucide="award" class="w-6 h-6"></i></div>
          Raport Pembelajaran Al-Qur'an
        </h2>
        <p class="text-slate-500 text-sm mt-1">
          ${escapeHtml(cfg.schoolName)} &bull; Tahun Pelajaran <strong>${escapeHtml(cfg.tahunPelajaran)}</strong> &bull; Semester <strong>${escapeHtml(cfg.semester)}</strong>
        </p>
      </div>
      ${raportActiveSubTab === 'siswa' ? `
        <button onclick="printFilteredRaports()" class="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md transition flex items-center justify-center gap-2">
          <i data-lucide="printer" class="w-4 h-4"></i> Cetak Semua (Filter Aktif)
        </button>
      ` : ''}
    </div>

    ${isAdmin ? `
      <div class="flex gap-1 border-b border-slate-200">
        <button onclick="raportActiveSubTab='siswa';renderPage()" class="px-5 py-3 text-sm font-semibold transition ${raportActiveSubTab==='siswa' ? 'border-b-2 border-emerald-600 text-emerald-700' : 'text-slate-500 hover:text-slate-700'}">Daftar &amp; Input Raport Siswa</button>
        <button onclick="raportActiveSubTab='pengaturan';renderPage()" class="px-5 py-3 text-sm font-semibold transition ${raportActiveSubTab==='pengaturan' ? 'border-b-2 border-emerald-600 text-emerald-700' : 'text-slate-500 hover:text-slate-700'}">Pengaturan &amp; Target Semester</button>
      </div>
    ` : ''}

    ${raportActiveSubTab === 'pengaturan' && isAdmin ? renderRaportSettingsSection(cfg) : `
      <div class="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-slate-100">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Filter Raport Siswa</span>
          ${hasActiveRaportFilter() ? `<button type="button" onclick="resetRaportFilters()" class="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"><i data-lucide="x-circle" class="w-3.5 h-3.5"></i> Reset Filter</button>` : ''}
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">Cari Nama / NIS Siswa</label>
            <input type="text" value="${escapeHtml(raportSearchQuery)}" oninput="handleRaportSearchInput(this.value)" placeholder="Ketik nama atau NIS..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">Filter Halaqoh</label>
            <select onchange="raportFilterHalaqohId=this.value;raportShowAll=false;renderPage()" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
              <option value="">Semua Halaqoh</option>
              ${visibleHalaqohList.map(h => `<option value="${escapeHtml(h.id)}" ${raportFilterHalaqohId===h.id?'selected':''}>${escapeHtml(h.name)} (${escapeHtml(h.teacher_name || '-')})</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">Filter Kelas</label>
            <select onchange="raportFilterKelas=this.value;raportShowAll=false;renderPage()" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
              <option value="">Semua Kelas</option>
              ${classes.map(c => `<option value="${escapeHtml(c)}" ${raportFilterKelas===c?'selected':''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <div id="raport-content-area">
        ${renderRaportListContentHtml(cfg, isAdmin, visibleHalaqohList)}
      </div>
    `}
  </div>
  <div id="raport-modal-slot"></div>
  `;
  if (window.lucide) lucide.createIcons();
}

function renderRaportListContentHtml(cfg, isAdmin, visibleHalaqohList) {
  if (!hasActiveRaportFilter()) {
    return `
      <div class="bg-white rounded-2xl p-10 md:p-14 text-center shadow-sm border border-slate-100">
        <div class="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <i data-lucide="award" class="w-8 h-8"></i>
        </div>
        <h3 class="text-lg font-bold text-slate-800 mb-2">Pilih Halaqoh, Kelas, atau Cari Siswa Terlebih Dahulu</h3>
        <p class="text-sm text-slate-500 max-w-md mx-auto mb-6">
          Untuk menjaga performa tetap cepat, daftar raport siswa hanya dimuat setelah Anda memilih <strong>Halaqoh</strong>, <strong>Kelas</strong>, atau mengetikkan <strong>Nama / NIS Siswa</strong>.
        </p>
        <button type="button" onclick="showAllRaports()" class="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition">
          <i data-lucide="list" class="w-4 h-4"></i> Tampilkan Semua Siswa
        </button>
      </div>
    `;
  }

  const halaqohList = getHalaqohList();
  let filteredStudents = getStudents();
  if (!isAdmin && visibleHalaqohList.length > 0 && !raportFilterHalaqohId) {
    const allowedIds = new Set(visibleHalaqohList.flatMap(h => h.student_ids || []));
    filteredStudents = filteredStudents.filter(s => allowedIds.has(s.__backendId));
  }
  if (raportFilterHalaqohId) {
    const h = halaqohList.find(x => x.id === raportFilterHalaqohId);
    const ids = new Set(h?.student_ids || []);
    filteredStudents = filteredStudents.filter(s => ids.has(s.__backendId));
  }
  if (raportFilterKelas) {
    filteredStudents = filteredStudents.filter(s => s.kelas === raportFilterKelas);
  }
  if (raportSearchQuery.trim()) {
    const q = raportSearchQuery.toLowerCase().trim();
    filteredStudents = filteredStudents.filter(s =>
      (s.name || '').toLowerCase().includes(q) ||
      (s.nis || '').toLowerCase().includes(q)
    );
  }
  filteredStudents = [...filteredStudents].sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  return `
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="overflow-x-auto w-full">
        <table class="w-full text-sm min-w-[820px]">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="text-left px-5 py-3.5 font-semibold text-slate-600">Siswa</th>
              <th class="text-left px-5 py-3.5 font-semibold text-slate-600">Kelas</th>
              <th class="text-left px-5 py-3.5 font-semibold text-slate-600">Guru QL</th>
              <th class="text-center px-4 py-3.5 font-semibold text-slate-600">Nilai Harian</th>
              <th class="text-center px-4 py-3.5 font-semibold text-slate-600">Praktik Tahsin</th>
              <th class="text-center px-4 py-3.5 font-semibold text-slate-600">Status</th>
              <th class="text-center px-5 py-3.5 font-semibold text-slate-600">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            ${filteredStudents.length ? filteredStudents.map(st => {
              const rd = getStudentRaportData(st, cfg);
              const avgHarian = Math.round((Number(rd.nilaiTahsin) + Number(rd.nilaiHafalan)) / 2);
              const avgPraktik = Math.round((Number(rd.fashih) + Number(rd.tartil) + Number(rd.lancar) + Number(rd.tajwid)) / 4);
              const infoH = getRaportGradeInfo(avgHarian);
              const infoP = getRaportGradeInfo(avgPraktik);
              return `
                <tr class="hover:bg-slate-50/60 transition">
                  <td class="px-5 py-3">
                    <div class="font-bold text-slate-800">${escapeHtml(st.name)}</div>
                    <div class="text-xs text-slate-400">NIS: ${escapeHtml(st.nis || '-')}</div>
                  </td>
                  <td class="px-5 py-3 text-slate-600">${escapeHtml(st.kelas || st.grade || '-')}</td>
                  <td class="px-5 py-3 text-slate-600 text-xs">${escapeHtml(rd.guruName || '-')}</td>
                  <td class="px-4 py-3 text-center">
                    <span class="font-bold text-slate-800">${avgHarian}</span>
                    <span class="text-xs text-slate-500 ml-1">(${infoH.predikat})</span>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span class="font-bold text-slate-800">${avgPraktik}</span>
                    <span class="text-xs text-slate-500 ml-1">(${infoP.predikat})</span>
                  </td>
                  <td class="px-4 py-3 text-center">
                    ${rd.isSaved
                      ? '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">Sudah Diedit</span>'
                      : '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">Otomatis</span>'}
                  </td>
                  <td class="px-5 py-3 text-center whitespace-nowrap">
                    <div class="inline-flex items-center gap-1.5">
                      <button onclick="openRaportEditorModal('${escapeHtml(st.__backendId)}')" class="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold transition inline-flex items-center gap-1">
                        <i data-lucide="edit-3" class="w-3.5 h-3.5"></i> Isi / Edit
                      </button>
                      <button onclick="printSingleRaport('${escapeHtml(st.__backendId)}')" class="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold transition inline-flex items-center gap-1">
                        <i data-lucide="printer" class="w-3.5 h-3.5"></i> Cetak A4
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') : '<tr><td colspan="7" class="px-5 py-12 text-center text-slate-400">Tidak ada siswa yang sesuai dengan filter.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderRaportSettingsSection(cfg) {
  const grades = Object.keys(getGradeKelasMap());
  return `
    <div class="space-y-6">
      <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 mb-5 border-b border-slate-100">
          <div>
            <h3 class="font-bold text-slate-800 text-lg">Identitas &amp; Periode Raport</h3>
            <p class="text-xs text-slate-500">Digunakan untuk kop, tanggal penyerahan, dan filter riwayat nilai semester.</p>
          </div>
          <button onclick="saveRaportConfig()" class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5">
            <i data-lucide="save" class="w-4 h-4"></i> Simpan Identitas Raport
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Sekolah</label>
            <input id="rc-school" type="text" value="${escapeHtml(cfg.schoolName)}" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Tahun Pelajaran</label>
            <input id="rc-tahun" type="text" value="${escapeHtml(cfg.tahunPelajaran)}" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm" placeholder="2026/2027">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Semester Aktif</label>
            <select id="rc-semester" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white">
              <option value="GANJIL" ${cfg.semester==='GANJIL'?'selected':''}>GANJIL</option>
              <option value="GENAP" ${cfg.semester==='GENAP'?'selected':''}>GENAP</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Tanggal Mulai Semester (Opsional)</label>
            <input id="rc-start" type="date" value="${escapeHtml(cfg.semesterStart)}" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Tanggal Akhir Semester (Opsional)</label>
            <input id="rc-end" type="date" value="${escapeHtml(cfg.semesterEnd)}" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Koordinator QL</label>
            <input id="rc-koordinator" type="text" value="${escapeHtml(cfg.koordinatorName)}" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Tempat Penyerahan</label>
            <input id="rc-tempat" type="text" value="${escapeHtml(cfg.tempat)}" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Tanggal Cetak Raport</label>
            <input id="rc-tanggal" type="text" value="${escapeHtml(cfg.tanggalCetak)}" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm" placeholder="23 Desember 2026">
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 mb-5 border-b border-slate-100">
          <div>
            <h3 class="font-bold text-slate-800 text-lg">Target Pembelajaran Per Semester (${escapeHtml(cfg.semester)})</h3>
            <p class="text-xs text-slate-500">Target khusus Raport Semester (terpisah dari target 1 tahun di Statistik &amp; Dashboard).</p>
          </div>
          <button onclick="saveRaportTargets('${escapeHtml(cfg.semester)}')" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5">
            <i data-lucide="save" class="w-4 h-4"></i> Simpan Target Semester
          </button>
        </div>
        <div class="space-y-4">
          ${grades.map((grade, idx) => {
            const t = getRaportSemesterTarget(grade, cfg.semester);
            return `
              <div class="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div class="font-bold text-slate-800 text-sm">${escapeHtml(grade)}</div>
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                  <div class="flex flex-wrap items-center gap-2 bg-white p-3 rounded-lg border border-slate-200">
                    <span class="font-semibold text-emerald-700 w-full sm:w-auto">Iqro' Mulai:</span>
                    <span>Jld</span>
                    <input id="rt-iq-ja-${idx}" type="number" min="1" max="6" value="${t.iqroJilidAwal}" class="w-14 px-2 py-1 border rounded-lg text-center">
                    <span>Hal</span>
                    <input id="rt-iq-ha-${idx}" type="number" min="1" max="120" value="${t.iqroHalAwal}" class="w-16 px-2 py-1 border rounded-lg text-center">
                    <span class="font-semibold text-slate-500">s/d</span>
                    <span>Jld</span>
                    <input id="rt-iq-jb-${idx}" type="number" min="1" max="6" value="${t.iqroJilidAkhir}" class="w-14 px-2 py-1 border rounded-lg text-center">
                    <span>Hal</span>
                    <input id="rt-iq-hb-${idx}" type="number" min="1" max="120" value="${t.iqroHalAkhir}" class="w-16 px-2 py-1 border rounded-lg text-center">
                  </div>
                  <div class="flex flex-wrap items-center gap-2 bg-white p-3 rounded-lg border border-slate-200">
                    <span class="font-semibold text-purple-700">Hafalan Mulai Surat:</span>
                    <input id="rt-hf-a-${idx}" type="text" value="${escapeHtml(t.suratAwal)}" class="flex-1 min-w-[110px] px-2.5 py-1 border rounded-lg">
                    <span class="font-semibold text-slate-500">s/d Surat:</span>
                    <input id="rt-hf-b-${idx}" type="text" value="${escapeHtml(t.suratAkhir)}" class="flex-1 min-w-[110px] px-2.5 py-1 border rounded-lg">
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

async function saveRaportConfig() {
  const payload = {
    schoolName: document.getElementById('rc-school').value.trim() || 'SDIT ARKAN CENDEKIA',
    tahunPelajaran: document.getElementById('rc-tahun').value.trim() || '2026/2027',
    semester: document.getElementById('rc-semester').value || 'GANJIL',
    semesterStart: document.getElementById('rc-start').value || '',
    semesterEnd: document.getElementById('rc-end').value || '',
    koordinatorName: document.getElementById('rc-koordinator').value.trim() || '',
    tempat: document.getElementById('rc-tempat').value.trim() || 'Bekasi',
    tanggalCetak: document.getElementById('rc-tanggal').value.trim() || ''
  };
  await upsertRaportSetting('raport_config', payload);
  showToast('Identitas Raport berhasil disimpan', 'success');
  renderPage();
}

async function saveRaportTargets(semester) {
  const grades = Object.keys(getGradeKelasMap());
  const existing = allData.find(x => x.type === 'setting' && x.subject === 'raport_targets');
  const nextData = { ...(existing?.data || {}) };

  grades.forEach((grade, idx) => {
    nextData[`${grade}_${semester}`] = {
      iqroJilidAwal: parseInt(document.getElementById(`rt-iq-ja-${idx}`).value) || 1,
      iqroHalAwal: parseInt(document.getElementById(`rt-iq-ha-${idx}`).value) || 1,
      iqroJilidAkhir: parseInt(document.getElementById(`rt-iq-jb-${idx}`).value) || 6,
      iqroHalAkhir: parseInt(document.getElementById(`rt-iq-hb-${idx}`).value) || 30,
      suratAwal: document.getElementById(`rt-hf-a-${idx}`).value.trim() || 'An-Naas',
      suratAkhir: document.getElementById(`rt-hf-b-${idx}`).value.trim() || 'Al Fajr'
    };
  });

  await upsertRaportSetting('raport_targets', nextData);
  showToast(`Target Raport Semester ${semester} berhasil disimpan`, 'success');
  renderPage();
}

async function upsertRaportSetting(subject, data) {
  const existing = allData.find(x => x.type === 'setting' && x.subject === subject);
  if (existing) {
    existing.data = data;
    return await window.dataSdk.update(existing);
  }
  return await window.dataSdk.create({
    type: 'setting',
    subject,
    data,
    name:'',email:'',password:'',role:'',kelas:0,target_juz:0,iqro_jilid:0,iqro_halaman:0,juz:0,surat:'',ayat_dari:0,ayat_sampai:0,status:'',tanggal:'',student_id:'',report_type:'',nip:'',phone:'',address:'',specialization:'',setting_kelas:0,target_iqro_jilid:0,target_iqro_halaman:0,target_hafalan_juz:0,target_surat_awal:'',target_surat_akhir:'',target_ayat_awal:0,target_ayat_akhir:0,standar_ketuntasan:0
  });
}

function openRaportEditorModal(studentId) {
  const student = getStudents().find(s => s.__backendId === studentId);
  if (!student) return;
  editingRaportStudentId = studentId;
  const cfg = getRaportConfig();
  const rd = getStudentRaportData(student, cfg);
  const slot = document.getElementById('raport-modal-slot');
  if (!slot) return;

  slot.innerHTML = `
  <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-3 md:p-6 overflow-y-auto">
    <div class="bg-white rounded-2xl w-full max-w-3xl shadow-2xl p-5 md:p-6 fade-in my-auto max-h-[92vh] overflow-y-auto space-y-5">
      <div class="flex justify-between items-center pb-3 border-b border-slate-100">
        <div>
          <h3 class="font-bold text-lg text-slate-800">Edit Raport: ${escapeHtml(student.name)}</h3>
          <p class="text-xs text-slate-500">NIS: ${escapeHtml(student.nis || '-')} &bull; Kelas: ${escapeHtml(student.kelas || '-')} &bull; Semester ${escapeHtml(cfg.semester)}</p>
        </div>
        <button onclick="document.getElementById('raport-modal-slot').innerHTML=''" class="text-slate-400 hover:text-slate-600 p-1"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="md:col-span-2">
          <label class="block text-xs font-semibold text-slate-600 mb-1">Guru Qur'an Learning (Sesuai Halaqoh)</label>
          <input id="re-guru" type="text" value="${escapeHtml(rd.guruName)}" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm">
        </div>

        <div class="p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-2.5">
          <div class="font-bold text-xs text-emerald-800 uppercase">1. Tahsinul Qur'an</div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nilai Harian (Angka 0-100)</label>
            <input id="re-ntahsin" type="number" min="0" max="100" value="${rd.nilaiTahsin}" class="w-full px-3 py-1.5 border rounded-lg text-sm bg-white">
          </div>
          <div class="grid grid-cols-4 gap-1.5 text-xs">
            <input id="re-pb-j" type="text" value="${escapeHtml(rd.perkBacaanJenis)}" class="px-2 py-1.5 border rounded-lg bg-white" placeholder="Iqro'">
            <input id="re-pb-1" type="text" value="${escapeHtml(rd.perkBacaanNilai1)}" class="px-2 py-1.5 border rounded-lg bg-white" placeholder="Jilid">
            <input id="re-pb-l" type="text" value="${escapeHtml(rd.perkBacaanLabel2)}" class="px-2 py-1.5 border rounded-lg bg-white" placeholder="Hal">
            <input id="re-pb-2" type="text" value="${escapeHtml(rd.perkBacaanNilai2)}" class="px-2 py-1.5 border rounded-lg bg-white" placeholder="17">
          </div>
        </div>

        <div class="p-3.5 bg-purple-50/60 rounded-xl border border-purple-200 space-y-2.5">
          <div class="font-bold text-xs text-purple-800 uppercase">2. Tahfidzul Qur'an</div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nilai Harian (Angka 0-100)</label>
            <input id="re-nhafalan" type="number" min="0" max="100" value="${rd.nilaiHafalan}" class="w-full px-3 py-1.5 border rounded-lg text-sm bg-white">
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div class="flex gap-1 items-center">
              <span class="text-slate-500">Awal:</span>
              <input id="re-hf-sa" type="text" value="${escapeHtml(rd.hafalSuratAwal)}" class="w-full px-2 py-1.5 border rounded-lg bg-white">
              <input id="re-hf-aa" type="text" value="${escapeHtml(rd.hafalAyatAwal)}" class="w-12 px-1.5 py-1.5 border rounded-lg bg-white text-center">
            </div>
            <div class="flex gap-1 items-center">
              <span class="text-slate-500">s/d:</span>
              <input id="re-hf-sb" type="text" value="${escapeHtml(rd.hafalSuratAkhir)}" class="w-full px-2 py-1.5 border rounded-lg bg-white">
              <input id="re-hf-ab" type="text" value="${escapeHtml(rd.hafalAyatAkhir)}" class="w-12 px-1.5 py-1.5 border rounded-lg bg-white text-center">
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <div class="font-bold text-xs text-slate-700 uppercase">Nilai Praktik Bacaan</div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div><label class="text-slate-600">A. Fashih</label><input id="re-fashih" type="number" min="0" max="100" value="${rd.fashih}" class="w-full mt-0.5 px-2.5 py-1.5 border rounded-lg bg-white"></div>
            <div><label class="text-slate-600">B. Tartil</label><input id="re-tartil" type="number" min="0" max="100" value="${rd.tartil}" class="w-full mt-0.5 px-2.5 py-1.5 border rounded-lg bg-white"></div>
            <div><label class="text-slate-600">C. Lancar</label><input id="re-lancar" type="number" min="0" max="100" value="${rd.lancar}" class="w-full mt-0.5 px-2.5 py-1.5 border rounded-lg bg-white"></div>
            <div><label class="text-slate-600">D. Tajwid</label><input id="re-tajwid" type="number" min="0" max="100" value="${rd.tajwid}" class="w-full mt-0.5 px-2.5 py-1.5 border rounded-lg bg-white"></div>
          </div>
        </div>

        <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <div class="font-bold text-xs text-slate-700 uppercase">Penilaian Sikap</div>
          <div class="space-y-1.5 text-xs">
            ${RAPORT_SIKAP_ASPEK.map(a => `
              <div class="flex items-center justify-between gap-2">
                <span class="text-slate-700 font-medium">${a.label}</span>
                <select id="re-sikap-${a.key}" class="px-2.5 py-1 border rounded-lg bg-white font-bold">
                  ${['A','B','C','D'].map(p => `<option value="${p}" ${(rd.sikap[a.key]||'A')===p?'selected':''}>${p}</option>`).join('')}
                </select>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="space-y-2">
        <label class="block text-xs font-bold text-slate-700 uppercase">Opsional Catatan Guru (6 Pilihan)</label>
        <select onchange="if(this.value) document.getElementById('re-catatan').value=this.value" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white">
          <option value="">-- Pilih template catatan untuk diisikan ke kolom di bawah --</option>
          ${RAPORT_CATATAN_OPTIONS.map((opt, i) => `<option value="${escapeHtml(opt)}">Opsi ${i+1}: ${escapeHtml(opt.slice(0, 85))}...</option>`).join('')}
        </select>
        <textarea id="re-catatan" rows="3" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm">${escapeHtml(rd.catatan)}</textarea>
      </div>

      <div class="flex gap-3 pt-2">
        <button type="button" onclick="resetStudentRaportToAuto('${studentId}')" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition">Hitung Ulang dari Riwayat</button>
        <button type="button" onclick="saveStudentRaport('${studentId}')" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-sm font-semibold shadow-md transition">Simpan Raport</button>
        <button type="button" onclick="saveStudentRaport('${studentId}', true)" class="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-md transition">Simpan &amp; Cetak A4</button>
      </div>
    </div>
  </div>`;
  if (window.lucide) lucide.createIcons();
}

async function resetStudentRaportToAuto(studentId) {
  const student = getStudents().find(s => s.__backendId === studentId);
  if (!student) return;
  const cfg = getRaportConfig();
  const def = computeDefaultRaportData(student, cfg);
  document.getElementById('re-ntahsin').value = def.nilaiTahsin;
  document.getElementById('re-nhafalan').value = def.nilaiHafalan;
  document.getElementById('re-pb-j').value = def.perkBacaanJenis;
  document.getElementById('re-pb-1').value = def.perkBacaanNilai1;
  document.getElementById('re-pb-l').value = def.perkBacaanLabel2;
  document.getElementById('re-pb-2').value = def.perkBacaanNilai2;
  document.getElementById('re-hf-sa').value = def.hafalSuratAwal;
  document.getElementById('re-hf-aa').value = def.hafalAyatAwal;
  document.getElementById('re-hf-sb').value = def.hafalSuratAkhir;
  document.getElementById('re-hf-ab').value = def.hafalAyatAkhir;
  showToast('Nilai & perkembangan dimuat ulang dari riwayat', 'success');
}

async function saveStudentRaport(studentId, andPrint = false) {
  const student = getStudents().find(s => s.__backendId === studentId);
  if (!student) return;
  const cfg = getRaportConfig();
  const subjectKey = getRaportSubjectKey(studentId, cfg);

  const payload = {
    guruName: document.getElementById('re-guru').value.trim(),
    nilaiTahsin: parseInt(document.getElementById('re-ntahsin').value) || 0,
    nilaiHafalan: parseInt(document.getElementById('re-nhafalan').value) || 0,
    perkBacaanJenis: document.getElementById('re-pb-j').value.trim(),
    perkBacaanNilai1: document.getElementById('re-pb-1').value.trim(),
    perkBacaanLabel2: document.getElementById('re-pb-l').value.trim(),
    perkBacaanNilai2: document.getElementById('re-pb-2').value.trim(),
    hafalSuratAwal: document.getElementById('re-hf-sa').value.trim(),
    hafalAyatAwal: document.getElementById('re-hf-aa').value.trim(),
    hafalSuratAkhir: document.getElementById('re-hf-sb').value.trim(),
    hafalAyatAkhir: document.getElementById('re-hf-ab').value.trim(),
    fashih: parseInt(document.getElementById('re-fashih').value) || 0,
    tartil: parseInt(document.getElementById('re-tartil').value) || 0,
    lancar: parseInt(document.getElementById('re-lancar').value) || 0,
    tajwid: parseInt(document.getElementById('re-tajwid').value) || 0,
    sikap: {
      adab: document.getElementById('re-sikap-adab').value,
      kedisiplinan: document.getElementById('re-sikap-kedisiplinan').value,
      semangat: document.getElementById('re-sikap-semangat').value,
      tanggungJawab: document.getElementById('re-sikap-tanggungJawab').value,
      kemandirian: document.getElementById('re-sikap-kemandirian').value
    },
    catatan: document.getElementById('re-catatan').value.trim()
  };

  await upsertRaportSetting(subjectKey, payload);
  showToast('Data Raport siswa berhasil disimpan', 'success');
  const slot = document.getElementById('raport-modal-slot');
  if (slot) slot.innerHTML = '';
  if (andPrint) {
    printSingleRaport(studentId);
  }
}

function buildSingleRaportA4Html(student, cfg, isLast) {
  const rd = getStudentRaportData(student, cfg);
  const t = getRaportSemesterTarget(student.grade, cfg.semester);

  const nTahsin = Number(rd.nilaiTahsin) || 0;
  const nHafalan = Number(rd.nilaiHafalan) || 0;
  const avgHarian = Math.round((nTahsin + nHafalan) / 2);

  const gTahsin = getRaportGradeInfo(nTahsin);
  const gHafalan = getRaportGradeInfo(nHafalan);
  const gAvgHarian = getRaportGradeInfo(avgHarian);

  const nFashih = Number(rd.fashih) || 0;
  const nTartil = Number(rd.tartil) || 0;
  const nLancar = Number(rd.lancar) || 0;
  const nTajwid = Number(rd.tajwid) || 0;
  const avgPraktik = Math.round((nFashih + nTartil + nLancar + nTajwid) / 4);

  const gFashih = getRaportGradeInfo(nFashih);
  const gTartil = getRaportGradeInfo(nTartil);
  const gLancar = getRaportGradeInfo(nLancar);
  const gTajwid = getRaportGradeInfo(nTajwid);
  const gAvgPraktik = getRaportGradeInfo(avgPraktik);

  return `
  <div class="raport-a4-page" style="${isLast ? 'page-break-after: auto;' : 'page-break-after: always;'}">
    <div>
      <div class="rp-header">
        <div class="rp-title">LAPORAN PERKEMBANGAN PEMBELAJARAN AL QUR'AN</div>
        <div class="rp-school">${escapeHtml(cfg.schoolName)}</div>
        <div class="rp-year">TAHUN PELAJARAN ${escapeHtml(cfg.tahunPelajaran)}</div>
      </div>

      <table class="rp-meta">
        <tr>
          <td class="lbl">NAMA</td><td class="col">:</td><td class="val"><strong>${escapeHtml((student.name || '').toUpperCase())}</strong></td>
          <td class="lbl">KELAS</td><td class="col">:</td><td class="val"><strong>${escapeHtml((student.kelas || student.grade || '-').toUpperCase())}</strong></td>
        </tr>
        <tr>
          <td class="lbl">NIS</td><td class="col">:</td><td class="val"><strong>${escapeHtml(student.nis || '-')}</strong></td>
          <td class="lbl">SEMESTER</td><td class="col">:</td><td class="val"><strong>${escapeHtml(cfg.semester)}</strong></td>
        </tr>
      </table>

      <div class="rp-target">
        <div class="rp-target-title">TARGET PEMBELAJARAN</div>
        <table class="rp-target-table">
          <tr>
            <td class="nw" style="width: 44%;">1. Siswa mampu membaca mulai dengan Iqro' Jilid</td>
            <td class="c nw" style="width: 5%;"><strong>${t.iqroJilidAwal}</strong></td>
            <td class="c nw" style="width: 9%;">halaman</td>
            <td class="c nw" style="width: 5%;"><strong>${t.iqroHalAwal}</strong></td>
            <td class="nw" style="width: 19%;">sampai dengan Iqro'</td>
            <td class="c nw" style="width: 5%;"><strong>${t.iqroJilidAkhir}</strong></td>
            <td class="c nw" style="width: 8%;">halaman</td>
            <td class="c nw" style="width: 5%;"><strong>${t.iqroHalAkhir}</strong></td>
          </tr>
          <tr>
            <td class="nw">2. Siswa mampu menghafal mulai dari surat</td>
            <td colspan="3" class="nw" style="padding-left: 8px;"><strong>${escapeHtml(t.suratAwal)}</strong></td>
            <td class="nw">sampai dengan surat</td>
            <td colspan="3" class="nw" style="padding-left: 8px;"><strong>${escapeHtml(t.suratAkhir)}</strong></td>
          </tr>
        </table>
      </div>

      <table class="rp-grid rp-main-table">
        <thead>
          <tr>
            <th rowspan="2" style="width: 24%;">PEMBELAJARAN</th>
            <th colspan="2" style="width: 18%;">NILAI HARIAN</th>
            <th rowspan="2" style="width: 14%;">KET</th>
            <th colspan="4" style="width: 44%;">PERKEMBANGAN</th>
          </tr>
          <tr>
            <th style="width: 9%;">ANGKA</th>
            <th style="width: 9%;">PREDIKAT</th>
            <th style="width: 13%;"></th>
            <th style="width: 14%;"></th>
            <th style="width: 7%;"></th>
            <th style="width: 10%;"></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1. Tahsinul Qur'an</td>
            <td class="c">${nTahsin}</td>
            <td class="c">${gTahsin.predikat}</td>
            <td class="c">${gTahsin.ket}</td>
            <td class="c">${escapeHtml(rd.perkBacaanJenis)}</td>
            <td class="c"><strong>${escapeHtml(rd.perkBacaanNilai1)}</strong></td>
            <td class="c">${escapeHtml(rd.perkBacaanLabel2)}</td>
            <td class="c"><strong>${escapeHtml((rd.perkBacaanJenis || '').toLowerCase().includes('qur') && String(rd.perkBacaanNilai2 || '').includes('-') ? String(rd.perkBacaanNilai2).split('-').pop().trim() : rd.perkBacaanNilai2)}</strong></td>
          </tr>
          <tr>
            <td>2. Tahfidzul Qur'an</td>
            <td class="c">${nHafalan}</td>
            <td class="c">${gHafalan.predikat}</td>
            <td class="c">${gHafalan.ket}</td>
            <td class="c">Hafal surat</td>
            <td class="c"><strong>${escapeHtml(rd.hafalSuratAwal)}</strong></td>
            <td class="c">:</td>
            <td class="c"><strong>${escapeHtml(rd.hafalAyatAwal)}</strong></td>
          </tr>
          <tr class="bold-row">
            <td class="c">RATA-RATA NILAI HARIAN</td>
            <td class="c">${avgHarian}</td>
            <td class="c">${gAvgHarian.predikat}</td>
            <td class="c">${gAvgHarian.ket}</td>
            <td class="c" style="font-weight: normal;">s.d. surat</td>
            <td class="c">${escapeHtml(rd.hafalSuratAkhir)}</td>
            <td class="c">:</td>
            <td class="c">${escapeHtml(rd.hafalAyatAkhir)}</td>
          </tr>
        </tbody>
      </table>

      <div class="rp-two-col">
        <div class="rp-col-left">
          <table class="rp-grid">
            <thead>
              <tr><th colspan="5" style="padding: 6px 4px;">NILAI PRAKTIK BACAAN</th></tr>
              <tr>
                <th colspan="2" style="width: 44%;">PRAKTIK BACAAN</th>
                <th style="width: 16%;">ANGKA</th>
                <th style="width: 17%;">PREDIKAT</th>
                <th style="width: 23%;">KET</th>
              </tr>
            </thead>
            <tbody>
              <tr><td class="c" style="width: 10%;">A.</td><td>Fashih</td><td class="c">${nFashih}</td><td class="c">${gFashih.predikat}</td><td class="c">${gFashih.ket}</td></tr>
              <tr><td class="c">B.</td><td>Tartil</td><td class="c">${nTartil}</td><td class="c">${gTartil.predikat}</td><td class="c">${gTartil.ket}</td></tr>
              <tr><td class="c">C.</td><td>Lancar</td><td class="c">${nLancar}</td><td class="c">${gLancar.predikat}</td><td class="c">${gLancar.ket}</td></tr>
              <tr><td class="c">D.</td><td>Tajwid</td><td class="c">${nTajwid}</td><td class="c">${gTajwid.predikat}</td><td class="c">${gTajwid.ket}</td></tr>
              <tr class="bold-row">
                <td colspan="2" class="c">RATA-RATA TAHSIN</td>
                <td class="c">${avgPraktik}</td>
                <td class="c">${gAvgPraktik.predikat}</td>
                <td class="c">${gAvgPraktik.ket}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="rp-col-right">
          <table class="rp-grid">
            <thead>
              <tr><th colspan="3" style="padding: 6px 4px;">PENILAIAN SIKAP</th></tr>
              <tr>
                <th style="width: 28%;">ASPEK PENILAIAN</th>
                <th style="width: 56%;">INDIKATOR</th>
                <th style="width: 16%;">PREDIKAT</th>
              </tr>
            </thead>
            <tbody>
              ${RAPORT_SIKAP_ASPEK.map(a => `
                <tr>
                  <td class="c">${a.label}</td>
                  <td class="c" style="font-size: 8.8pt; line-height: 1.25;">${a.indikator}</td>
                  <td class="c"><strong>${escapeHtml(rd.sikap[a.key] || 'A')}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <table class="rp-grid" style="margin-top: 10px;">
        <thead><tr><th>CATATAN GURU</th></tr></thead>
        <tbody>
          <tr>
            <td class="rp-catatan-box">${escapeHtml(rd.catatan || '-')}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="rp-footer">
      <div class="rp-date-place">
        <div>Diberikan di :</div>
        <div>${escapeHtml(cfg.tempat)}, ${escapeHtml(cfg.tanggalCetak)}</div>
      </div>
      <div class="rp-sigs">
        <div class="rp-sig-box">
          <div class="rp-sig-line">.........................................</div>
          <div class="rp-sig-role">Orang tua Siswa/i</div>
        </div>
        <div class="rp-sig-box">
          <div class="rp-sig-line">${escapeHtml(rd.guruName || 'Guru Qur\'an Learning')}</div>
          <div class="rp-sig-role">Guru Qur'an Learning</div>
        </div>
        <div class="rp-sig-box">
          <div class="rp-sig-line">${escapeHtml(cfg.koordinatorName)}</div>
          <div class="rp-sig-role">Koordinator QL</div>
        </div>
      </div>
    </div>
  </div>`;
}

function openRaportPrintWindow(studentsList) {
  if (!studentsList.length) {
    showToast('Tidak ada siswa untuk dicetak', 'warning');
    return;
  }
  const cfg = getRaportConfig();
  const pagesHtml = studentsList
    .map((st, idx) => buildSingleRaportA4Html(st, cfg, idx === studentsList.length - 1))
    .join('');

  const html = `<!DOCTYPE html>
  <html lang="id">
  <head>
    <meta charset="utf-8">
    <title>Cetak Raport Al-Qur'an - ${escapeHtml(cfg.tahunPelajaran)}</title>
    <style>
      @page { size: A4 portrait; margin: 10mm 12mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { margin: 0; padding: 0; font-family: Calibri, 'Segoe UI', Arial, sans-serif; color: #0f172a; background: #e2e8f0; }
      .no-print { background: #1e293b; color: #fff; padding: 10px 16px; display: flex; justify-content: center; align-items: center; gap: 12px; position: sticky; top: 0; z-index: 50; font-size: 13px; }
      .no-print button { background: #059669; color: #fff; border: none; padding: 8px 18px; border-radius: 8px; font-weight: bold; cursor: pointer; }
      .raport-a4-page {
        width: 186mm;
        min-height: 274mm;
        margin: 10px auto;
        background: #fff;
        padding: 4mm 2mm;
        display: flex;
        flex-direction: column;
      }
      @media print {
        body { background: #fff; }
        .no-print { display: none !important; }
        .raport-a4-page { width: 100%; min-height: auto; margin: 0; padding: 0; }
      }
      .rp-header { text-align: center; margin-bottom: 24px; }
      .rp-title { font-size: 12.5pt; font-weight: 800; letter-spacing: 0.2px; }
      .rp-school { font-size: 11.5pt; font-weight: 800; margin-top: 2px; }
      .rp-year { font-size: 11pt; font-weight: 800; margin-top: 2px; }
      .rp-meta { width: 100%; border-collapse: collapse; font-size: 9.5pt; margin-bottom: 10px; }
      .rp-meta td { padding: 2px 3px; }
      .rp-meta td.lbl { width: 12%; font-weight: 700; }
      .rp-meta td.col { width: 2%; font-weight: 700; }
      .rp-meta td.val { width: 36%; }
      .rp-target { margin-bottom: 10px; font-size: 8.8pt; }
      .rp-target-title { font-weight: 800; margin-bottom: 3px; font-size: 9.2pt; }
      .rp-target-table { width: 100%; border-collapse: collapse; }
      .rp-target-table td { padding: 2px 2px; }
      .rp-target-table td.nw { white-space: nowrap; }
      .rp-target-table td.c { text-align: center; }
      .rp-grid { width: 100%; border-collapse: collapse; font-size: 9.2pt; }
      .rp-grid th, .rp-grid td { border: 1px solid #0f172a; padding: 4px 6px; }
      .rp-grid th { background: #f8fafc; font-weight: 800; text-align: center; font-size: 8.8pt; }
      .rp-grid td.c { text-align: center; }
      .rp-grid tr.bold-row td { font-weight: 800; }
      .rp-two-col { display: flex; gap: 10px; margin-top: 10px; align-items: stretch; }
      .rp-col-left { width: 45%; }
      .rp-col-right { width: 55%; }
      .rp-col-left table, .rp-col-right table { height: 100%; }
      .rp-catatan-box { text-align: center; font-weight: 700; font-size: 9.5pt; padding: 14px 12px !important; line-height: 1.45; min-height: 54px; }
      .rp-footer { margin-top: 16px; font-size: 9pt; }
      .rp-date-place { width: 32%; margin-left: auto; text-align: center; margin-bottom: 8px; line-height: 1.35; }
      .rp-sigs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
      .rp-sig-box { border: 1px solid #0f172a; border-radius: 14px; height: 74px; padding: 8px 8px 6px 8px; display: flex; flex-direction: column; justify-content: flex-end; text-align: center; }
      .rp-sig-line { font-weight: 800; text-decoration: underline; font-size: 8.8pt; }
      .rp-sig-role { font-style: italic; font-size: 8.3pt; margin-top: 2px; }
    </style>
  </head>
  <body>
    <div class="no-print">
      <span>Pratinjau Cetak Raport A4 (${studentsList.length} halaman) &bull; Gunakan ukuran kertas A4 Portrait, Margin Default</span>
      <button onclick="window.print()">Cetak / Simpan PDF</button>
    </div>
    ${pagesHtml}
  </body>
  </html>`;

  const w = window.open('', '_blank');
  if (w) {
    w.document.write(html);
    w.document.close();
  }
}

function printSingleRaport(studentId) {
  const st = getStudents().find(s => s.__backendId === studentId);
  if (!st) return;
  openRaportPrintWindow([st]);
}

function printFilteredRaports() {
  if (!hasActiveRaportFilter()) {
    showToast('Pilih filter Halaqoh, Kelas, atau cari siswa terlebih dahulu sebelum mencetak', 'warning');
    return;
  }
  const isAdmin = currentUser.role === 'admin';
  const halaqohList = getHalaqohList();
  const visibleHalaqohList = isAdmin
    ? halaqohList
    : halaqohList.filter(h =>
        h.teacher_id === currentUser.id ||
        (h.teacher_name && currentUser.name && h.teacher_name.toLowerCase() === currentUser.name.toLowerCase())
      );

  let students = getStudents();
  if (!isAdmin && visibleHalaqohList.length > 0 && !raportFilterHalaqohId) {
    const allowedIds = new Set(visibleHalaqohList.flatMap(h => h.student_ids || []));
    students = students.filter(s => allowedIds.has(s.__backendId));
  }
  if (raportFilterHalaqohId) {
    const h = halaqohList.find(x => x.id === raportFilterHalaqohId);
    const ids = new Set(h?.student_ids || []);
    students = students.filter(s => ids.has(s.__backendId));
  }
  if (raportFilterKelas) {
    students = students.filter(s => s.kelas === raportFilterKelas);
  }
  if (raportSearchQuery.trim()) {
    const q = raportSearchQuery.toLowerCase().trim();
    students = students.filter(s => (s.name || '').toLowerCase().includes(q) || (s.nis || '').toLowerCase().includes(q));
  }
  students = [...students].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  openRaportPrintWindow(students);
}
