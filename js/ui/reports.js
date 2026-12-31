// ============ FORMS REPORT BACAAN & HAFALAN ============
function renderReportBacaan(el) {
  if (currentUser.role === 'visitor') return;
  el.innerHTML = `
  <div class="fade-in max-w-7xl mx-auto">
    <h2 class="text-2xl font-bold text-slate-800 mb-6">Input Laporan Bacaan</h2>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-slate-100">
        <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><div class="p-1.5 bg-emerald-100 rounded-lg"><i data-lucide="book" class="w-4 h-4 text-emerald-600"></i></div> Bacaan Iqro'</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">Siswa</label>
            <div class="relative w-full">
              <input type="text" id="search-ri-student" placeholder="Ketik nama siswa untuk mencari..." class="w-full pl-4 pr-10 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none" autocomplete="off" oninput="filterStudents('ri', this.value)" onfocus="filterStudents('ri', this.value)">
              <button type="button" id="clear-ri-student-btn" onclick="clearStudentSearch('ri')" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 hidden" title="Hapus pilihan siswa">
                <i data-lucide="x" class="w-4 h-4"></i>
              </button>
              <input type="hidden" id="ri-student" value="">
              <div id="dropdown-ri-student" class="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto hidden"></div>
            </div>
          </div>
          <div id="ri-warning-container" class="hidden"></div>
          <div class="grid grid-cols-2 gap-4"><div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Jilid</label><input id="ri-jilid" type="number" value="1" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm"></div><div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Halaman</label><input id="ri-hal" type="number" value="1" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm"></div></div>
          <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Tanggal</label><input id="ri-date" type="date" value="${today()}" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm"></div>
          <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Status</label><select id="ri-status" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"><option value="Mumtaz">Mumtaz</option><option value="Jayyid jiddan">Jayyid jiddan</option><option value="Jayyid">Jayyid</option><option value="Rasib">Rasib</option></select></div>
          <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Catatan Guru</label><textarea id="ri-catatan" class="w-full px-4 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Masukkan catatan perkembangan bacaan siswa..."></textarea></div>
          <button onclick="saveReportIqro()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold shadow-md transition">Simpan Laporan Iqro</button>
        </div>
      </div>
      
      <div class="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-slate-100">
        <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><div class="p-1.5 bg-blue-100 rounded-lg"><i data-lucide="scroll" class="w-4 h-4 text-blue-600"></i></div> Bacaan Al-Qur'an</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">Siswa</label>
            <div class="relative w-full">
              <input type="text" id="search-rq-student" placeholder="Ketik nama siswa untuk mencari..." class="w-full pl-4 pr-10 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none" autocomplete="off" oninput="filterStudents('rq', this.value)" onfocus="filterStudents('rq', this.value)">
              <button type="button" id="clear-rq-student-btn" onclick="clearStudentSearch('rq')" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 hidden" title="Hapus pilihan siswa">
                <i data-lucide="x" class="w-4 h-4"></i>
              </button>
              <input type="hidden" id="rq-student" value="">
              <div id="dropdown-rq-student" class="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto hidden"></div>
            </div>
          </div>
          <div id="rq-warning-container" class="hidden"></div>
          <div class="grid grid-cols-2 gap-4">
            <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Juz</label><select id="rq-juz" onchange="updateQuranSuratDropdown()" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white">${Array.from({length:30},(_,i)=>`<option value="${i+1}">Juz ${i+1}</option>`).join('')}</select></div>
            <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Surat</label><select id="rq-surat" onchange="updateQuranAyatMax()" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"></select></div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Dari Ayat</label><input id="rq-ayat-dari" type="number" min="1" value="1" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm"></div>
            <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Sampai</label><input id="rq-ayat-sampai" type="number" min="1" value="1" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm"></div>
          </div>
          <button type="button" onclick="openQuranViewerFromForm('rq')" class="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold transition shadow-sm">
            <i data-lucide="book-open" class="w-4 h-4"></i> Lihat Teks Surat & Ayat (Mushaf)
          </button>
          <div class="grid grid-cols-2 gap-4">
             <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Tanggal</label><input id="rq-date" type="date" value="${today()}" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm"></div>
             <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Status</label><select id="rq-status" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"><option value="Mumtaz">Mumtaz</option><option value="Jayyid jiddan">Jayyid jiddan</option><option value="Jayyid">Jayyid</option><option value="Rasib">Rasib</option></select></div>
          </div>
          <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Catatan Guru</label><textarea id="rq-catatan" class="w-full px-4 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Masukkan catatan perkembangan bacaan siswa..."></textarea></div>
          <button onclick="saveReportQuran()" class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-md transition">Simpan Laporan Qur'an</button>
        </div>
      </div>
    </div>
  </div>`;
  setTimeout(() => { updateQuranSuratDropdown(); if(window.lucide) lucide.createIcons(); }, 100);
}

function renderReportHafalan(el) {
  if (currentUser.role === 'visitor') return;
  el.innerHTML = `
  <div class="fade-in max-w-2xl mx-auto">
    <h2 class="text-2xl font-bold text-slate-800 mb-6">Input Laporan Hafalan</h2>
    <div class="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-slate-100">
      <div class="space-y-5">
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1.5">Siswa</label>
          <div class="relative w-full">
            <input type="text" id="search-rh-student" placeholder="Ketik nama siswa untuk mencari..." class="w-full pl-4 pr-10 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none" autocomplete="off" oninput="filterStudents('rh', this.value)" onfocus="filterStudents('rh', this.value)">
            <button type="button" id="clear-rh-student-btn" onclick="clearStudentSearch('rh')" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 hidden" title="Hapus pilihan siswa">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
            <input type="hidden" id="rh-student" value="">
            <div id="dropdown-rh-student" class="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto hidden"></div>
          </div>
        </div>
        <div id="rh-warning-container" class="hidden"></div>
        <div class="grid grid-cols-2 gap-4">
            <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Juz</label><select id="rh-juz" onchange="updateSuratDropdownH()" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white">${Array.from({length:30},(_,i)=>`<option value="${i+1}">Juz ${i+1}</option>`).join('')}</select></div>
            <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Surat</label><select id="rh-surat" onchange="updateAyatMaxH()" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"></select></div>
        </div>
        <div class="grid grid-cols-2 gap-4">
            <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Dari Ayat</label><input id="rh-ayat-dari" type="number" min="1" value="1" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm"></div>
            <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Sampai</label><input id="rh-ayat-sampai" type="number" min="1" value="1" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm"></div>
        </div>
        <button type="button" onclick="openQuranViewerFromForm('rh')" class="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold transition shadow-sm">
          <i data-lucide="book-open" class="w-4 h-4"></i> Lihat Teks Surat & Ayat (Mushaf)
        </button>
        <div class="grid grid-cols-2 gap-4">
            <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Tanggal</label><input id="rh-date" type="date" value="${today()}" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm"></div>
            <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Status</label><select id="rh-status" class="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"><option value="Mumtaz">Mumtaz</option><option value="Jayyid jiddan">Jayyid jiddan</option><option value="Jayyid">Jayyid</option><option value="Rasib">Rasib</option></select></div>
        </div>
        <div><label class="block text-sm font-semibold text-slate-700 mb-1.5">Catatan Guru</label><textarea id="rh-catatan" class="w-full px-4 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none" placeholder="Masukkan catatan perkembangan hafalan siswa..."></textarea></div>
        <button onclick="saveReportHafalan()" class="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-semibold shadow-md mt-2 transition">Simpan Laporan Hafalan</button>
      </div>
    </div>
  </div>`;
  setTimeout(() => { updateSuratDropdownH(); if(window.lucide) lucide.createIcons(); }, 100);
}

function updateQuranSuratDropdown() { const j=parseInt(document.getElementById('rq-juz').value); document.getElementById('rq-surat').innerHTML=getSuratByJuz(j).map(s=>`<option value="${s.name}">${s.name}</option>`).join(''); updateQuranAyatMax(); }
function updateQuranAyatMax() { const j=parseInt(document.getElementById('rq-juz').value), s=document.getElementById('rq-surat').value, mx=getAyatCount(j,s); const m1=document.getElementById('rq-ayat-sampai'), m2=document.getElementById('rq-ayat-dari'); if(m1) m1.max=mx; if(m2) m2.max=mx; if(m1 && parseInt(m1.value) > mx) m1.value=mx; }
function updateSuratDropdownH() { const j=parseInt(document.getElementById('rh-juz').value); document.getElementById('rh-surat').innerHTML=getSuratByJuz(j).map(s=>`<option value="${s.name}">${s.name}</option>`).join(''); updateAyatMaxH(); }
function updateAyatMaxH() { const j=parseInt(document.getElementById('rh-juz').value), s=document.getElementById('rh-surat').value, mx=getAyatCount(j,s); const m1=document.getElementById('rh-ayat-sampai'); const m2=document.getElementById('rh-ayat-dari'); if(m1) m1.max=mx; if(m2) m2.max=mx; if(m1 && parseInt(m1.value) > mx) m1.value=mx; }

async function saveReportIqro(){
  const st=document.getElementById('ri-student').value;
  if(!st){showToast('Pilih siswa dari daftar pencarian terlebih dahulu','warning'); return;}
  const catatan = document.getElementById('ri-catatan').value.trim();
  const res = await window.dataSdk.create({type:'report',report_type:'iqro',student_id:st,iqro_jilid:parseInt(document.getElementById('ri-jilid').value),iqro_halaman:parseInt(document.getElementById('ri-hal').value),status:document.getElementById('ri-status').value,tanggal:document.getElementById('ri-date').value,catatan:catatan,name:'',email:'',password:'',role:'',kelas:0,target_juz:0,juz:0,surat:'',ayat_dari:0,ayat_sampai:0,subject:'iqro',nip:'',phone:'',address:'',specialization:'',target_iqro_jilid:0,target_iqro_halaman:0,target_hafalan_juz:0,target_surat_awal:'',target_surat_akhir:'',target_ayat_awal:0,target_ayat_akhir:0,standar_ketuntasan:0,setting_kelas:0});
  if (res && res.isOk) {
    showToast('Laporan Iqro berhasil disimpan', 'success');
    document.getElementById('ri-student').value='';
    document.getElementById('search-ri-student').value='';
    document.getElementById('ri-catatan').value='';
    const clearBtn = document.getElementById('clear-ri-student-btn');
    if (clearBtn) clearBtn.classList.add('hidden');
    const warn = document.getElementById('ri-warning-container');
    if (warn) { warn.innerHTML = ''; warn.classList.add('hidden'); }
  } else {
    showToast('Gagal menyimpan laporan: ' + (res?.error || 'Periksa koneksi database Supabase'), 'error');
  }
}
async function saveReportQuran(){
  const st=document.getElementById('rq-student').value;
  if(!st){showToast('Pilih siswa dari daftar pencarian terlebih dahulu','warning'); return;}
  const catatan = document.getElementById('rq-catatan').value.trim();
  const res = await window.dataSdk.create({type:'report',report_type:'quran',student_id:st,juz:parseInt(document.getElementById('rq-juz').value),surat:document.getElementById('rq-surat').value,ayat_dari:parseInt(document.getElementById('rq-ayat-dari').value),ayat_sampai:parseInt(document.getElementById('rq-ayat-sampai').value),status:document.getElementById('rq-status').value,tanggal:document.getElementById('rq-date').value,catatan:catatan,name:'',email:'',password:'',role:'',kelas:0,target_juz:0,iqro_jilid:0,iqro_halaman:0,subject:'',nip:'',phone:'',address:'',specialization:'',target_iqro_jilid:0,target_iqro_halaman:0,target_hafalan_juz:0,target_surat_awal:'',target_surat_akhir:'',target_ayat_awal:0,target_ayat_akhir:0,standar_ketuntasan:0,setting_kelas:0});
  if (res && res.isOk) {
    showToast('Laporan Quran berhasil disimpan', 'success');
    document.getElementById('rq-student').value='';
    document.getElementById('search-rq-student').value='';
    document.getElementById('rq-catatan').value='';
    const clearBtn = document.getElementById('clear-rq-student-btn');
    if (clearBtn) clearBtn.classList.add('hidden');
    const warn = document.getElementById('rq-warning-container');
    if (warn) { warn.innerHTML = ''; warn.classList.add('hidden'); }
  } else {
    showToast('Gagal menyimpan laporan: ' + (res?.error || 'Periksa koneksi database Supabase'), 'error');
  }
}
async function saveReportHafalan(){
  const st=document.getElementById('rh-student').value;
  if(!st){showToast('Pilih siswa dari daftar pencarian terlebih dahulu','warning'); return;}
  const catatan = document.getElementById('rh-catatan').value.trim();
  const res = await window.dataSdk.create({type:'report',report_type:'hafalan',student_id:st,juz:parseInt(document.getElementById('rh-juz').value),surat:document.getElementById('rh-surat').value,ayat_dari:parseInt(document.getElementById('rh-ayat-dari').value),ayat_sampai:parseInt(document.getElementById('rh-ayat-sampai').value),status:document.getElementById('rh-status').value,tanggal:document.getElementById('rh-date').value,catatan:catatan,name:'',email:'',password:'',role:'',kelas:0,target_juz:0,iqro_jilid:0,iqro_halaman:0,subject:'',nip:'',phone:'',address:'',specialization:'',target_iqro_jilid:0,target_iqro_halaman:0,target_hafalan_juz:0,target_surat_awal:'',target_surat_akhir:'',target_ayat_awal:0,target_ayat_akhir:0,standar_ketuntasan:0,setting_kelas:0});
  if (res && res.isOk) {
    showToast('Laporan Hafalan berhasil disimpan', 'success');
    document.getElementById('rh-student').value='';
    document.getElementById('search-rh-student').value='';
    document.getElementById('rh-catatan').value='';
    const clearBtn = document.getElementById('clear-rh-student-btn');
    if (clearBtn) clearBtn.classList.add('hidden');
    const warn = document.getElementById('rh-warning-container');
    if (warn) { warn.innerHTML = ''; warn.classList.add('hidden'); }
  } else {
    showToast('Gagal menyimpan laporan: ' + (res?.error || 'Periksa koneksi database Supabase'), 'error');
  }
}

let reportSearchQuery = "";
let reportShowAll = false;

function hasActiveReportFilter() {
  return Boolean(
    reportFilterType ||
    reportFilterGrade ||
    reportFilterClass ||
    (reportSearchQuery && reportSearchQuery.trim()) ||
    reportShowAll
  );
}

function showAllReports() {
  reportShowAll = true;
  renderPage();
}

function resetReportFilters() {
  reportFilterType = '';
  reportFilterGrade = '';
  reportFilterClass = '';
  reportSearchQuery = '';
  reportShowAll = false;
  renderPage();
}

function toggleNoteExpansion(el) {
  if (el.classList.contains('truncate')) {
    el.classList.remove('truncate', 'max-w-[200px]');
    el.classList.add('whitespace-normal', 'break-words');
  } else {
    el.classList.remove('whitespace-normal', 'break-words');
    el.classList.add('truncate', 'max-w-[200px]');
  }
}

function setReportFilter(field, val) {
  if (field === 'type') reportFilterType = val;
  if (field === 'grade') { reportFilterGrade = val; reportFilterClass = ''; }
  if (field === 'kelas') reportFilterClass = val;
  reportShowAll = false;
  renderPage();
}

function handleReportTableSearch(val) {
  reportSearchQuery = val;
  const container = document.getElementById('report-content-area');
  if (container) {
    container.innerHTML = renderReportContentHtml();
    if (window.lucide) lucide.createIcons();
  }
}

function getFilteredLatestReports() {
  let reports = getReports();
  const students = getStudents();

  if (reportFilterType === 'bacaan') reports = reports.filter(r => r.report_type === 'iqro' || r.report_type === 'quran');
  if (reportFilterType === 'hafalan') reports = reports.filter(r => r.report_type === 'hafalan');

  if (reportFilterGrade || reportFilterClass) {
    reports = reports.filter(r => {
      const s = students.find(x => x.__backendId === r.student_id);
      if (!s) return false;
      if (reportFilterGrade && s.grade !== reportFilterGrade) return false;
      if (reportFilterClass && s.kelas !== reportFilterClass) return false;
      return true;
    });
  }

  // Filter berdasarkan pencarian nama jika ada
  if (reportSearchQuery) {
    const q = reportSearchQuery.toLowerCase().trim();
    reports = reports.filter(r => {
      const s = students.find(x => x.__backendId === r.student_id);
      return s && s.name.toLowerCase().includes(q);
    });
  }

  // Hanya tampilkan laporan terbaru per siswa per kategori (bacaan & hafalan)
  const latestReportsMap = {};
  const sortedReportsForFiltering = [...reports].sort((a, b) => {
    const dateA = new Date(a.tanggal || 0);
    const dateB = new Date(b.tanggal || 0);
    if (dateA - dateB !== 0) return dateA - dateB;
    return new Date(a.created_at || 0) - new Date(b.created_at || 0);
  });
  sortedReportsForFiltering.forEach(r => {
    const category = (r.report_type === 'iqro' || r.report_type === 'quran') ? 'bacaan' : 'hafalan';
    const key = `${r.student_id}_${category}`;
    latestReportsMap[key] = r;
  });

  return Object.values(latestReportsMap).sort((a, b) => {
    const dateDiff = new Date(b.tanggal || 0) - new Date(a.tanggal || 0);
    if (dateDiff !== 0) return dateDiff;
    return new Date(b.created_at || 0) - new Date(a.created_at || 0);
  });
}

function getReportKetuntasanInfo(report, student) {
  if (!student) return { status: '-', targetLabel: '-' };
  const grade = student.grade;

  if (report.report_type === 'iqro' || report.report_type === 'quran') {
    const tIqro = allData.find(x => x.type === 'setting' && x.subject === `iqro_target_${grade}`)?.data;
    if (!tIqro) return { status: 'Belum ada target', targetLabel: '-' };
    const targetScore = getBacaanScore('iqro', tIqro.target_iqro_jilid, tIqro.target_iqro_halaman);
    const reportScore = getBacaanScore(report.report_type, report.iqro_jilid, report.iqro_halaman);
    const tuntas = reportScore >= targetScore;
    const targetLabel = `Target: Jilid ${tIqro.target_iqro_jilid} Hal ${tIqro.target_iqro_halaman}`;
    return { status: tuntas ? 'Tuntas' : 'Belum Tuntas', tuntas, targetLabel };
  } else if (report.report_type === 'hafalan') {
    const tHafalan = allData.find(x => x.type === 'setting' && x.subject === `hafalan_target_${grade}`)?.data;
    if (!tHafalan) return { status: 'Belum ada target', targetLabel: '-' };
    const targetScore = getHafalanScore(tHafalan.target_hafalan_juz, tHafalan.target_surat_awal, tHafalan.target_ayat_akhir);
    const reportScore = getHafalanScore(report.juz, report.surat, report.ayat_sampai);
    const tuntas = reportScore >= targetScore;
    const targetLabel = `Target: ${tHafalan.target_surat_awal || 'Juz ' + tHafalan.target_hafalan_juz} s/d ayat ${tHafalan.target_ayat_akhir}`;
    return { status: tuntas ? 'Tuntas' : 'Belum Tuntas', tuntas, targetLabel };
  }
  return { status: '-', targetLabel: '-' };
}

function getReportPerkembanganData(r, allReports, students) {
  const isBacaan = r.report_type === 'iqro' || r.report_type === 'quran';
  const student = students.find(s => s.__backendId === r.student_id);

  function toDateStr(val) {
    if (!val) return '';
    const s = String(val).trim();
    const match = s.match(/^(\d{4}-\d{2}-\d{2})/);
    return match ? match[1] : '';
  }

  let myReports = allReports.filter(x =>
    x.student_id === r.student_id &&
    (isBacaan ? (x.report_type === 'iqro' || x.report_type === 'quran') : x.report_type === 'hafalan')
  );

  const promoteDateStr = student ? toDateStr(student.class_updated_at) : '';
  if (promoteDateStr) {
    myReports = myReports.filter(x => toDateStr(x.tanggal) > promoteDateStr);
  }

  if (myReports.length === 0) return null;

  const sorted = [...myReports].sort((a, b) => {
    const da = new Date(a.tanggal || 0);
    const db = new Date(b.tanggal || 0);
    if (da - db !== 0) return da - db;
    return new Date(a.created_at || 0) - new Date(b.created_at || 0);
  });

  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  let totalAyat = 0;
  let totalHal = 0;

  const sortedIqro = sorted.filter(cr => cr.report_type === 'iqro');
  if (sortedIqro.length > 0) {
    if (sortedIqro.length === 1) {
      totalHal = 1;
    } else {
      const firstIqro = sortedIqro[0];
      const lastIqro = sortedIqro[sortedIqro.length - 1];
      const firstIndex = (parseInt(firstIqro.iqro_jilid - 1) || 0) * 30 + (parseInt(firstIqro.iqro_halaman) || 1);
      const lastIndex = (parseInt(lastIqro.iqro_jilid - 1) || 0) * 30 + (parseInt(lastIqro.iqro_halaman) || 1);
      totalHal = Math.max(0, lastIndex - firstIndex);
    }
  }

  sorted.forEach(cr => {
    if (cr.report_type !== 'iqro') {
      const d = parseInt(cr.ayat_dari) || 0;
      const s = parseInt(cr.ayat_sampai) || 0;
      if (s >= d) totalAyat += (s - d + 1);
    }
  });

  let totalText = '';
  if (isBacaan) {
    if (totalHal > 0 && totalAyat > 0) totalText = `+${totalHal} Hal, +${totalAyat} Ayat`;
    else if (totalHal > 0) totalText = `+${totalHal} Halaman`;
    else if (totalAyat > 0) totalText = `+${totalAyat} Ayat`;
  } else {
    totalText = `+${totalAyat} Ayat`;
  }

  const firstDetail = first.report_type === 'iqro' ? `Jilid ${first.iqro_jilid} Hal ${first.iqro_halaman}` : `${first.surat} ${first.ayat_dari}-${first.ayat_sampai}`;
  const lastDetail = last.report_type === 'iqro' ? `Jilid ${last.iqro_jilid} Hal ${last.iqro_halaman}` : `${last.surat} ${last.ayat_dari}-${last.ayat_sampai}`;

  return {
    totalText,
    singleReport: myReports.length <= 1,
    firstDetail,
    lastDetail
  };
}

function exportReportsExcel() {
  if (typeof XLSX === 'undefined') {
    showToast('Library Excel belum termuat, periksa koneksi internet', 'error');
    return;
  }

  if (!hasActiveReportFilter()) {
    showToast('Pilih filter atau cari nama siswa terlebih dahulu sebelum export', 'warning');
    return;
  }

  const reports = getFilteredLatestReports();
  if (!reports.length) {
    showToast('Tidak ada data laporan untuk diexport', 'warning');
    return;
  }

  const students = getStudents();
  const allReports = getReports();

  const kategoriLabel = reportFilterType === 'bacaan' ? 'Bacaan' : reportFilterType === 'hafalan' ? 'Hafalan' : 'Semua Kategori';
  const aoa = [
    ['LAPORAN PERKEMBANGAN BELAJAR AL-QUR\'AN'],
    ['Kategori', kategoriLabel, 'Tingkat', reportFilterGrade || 'Semua Tingkat'],
    ['Kelas', reportFilterClass || 'Semua Kelas', 'Pencarian', reportSearchQuery || '-'],
    ['Tanggal Export', new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), 'Total Data', reports.length],
    [],
    ['No', 'Tanggal', 'Nama Siswa', 'Tingkat (Grade)', 'Kelas', 'Kategori', 'Tipe', 'Detail', 'Status', 'Catatan', 'Perkembangan', 'Ketuntasan Target', 'Target Grade']
  ];

  reports.forEach((r, idx) => {
    const student = students.find(s => s.__backendId === r.student_id);
    const kategori = (r.report_type === 'iqro' || r.report_type === 'quran') ? 'Bacaan' : 'Hafalan';
    const detail = r.report_type === 'iqro'
      ? `Jilid ${r.iqro_jilid} Hal ${r.iqro_halaman}`
      : `Juz ${r.juz} ${r.surat} (${r.ayat_dari}-${r.ayat_sampai})`;
    const statusLabel = getStatusBadgeStyle(r.status).label;
    const ket = getReportKetuntasanInfo(r, student);
    const perk = getReportPerkembanganData(r, allReports, students);
    let perkText = '-';
    if (perk) {
      perkText = perk.singleReport
        ? `${perk.totalText} (Baru 1 laporan)`
        : `${perk.totalText} (Awal: ${perk.firstDetail} | Akhir: ${perk.lastDetail})`;
    }

    aoa.push([
      idx + 1,
      r.tanggal || '-',
      student?.name || '-',
      student?.grade || '-',
      student?.kelas || '-',
      kategori,
      r.report_type || '-',
      detail,
      statusLabel,
      r.catatan || '-',
      perkText,
      ket.status,
      ket.targetLabel
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [
    { wch: 5 }, { wch: 13 }, { wch: 24 }, { wch: 16 }, { wch: 14 },
    { wch: 10 }, { wch: 10 }, { wch: 28 }, { wch: 14 }, { wch: 30 },
    { wch: 36 }, { wch: 16 }, { wch: 28 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Rekap Laporan');
  XLSX.writeFile(wb, `Laporan-Perkembangan-${today().replace(/-/g, '')}.xlsx`);
  showToast('Laporan Excel berhasil diunduh', 'success');
}

function renderReportContentHtml() {
  if (!hasActiveReportFilter()) {
    return `
      <div class="bg-white rounded-2xl p-10 md:p-14 text-center shadow-sm border border-slate-100 no-print">
        <div class="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <i data-lucide="filter" class="w-8 h-8"></i>
        </div>
        <h3 class="text-lg font-bold text-slate-800 mb-2">Pilih Filter atau Cari Siswa Terlebih Dahulu</h3>
        <p class="text-sm text-slate-500 max-w-md mx-auto mb-6">
          Untuk menjaga performa tetap ringan, data rekap laporan hanya ditampilkan setelah Anda memilih <strong>Kategori</strong>, <strong>Tingkat</strong>, <strong>Kelas</strong>, atau mengetikkan <strong>Nama Siswa</strong>.
        </p>
        <button type="button" onclick="showAllReports()" class="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition">
          <i data-lucide="list" class="w-4 h-4"></i> Tampilkan Semua Data
        </button>
      </div>
    `;
  }

  const reports = getFilteredLatestReports();
  const students = getStudents();
  const allReports = getReports();

  function getKetuntasanBadge(report, student) {
    const info = getReportKetuntasanInfo(report, student);
    if (info.status === '-') return '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-400">-</span>';
    if (info.status === 'Belum ada target') return '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-400">Belum ada target</span>';
    return info.tuntas
      ? `<span title="${escapeHtml(info.targetLabel)}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">✓ Tuntas</span>`
      : `<span title="${escapeHtml(info.targetLabel)}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200">⏳ Belum Tuntas</span>`;
  }

  function getPerkembangan(r) {
    const data = getReportPerkembanganData(r, allReports, students);
    if (!data) return '-';
    if (data.singleReport) {
      return `<span class="text-[11px] text-slate-400 font-medium">${escapeHtml(data.totalText)} <br/>(Baru 1 laporan)</span>`;
    }
    return `
      <div class="text-xs">
        <div class="font-bold text-indigo-600 mb-0.5">${escapeHtml(data.totalText)}</div>
        <div class="text-[10px] text-slate-500 leading-tight whitespace-nowrap">
          Awal: ${escapeHtml(data.firstDetail)}<br>
          Akhir: ${escapeHtml(data.lastDetail)}
        </div>
      </div>
    `;
  }

  return `
    <!-- Legend ketuntasan -->
    <div class="flex flex-wrap items-center justify-between gap-3 mb-3 text-xs font-medium text-slate-500 no-print">
      <div class="flex flex-wrap gap-3">
        <span class="flex items-center gap-1.5"><span class="inline-block w-3 h-3 rounded-full bg-emerald-400"></span> Tuntas = Sudah mencapai/melewati target grade</span>
        <span class="flex items-center gap-1.5"><span class="inline-block w-3 h-3 rounded-full bg-amber-400"></span> Belum Tuntas = Masih di bawah target grade</span>
        <span class="flex items-center gap-1.5 text-slate-400 italic">* Arahkan kursor ke badge untuk melihat target</span>
      </div>
      <span class="text-slate-600 font-semibold">Menampilkan ${reports.length} laporan</span>
    </div>

    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="overflow-x-auto w-full">
        <table class="w-full text-sm min-w-[750px]">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="text-left px-5 py-4 font-semibold text-slate-600">Tanggal</th>
              <th class="text-left px-5 py-4 font-semibold text-slate-600">Siswa</th>
              <th class="text-left px-5 py-4 font-semibold text-slate-600">Tipe</th>
              <th class="text-left px-5 py-4 font-semibold text-slate-600">Detail</th>
              <th class="text-left px-5 py-4 font-semibold text-slate-600">Status</th>
              <th class="text-left px-5 py-4 font-semibold text-slate-600">Catatan</th>
              <th class="text-left px-5 py-4 font-semibold text-slate-600">Perkembangan</th>
              <th class="text-left px-5 py-4 font-semibold text-slate-600">Ketuntasan Target</th>
            </tr>
          </thead>
          <tbody id="report-table-body" class="divide-y divide-slate-50">
            ${reports.length ? reports.map(r => {
              const student = students.find(s => s.__backendId === r.student_id);
              const detail = r.report_type === 'iqro'
                ? `Jilid ${parseInt(r.iqro_jilid) || 0} Hal ${parseInt(r.iqro_halaman) || 0}`
                : `<span class="inline-flex items-center gap-1.5 cursor-pointer hover:text-emerald-700 hover:underline font-medium" data-surah="${escapeHtml(r.surat || '')}" data-from="${parseInt(r.ayat_dari) || 1}" data-to="${parseInt(r.ayat_sampai) || 1}" data-student="${escapeHtml(student?.name || '')}" data-type="${escapeHtml(r.report_type || '')}" onclick="openQuranViewer({ surah: this.dataset.surah, fromAyah: Number(this.dataset.from), toAyah: Number(this.dataset.to), studentName: this.dataset.student, reportType: this.dataset.type })" title="Klik untuk membuka teks ayat"><i data-lucide="book-open" class="w-3.5 h-3.5 text-slate-400 hover:text-emerald-600 no-print"></i> Juz ${parseInt(r.juz) || 0} ${escapeHtml(r.surat || '')} (${parseInt(r.ayat_dari) || 1}-${parseInt(r.ayat_sampai) || 1})</span>`;
              const statusInfo = getStatusBadgeStyle(r.status);
              const ketuntasanBadge = getKetuntasanBadge(r, student);
              return `<tr class="hover:bg-slate-50/50 transition">
                <td class="px-5 py-3 whitespace-nowrap text-slate-500">${escapeHtml(r.tanggal||'-')}</td>
                <td class="px-5 py-3 font-semibold text-slate-800 report-student-name-cell">${escapeHtml(student?.name||'-')} <span class="text-xs font-normal text-slate-400 block">${escapeHtml(student?.kelas||'')}</span></td>
                <td class="px-5 py-3 capitalize"><span class="bg-slate-100 px-2 py-1 rounded text-xs text-slate-600 border border-slate-200">${escapeHtml(r.report_type)}</span></td>
                <td class="px-5 py-3 text-slate-600">${detail}</td>
                <td class="px-5 py-3"><span class="px-3 py-1 rounded-full text-xs font-bold ${statusInfo.badgeClass}">${escapeHtml(statusInfo.label)}</span></td>
                <td class="px-5 py-3 text-slate-600 max-w-[200px] truncate cursor-pointer hover:text-slate-900 transition-all duration-200" onclick="toggleNoteExpansion(this)" title="Klik untuk memperluas/menciutkan">${escapeHtml(r.catatan)||'-'}</td>
                <td class="px-5 py-3">${getPerkembangan(r)}</td>
                <td class="px-5 py-3">${ketuntasanBadge}</td>
              </tr>`;
            }).join('') : '<tr><td colspan="8" class="px-5 py-12 text-center text-slate-400">Tidak ada laporan yang sesuai dengan filter.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderReports(el) {
  const map = getGradeKelasMap();
  const gradeList = Object.keys(map);
  const classList = reportFilterGrade ? (map[reportFilterGrade] || []) : getAllClassesFlat();

  el.innerHTML = `
  <div class="fade-in max-w-7xl mx-auto">
    <!-- Printable Header (Only visible when printing) -->
    <div class="print-header hidden mb-6">
      <div class="text-center border-b-2 border-slate-800 pb-4">
        <h1 class="text-2xl font-bold uppercase text-slate-800">Laporan Perkembangan Belajar Al-Qur'an</h1>
        <p class="text-sm text-slate-500 mt-1">Sistem Informasi Qur'an Learning</p>
        <div class="text-xs text-slate-600 mt-3 flex justify-center gap-6 flex-wrap font-medium">
          <span>Kategori: <strong class="text-slate-800">${escapeHtml(reportFilterType === 'bacaan' ? 'Bacaan' : reportFilterType === 'hafalan' ? 'Hafalan' : 'Semua Kategori')}</strong></span>
          <span>Tingkat: <strong class="text-slate-800">${escapeHtml(reportFilterGrade || 'Semua Tingkat')}</strong></span>
          <span>Kelas: <strong class="text-slate-800">${escapeHtml(reportFilterClass || 'Semua Kelas')}</strong></span>
          <span>Tanggal Cetak: <strong class="text-slate-800">${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</strong></span>
        </div>
      </div>
    </div>

    <!-- Screen Title & Print/Export Buttons (Hidden when printing) -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6 no-print">
      <h2 class="text-2xl font-bold text-slate-800">Rekap Histori Laporan</h2>
      <div class="flex items-center gap-2 w-full sm:w-auto">
        <button onclick="exportReportsExcel()" class="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md transition flex items-center justify-center gap-2">
          <i data-lucide="file-spreadsheet" class="w-4 h-4"></i> Export Excel
        </button>
        <button onclick="window.print()" class="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md transition flex items-center justify-center gap-2">
          <i data-lucide="printer" class="w-4 h-4"></i> Cetak Laporan
        </button>
      </div>
    </div>
    
    <div class="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-slate-100 mb-6 no-print">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-sm font-semibold text-slate-600">Filter Laporan</h3>
        ${hasActiveReportFilter() ? `<button type="button" onclick="resetReportFilters()" class="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"><i data-lucide="x-circle" class="w-3.5 h-3.5"></i> Reset Filter</button>` : ''}
      </div>
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
           <label class="block text-xs font-semibold text-slate-500 mb-1">Cari Nama Siswa</label>
           <input type="text" id="search-report-student" placeholder="Ketik nama siswa..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition" oninput="handleReportTableSearch(this.value)" value="${escapeHtml(reportSearchQuery)}">
        </div>
        <div>
           <label class="block text-xs font-semibold text-slate-500 mb-1">Kategori</label>
           <select onchange="setReportFilter('type', this.value)" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
             <option value="" ${reportFilterType===''?'selected':''}>Semua Kategori</option>
             <option value="bacaan" ${reportFilterType==='bacaan'?'selected':''}>📖 Bacaan (Iqro / Qur'an)</option>
             <option value="hafalan" ${reportFilterType==='hafalan'?'selected':''}>📚 Hafalan</option>
           </select>
        </div>
        <div>
           <label class="block text-xs font-semibold text-slate-500 mb-1">Tingkat (Grade)</label>
           <select onchange="setReportFilter('grade', this.value)" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
             <option value="" ${reportFilterGrade===''?'selected':''}>Semua Tingkat</option>
             ${gradeList.map(g => `<option value="${g}" ${reportFilterGrade===g?'selected':''}>${g}</option>`).join('')}
           </select>
        </div>
        <div>
           <label class="block text-xs font-semibold text-slate-500 mb-1">Kelas</label>
           <select onchange="setReportFilter('kelas', this.value)" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none ${!reportFilterGrade && 'bg-slate-50'}">
             <option value="" ${reportFilterClass===''?'selected':''}>Semua Kelas</option>
             ${classList.map(k => `<option value="${k}" ${reportFilterClass===k?'selected':''}>${k}</option>`).join('')}
           </select>
        </div>
      </div>
    </div>

    <div id="report-content-area">
      ${renderReportContentHtml()}
    </div>
  </div>`;
}
