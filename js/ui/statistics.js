// ============ STATISTICS ============
let statsPeriod = 'semua';
let statsDailyDate = today();
let statsWeekStart = getDefaultStatsWeek().start;
let statsWeekEnd = getDefaultStatsWeek().end;
let statsMonthStart = getDefaultStatsMonth().start;
let statsMonthEnd = getDefaultStatsMonth().end;
let statsYear = new Date().getFullYear();

function getDefaultStatsWeek() {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - 6);
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0]
  };
}

function getDefaultStatsMonth() {
  const now = new Date();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  return {
    start: `${y}-${m}`,
    end: `${y}-${m}`
  };
}

function extractDateStr(val) {
  if (!val) return '';
  const s = String(val).trim();
  const match = s.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : s;
}

function extractMonthStr(val) {
  if (!val) return '';
  const s = String(val).trim();
  const match = s.match(/^(\d{4}-\d{2})/);
  return match ? match[1] : s.slice(0, 7);
}

function formatIndoDate(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  return dateStr;
}

function formatIndoMonth(monthStr) {
  if (!monthStr) return '-';
  const parts = monthStr.split('-');
  if (parts.length === 2) {
    const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, 1);
    return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  }
  return monthStr;
}

function setStatsPeriod(p) {
  statsPeriod = p;
  renderPage();
}

function setStatsDailyDate(val) {
  if (!val) return;
  statsDailyDate = val;
  renderPage();
}

function setStatsWeekRange(type, val) {
  if (!val) return;
  if (type === 'start') statsWeekStart = val;
  if (type === 'end') statsWeekEnd = val;
  renderPage();
}

function resetStatsWeekRange() {
  const def = getDefaultStatsWeek();
  statsWeekStart = def.start;
  statsWeekEnd = def.end;
  renderPage();
}

function setStatsMonthRange(type, val) {
  if (!val) return;
  if (type === 'start') statsMonthStart = val;
  if (type === 'end') statsMonthEnd = val;
  renderPage();
}

function resetStatsMonthRange() {
  const def = getDefaultStatsMonth();
  statsMonthStart = def.start;
  statsMonthEnd = def.end;
  renderPage();
}

function setStatsYear(val) {
  if (!val) return;
  statsYear = parseInt(val) || new Date().getFullYear();
  renderPage();
}

function getReportsByPeriod(period) {
  const reports = getReports();
  if (period === 'semua') return reports;
  
  if (period === 'harian') {
    const target = statsDailyDate || today();
    return reports.filter(r => extractDateStr(r.tanggal) === target);
  }
  
  if (period === 'pekanan' || period === 'mingguan') {
    const def = getDefaultStatsWeek();
    const start = statsWeekStart || def.start;
    const end = statsWeekEnd || def.end;
    const minD = start <= end ? start : end;
    const maxD = start <= end ? end : start;
    return reports.filter(r => {
      const d = extractDateStr(r.tanggal);
      return d && d >= minD && d <= maxD;
    });
  }
  
  if (period === 'bulanan') {
    const def = getDefaultStatsMonth();
    const startM = statsMonthStart || def.start;
    const endM = statsMonthEnd || def.end;
    const minM = startM <= endM ? startM : endM;
    const maxM = startM <= endM ? endM : startM;
    return reports.filter(r => {
      const m = extractMonthStr(r.tanggal);
      return m && m >= minM && m <= maxM;
    });
  }
  
  if (period === 'tahunan') {
    const yr = String(statsYear || new Date().getFullYear());
    return reports.filter(r => extractDateStr(r.tanggal).startsWith(yr));
  }
  
  return reports;
}

function getPeriodLabel() {
  if (statsPeriod === 'semua') return 'Semua Data Historis';
  if (statsPeriod === 'harian') return `Harian: ${formatIndoDate(statsDailyDate || today())}`;
  if (statsPeriod === 'pekanan' || statsPeriod === 'mingguan') {
    const def = getDefaultStatsWeek();
    const s = statsWeekStart || def.start;
    const e = statsWeekEnd || def.end;
    const minD = s <= e ? s : e;
    const maxD = s <= e ? e : s;
    return `Pekanan: ${formatIndoDate(minD)} s/d ${formatIndoDate(maxD)}`;
  }
  if (statsPeriod === 'bulanan') {
    const def = getDefaultStatsMonth();
    const s = statsMonthStart || def.start;
    const e = statsMonthEnd || def.end;
    const minM = s <= e ? s : e;
    const maxM = s <= e ? e : s;
    if (minM === maxM) {
      return `Bulan: ${formatIndoMonth(minM)}`;
    }
    return `Rentang Bulan: ${formatIndoMonth(minM)} s/d ${formatIndoMonth(maxM)}`;
  }
  if (statsPeriod === 'tahunan') {
    return `Tahun: ${statsYear || new Date().getFullYear()}`;
  }
  return 'Semua Data';
}

function generateGradeBarChartSVG(gradeDataList, category) {
  const isBacaan = category === 'bacaan';
  const colorTercapai = isBacaan ? '#059669' : '#7c3aed';
  const colorHampir = '#d97706';
  const colorTertinggal = '#dc2626';

  let maxVal = 1;
  gradeDataList.forEach(g => {
    const v1 = isBacaan ? g.tercapaiB : g.tercapaiH;
    const v2 = isBacaan ? g.hampirTercapaiB : g.hampirTercapaiH;
    const v3 = isBacaan ? g.tertinggalB : g.tertinggalH;
    if (v1 > maxVal) maxVal = v1;
    if (v2 > maxVal) maxVal = v2;
    if (v3 > maxVal) maxVal = v3;
  });

  const step = maxVal <= 6 ? 2 : maxVal <= 15 ? 3 : maxVal <= 30 ? 5 : 10;
  const yMax = Math.ceil(maxVal / step) * step || 6;
  const ticks = [];
  for (let t = 0; t <= yMax; t += step) {
    ticks.push(t);
  }

  const svgW = 680;
  const svgH = 175;
  const top = 22;
  const bottom = 34;
  const left = 35;
  const right = 15;
  const plotW = svgW - left - right;
  const plotH = svgH - top - bottom;

  const N = Math.max(1, gradeDataList.length);
  const colW = plotW / N;

  // Grid lines
  const gridLinesSvg = ticks.map(tick => {
    const y = top + plotH - (tick / yMax) * plotH;
    return `
      <line x1="${left}" y1="${y}" x2="${left + plotW}" y2="${y}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3,3" />
      <text x="${left - 6}" y="${y + 3}" font-size="9" fill="#94a3b8" text-anchor="end" font-family="'Segoe UI', Tahoma, sans-serif">${tick}</text>
    `;
  }).join('');

  // Base line
  const baseLineSvg = `<line x1="${left}" y1="${top + plotH}" x2="${left + plotW}" y2="${top + plotH}" stroke="#cbd5e1" stroke-width="1.5" />`;

  // Bars
  const barsSvg = gradeDataList.map((g, i) => {
    const v1 = isBacaan ? g.tercapaiB : g.tercapaiH;
    const v2 = isBacaan ? g.hampirTercapaiB : g.hampirTercapaiH;
    const v3 = isBacaan ? g.tertinggalB : g.tertinggalH;

    const centerX = left + i * colW + colW / 2;
    const barW = Math.max(10, Math.min(22, Math.floor((colW - 14) / 3)));
    const totalGroupW = 3 * barW + 4;
    const startX = centerX - totalGroupW / 2;

    const h1 = Math.max(0, (v1 / yMax) * plotH);
    const y1 = top + plotH - h1;

    const x2 = startX + barW + 2;
    const h2 = Math.max(0, (v2 / yMax) * plotH);
    const y2 = top + plotH - h2;

    const x3 = x2 + barW + 2;
    const h3 = Math.max(0, (v3 / yMax) * plotH);
    const y3 = top + plotH - h3;

    return `
      <g class="grade-col">
        <!-- Bar 1: Tercapai -->
        <rect x="${startX}" y="${y1}" width="${barW}" height="${h1}" rx="3" fill="${colorTercapai}">
          <title>${escapeHtml(g.gradeName)} - Tercapai: ${v1}</title>
        </rect>
        ${v1 > 0 ? `<text x="${startX + barW / 2}" y="${y1 - 4}" font-size="9" font-weight="bold" fill="${colorTercapai}" text-anchor="middle" font-family="'Segoe UI', Tahoma, sans-serif">${v1}</text>` : ''}

        <!-- Bar 2: Hampir Tercapai -->
        <rect x="${x2}" y="${y2}" width="${barW}" height="${h2}" rx="3" fill="${colorHampir}">
          <title>${escapeHtml(g.gradeName)} - Hampir: ${v2}</title>
        </rect>
        ${v2 > 0 ? `<text x="${x2 + barW / 2}" y="${y2 - 4}" font-size="9" font-weight="bold" fill="${colorHampir}" text-anchor="middle" font-family="'Segoe UI', Tahoma, sans-serif">${v2}</text>` : ''}

        <!-- Bar 3: Tertinggal -->
        <rect x="${x3}" y="${y3}" width="${barW}" height="${h3}" rx="3" fill="${colorTertinggal}">
          <title>${escapeHtml(g.gradeName)} - Tertinggal: ${v3}</title>
        </rect>
        ${v3 > 0 ? `<text x="${x3 + barW / 2}" y="${y3 - 4}" font-size="9" font-weight="bold" fill="${colorTertinggal}" text-anchor="middle" font-family="'Segoe UI', Tahoma, sans-serif">${v3}</text>` : ''}

        <!-- Grade Label -->
        <text x="${centerX}" y="${top + plotH + 15}" font-size="10.5" font-weight="bold" fill="#334155" text-anchor="middle" font-family="'Segoe UI', Tahoma, sans-serif">${escapeHtml(g.gradeName)}</text>
        <text x="${centerX}" y="${top + plotH + 27}" font-size="8.5" fill="#64748b" text-anchor="middle" font-family="'Segoe UI', Tahoma, sans-serif">(${g.totalSiswa} Siswa)</text>
      </g>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${svgW} ${svgH}" width="100%" height="auto" style="overflow: visible; display: block; max-height: 200px;">
      ${gridLinesSvg}
      ${baseLineSvg}
      ${barsSvg}
    </svg>
  `;
}

function renderGradeBarChartSectionHtml(gradeStatsList) {
  return `
    <h2>3. Diagram Batang Capaian Target Tiap Grade</h2>
    
    <div style="display: flex; justify-content: center; gap: 14px; margin: 10px 0 12px 0; font-size: 11px; background: #f8fafc; padding: 7px 12px; border-radius: 6px; border: 1px solid #e2e8f0; flex-wrap: wrap;">
      <span style="display: inline-flex; align-items: center; gap: 5px;">
        <span style="width: 12px; height: 12px; background-color: #059669; border-radius: 2px; display: inline-block;"></span> 
        <span>Tercapai (Bacaan)</span>
      </span>
      <span style="display: inline-flex; align-items: center; gap: 5px;">
        <span style="width: 12px; height: 12px; background-color: #7c3aed; border-radius: 2px; display: inline-block;"></span> 
        <span>Tercapai (Hafalan)</span>
      </span>
      <span style="display: inline-flex; align-items: center; gap: 5px;">
        <span style="width: 12px; height: 12px; background-color: #d97706; border-radius: 2px; display: inline-block;"></span> 
        <span>Hampir Tercapai</span>
      </span>
      <span style="display: inline-flex; align-items: center; gap: 5px;">
        <span style="width: 12px; height: 12px; background-color: #dc2626; border-radius: 2px; display: inline-block;"></span> 
        <span>Tertinggal</span>
      </span>
    </div>

    <div style="display: grid; grid-template-columns: 1fr; gap: 12px; margin-bottom: 12px;">
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; page-break-inside: avoid;">
        <div style="font-weight: bold; font-size: 12px; color: #047857; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: center;">
          <span>📖 Diagram Batang Target Bacaan (Iqro / Al-Qur'an)</span>
          <span style="font-size: 10px; color: #64748b; font-weight: normal;">(Jumlah Siswa)</span>
        </div>
        ${generateGradeBarChartSVG(gradeStatsList, 'bacaan')}
      </div>
      
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; page-break-inside: avoid;">
        <div style="font-weight: bold; font-size: 12px; color: #6d28d9; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: center;">
          <span>📚 Diagram Batang Target Hafalan</span>
          <span style="font-size: 10px; color: #64748b; font-weight: normal;">(Jumlah Siswa)</span>
        </div>
        ${generateGradeBarChartSVG(gradeStatsList, 'hafalan')}
      </div>
    </div>
  `;
}

function renderStatistics(el) {
  const reports = getReportsByPeriod(statsPeriod);
  const latestReports = getLatestStudentStatus(reports);
  const students = getStudents();
  const map = getGradeKelasMap();
  
  const countMumtaz = latestReports.filter(r => normalizeReportStatus(r.status) === 'Mumtaz').length;
  const countJayyidJiddan = latestReports.filter(r => normalizeReportStatus(r.status) === 'Jayyid jiddan').length;
  const countJayyid = latestReports.filter(r => normalizeReportStatus(r.status) === 'Jayyid').length;
  const countRasib = latestReports.filter(r => normalizeReportStatus(r.status) === 'Rasib').length;
  const total = latestReports.length || 1;
  const maxVal = Math.max(countMumtaz, countJayyidJiddan, countJayyid, countRasib, 1);
  const totalLulus = countMumtaz + countJayyidJiddan + countJayyid;
  const pctLulus = latestReports.length > 0 ? Math.round(totalLulus / total * 100) : 0;

  const gradeStatsList = Object.keys(map).map(gradeName => {
    const ks = students.filter(s => s.grade === gradeName);
    const totalSiswa = ks.length;
    const stMetrics = calculateTuntasMetrics(ks, reports);
    const tercapaiB = stMetrics.tuntasBacaan;
    const hampirTercapaiB = stMetrics.hampirTercapaiBacaan;
    const tertinggalB = stMetrics.tertinggalBacaan;
    const pctB = totalSiswa > 0 ? Math.round((tercapaiB / totalSiswa) * 100) : 0;
    const tercapaiH = stMetrics.tuntasHafalan;
    const hampirTercapaiH = stMetrics.hampirTercapaiHafalan;
    const tertinggalH = stMetrics.tertinggalHafalan;
    const pctH = totalSiswa > 0 ? Math.round((tercapaiH / totalSiswa) * 100) : 0;
    return {
      gradeName,
      totalSiswa,
      tercapaiB,
      hampirTercapaiB,
      tertinggalB,
      pctB,
      tercapaiH,
      hampirTercapaiH,
      tertinggalH,
      pctH
    };
  });

  el.innerHTML = `
  <div class="fade-in max-w-7xl mx-auto space-y-6">
    <!-- Header Halaman -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h2 class="text-2xl font-bold text-slate-800 flex items-center gap-2.5">
          <div class="p-2 bg-emerald-100 rounded-xl text-emerald-700"><i data-lucide="bar-chart-2" class="w-6 h-6"></i></div>
          Statistik Laporan Pembelajaran
        </h2>
        <p class="text-slate-500 text-sm mt-1">Pantau perkembangan kelancaran dan ketuntasan target belajar Al-Qur'an siswa</p>
      </div>
      <div class="flex flex-wrap gap-2 w-full md:w-auto">
        <button onclick="exportStatsExcel()" class="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition">
          <i data-lucide="file-spreadsheet" class="w-4 h-4"></i> Export Excel
        </button>
        <button onclick="exportStatsPDF()" class="flex-1 md:flex-none bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition">
          <i data-lucide="file-text" class="w-4 h-4"></i> Unduh PDF
        </button>
        <button onclick="printStats()" class="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition">
          <i data-lucide="printer" class="w-4 h-4"></i> Cetak Statistik
        </button>
      </div>
    </div>

    <!-- Filter Periode & Date/Month Range Selector -->
    <div class="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <i data-lucide="calendar" class="w-4 h-4 text-emerald-600"></i>
          <span class="text-xs font-bold uppercase tracking-wider text-slate-600">Pilih Periode:</span>
        </div>
        <div class="flex gap-1.5 bg-slate-100 p-1 rounded-xl overflow-x-auto text-xs font-semibold">
          <button onclick="setStatsPeriod('semua')" class="px-3.5 py-1.5 rounded-lg transition ${statsPeriod==='semua' ? 'bg-white text-emerald-700 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'}">Semua Data</button>
          <button onclick="setStatsPeriod('harian')" class="px-3.5 py-1.5 rounded-lg transition ${statsPeriod==='harian' ? 'bg-white text-emerald-700 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'}">📅 Harian</button>
          <button onclick="setStatsPeriod('pekanan')" class="px-3.5 py-1.5 rounded-lg transition ${(statsPeriod==='pekanan'||statsPeriod==='mingguan') ? 'bg-white text-emerald-700 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'}">🗓️ Pekanan (Rentang)</button>
          <button onclick="setStatsPeriod('bulanan')" class="px-3.5 py-1.5 rounded-lg transition ${statsPeriod==='bulanan' ? 'bg-white text-emerald-700 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'}">📆 Bulanan (Rentang)</button>
          <button onclick="setStatsPeriod('tahunan')" class="px-3.5 py-1.5 rounded-lg transition ${statsPeriod==='tahunan' ? 'bg-white text-emerald-700 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'}">Tahunan</button>
        </div>
      </div>

      <!-- Detail Input Pemilih Tanggal / Bulan Berdasarkan Periode yang Dipilih -->
      ${statsPeriod === 'harian' ? `
        <div class="flex flex-col sm:flex-row sm:items-center gap-3 pt-3 border-t border-slate-100">
          <span class="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <i data-lucide="calendar" class="w-4 h-4 text-emerald-600"></i> Tanggal Laporan:
          </span>
          <div class="flex items-center gap-2">
            <input type="date" value="${statsDailyDate}" onchange="setStatsDailyDate(this.value)" class="px-3.5 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
            <button type="button" onclick="setStatsDailyDate('${today()}')" class="px-3 py-2 text-xs text-emerald-700 hover:bg-emerald-50 border border-emerald-200 rounded-xl font-bold transition">Hari Ini</button>
          </div>
        </div>
      ` : ''}

      ${(statsPeriod === 'pekanan' || statsPeriod === 'mingguan') ? `
        <div class="flex flex-col sm:flex-row sm:items-center gap-3 pt-3 border-t border-slate-100 flex-wrap">
          <span class="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <i data-lucide="calendar-range" class="w-4 h-4 text-emerald-600"></i> Rentang Tanggal Pekanan:
          </span>
          <div class="flex items-center gap-2 flex-wrap">
            <div class="flex items-center gap-1.5">
              <span class="text-xs text-slate-500">Dari:</span>
              <input type="date" value="${statsWeekStart}" onchange="setStatsWeekRange('start', this.value)" class="px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
            </div>
            <div class="flex items-center gap-1.5">
              <span class="text-xs text-slate-500">Sampai:</span>
              <input type="date" value="${statsWeekEnd}" onchange="setStatsWeekRange('end', this.value)" class="px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
            </div>
            <button type="button" onclick="resetStatsWeekRange()" class="px-3 py-2 text-xs text-emerald-700 hover:bg-emerald-50 border border-emerald-200 rounded-xl font-bold transition">7 Hari Terakhir</button>
          </div>
        </div>
      ` : ''}

      ${statsPeriod === 'bulanan' ? `
        <div class="flex flex-col sm:flex-row sm:items-center gap-3 pt-3 border-t border-slate-100 flex-wrap">
          <span class="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <i data-lucide="calendar-days" class="w-4 h-4 text-emerald-600"></i> Rentang Bulan:
          </span>
          <div class="flex items-center gap-2 flex-wrap">
            <div class="flex items-center gap-1.5">
              <span class="text-xs text-slate-500">Dari Bulan:</span>
              <input type="month" value="${statsMonthStart}" onchange="setStatsMonthRange('start', this.value)" class="px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
            </div>
            <div class="flex items-center gap-1.5">
              <span class="text-xs text-slate-500">Sampai Bulan:</span>
              <input type="month" value="${statsMonthEnd}" onchange="setStatsMonthRange('end', this.value)" class="px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
            </div>
            <button type="button" onclick="resetStatsMonthRange()" class="px-3 py-2 text-xs text-emerald-700 hover:bg-emerald-50 border border-emerald-200 rounded-xl font-bold transition">Bulan Ini</button>
          </div>
        </div>
      ` : ''}

      ${statsPeriod === 'tahunan' ? `
        <div class="flex flex-col sm:flex-row sm:items-center gap-3 pt-3 border-t border-slate-100">
          <span class="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <i data-lucide="calendar" class="w-4 h-4 text-emerald-600"></i> Tahun:
          </span>
          <div class="flex items-center gap-2">
            <input type="number" min="2020" max="2035" value="${statsYear}" onchange="setStatsYear(this.value)" class="w-28 px-3.5 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
            <button type="button" onclick="setStatsYear(new Date().getFullYear())" class="px-3 py-2 text-xs text-emerald-700 hover:bg-emerald-50 border border-emerald-200 rounded-xl font-bold transition">Tahun Ini</button>
          </div>
        </div>
      ` : ''}

      <!-- Indikator Keterangan Periode Aktif -->
      <div class="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 flex-wrap gap-2">
        <div>
          Periode Terpilih: <strong class="text-emerald-800">${getPeriodLabel()}</strong>
        </div>
        <div class="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg font-bold">
          ${reports.length} Entri Laporan Ditemukan
        </div>
      </div>
    </div>

    <!-- Grid Statistik Utama -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Card 1: Kelancaran Laporan -->
      <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <h3 class="font-bold text-slate-800 flex items-center gap-2 text-base">
              <i data-lucide="award" class="w-5 h-5 text-emerald-600"></i>
              Status Capaian Siswa (Update Terakhir)
            </h3>
            <span class="text-xs text-slate-400">${latestReports.length} Siswa</span>
          </div>
          <div class="space-y-3.5">
            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="text-emerald-700 font-bold flex items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Mumtaz
                </span>
                <span class="font-bold text-slate-800">${countMumtaz} <span class="text-slate-400 font-normal">(${Math.round(countMumtaz / total * 100)}%)</span></span>
              </div>
              <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div class="h-2.5 rounded-full bg-emerald-500 transition-all duration-300" style="width:${countMumtaz / maxVal * 100}%"></div>
              </div>
            </div>
            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="text-sky-700 font-bold flex items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-sky-500"></span> Jayyid jiddan
                </span>
                <span class="font-bold text-slate-800">${countJayyidJiddan} <span class="text-slate-400 font-normal">(${Math.round(countJayyidJiddan / total * 100)}%)</span></span>
              </div>
              <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div class="h-2.5 rounded-full bg-sky-500 transition-all duration-300" style="width:${countJayyidJiddan / maxVal * 100}%"></div>
              </div>
            </div>
            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="text-amber-700 font-bold flex items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Jayyid
                </span>
                <span class="font-bold text-slate-800">${countJayyid} <span class="text-slate-400 font-normal">(${Math.round(countJayyid / total * 100)}%)</span></span>
              </div>
              <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div class="h-2.5 rounded-full bg-amber-500 transition-all duration-300" style="width:${countJayyid / maxVal * 100}%"></div>
              </div>
            </div>
            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="text-rose-700 font-bold flex items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Rasib (Mengulang)
                </span>
                <span class="font-bold text-slate-800">${countRasib} <span class="text-slate-400 font-normal">(${Math.round(countRasib / total * 100)}%)</span></span>
              </div>
              <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div class="h-2.5 rounded-full bg-rose-500 transition-all duration-300" style="width:${countRasib / maxVal * 100}%"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-center">
          <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div class="text-lg font-black text-slate-800">${latestReports.length}</div>
            <div class="text-[11px] text-slate-400 font-medium">Siswa Disimak</div>
          </div>
          <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div class="text-lg font-black text-emerald-600">${pctLulus}%</div>
            <div class="text-[11px] text-slate-400 font-medium">Tingkat Kelulusan</div>
          </div>
        </div>
      </div>
      
      <!-- Card 2: Progress Ketuntasan Target Per Tingkat -->
      <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <h3 class="font-bold text-slate-800 flex items-center gap-2 text-base">
            <i data-lucide="target" class="w-5 h-5 text-indigo-600"></i>
            Ketuntasan Target Per Tingkat
          </h3>
          <span class="text-xs text-slate-400">${students.length} Total Siswa</span>
        </div>

        <div class="space-y-4 max-h-[480px] overflow-y-auto pr-1">
          ${gradeStatsList.map(g => `
            <div class="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 hover:border-slate-200 transition">
              <div class="flex justify-between items-center mb-2">
                <span class="font-bold text-slate-800 text-sm">${escapeHtml(g.gradeName)}</span>
                <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-600">${g.totalSiswa} Siswa</span>
              </div>

              <!-- Target Bacaan -->
              <div class="mb-3 bg-white p-2.5 rounded-xl border border-slate-100">
                <div class="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span class="text-emerald-700 flex items-center gap-1"><i data-lucide="book" class="w-3.5 h-3.5"></i> Target Bacaan</span>
                  <span class="font-bold">${g.pctB}%</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-2 mb-1.5 overflow-hidden">
                  <div class="h-2 rounded-full bg-emerald-500" style="width:${g.pctB}%"></div>
                </div>
                <div class="flex justify-between text-[11px] font-medium text-slate-500 gap-1 flex-wrap">
                  <span class="text-emerald-700">✓ Tercapai: <strong>${g.tercapaiB}</strong></span>
                  <span class="text-amber-600">⚡ Hampir: <strong>${g.hampirTercapaiB}</strong></span>
                  <span class="text-rose-600">✗ Tertinggal: <strong>${g.tertinggalB}</strong></span>
                </div>
              </div>

              <!-- Target Hafalan -->
              <div class="bg-white p-2.5 rounded-xl border border-slate-100">
                <div class="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span class="text-purple-700 flex items-center gap-1"><i data-lucide="bookmark" class="w-3.5 h-3.5"></i> Target Hafalan</span>
                  <span class="font-bold">${g.pctH}%</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-2 mb-1.5 overflow-hidden">
                  <div class="h-2 rounded-full bg-purple-500" style="width:${g.pctH}%"></div>
                </div>
                <div class="flex justify-between text-[11px] font-medium text-slate-500 gap-1 flex-wrap">
                  <span class="text-purple-700">✓ Tercapai: <strong>${g.tercapaiH}</strong></span>
                  <span class="text-amber-600">⚡ Hampir: <strong>${g.hampirTercapaiH}</strong></span>
                  <span class="text-rose-600">✗ Tertinggal: <strong>${g.tertinggalH}</strong></span>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- Card 3: Diagram Batang Capaian Target Tiap Grade -->
    <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-5 border-b border-slate-100 gap-3">
        <div>
          <h3 class="font-bold text-slate-800 flex items-center gap-2 text-base">
            <i data-lucide="bar-chart-3" class="w-5 h-5 text-emerald-600"></i>
            Diagram Batang Capaian Target Tiap Grade
          </h3>
          <p class="text-xs text-slate-400 mt-0.5">Visualisasi jumlah siswa Tercapai, Hampir Tercapai, dan Tertinggal antar tingkat</p>
        </div>
        <div class="flex items-center gap-2 flex-wrap text-xs font-semibold">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
            <span class="w-2.5 h-2.5 rounded-sm bg-emerald-600"></span> Tercapai (Bacaan)
          </span>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-100">
            <span class="w-2.5 h-2.5 rounded-sm bg-purple-600"></span> Tercapai (Hafalan)
          </span>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-100">
            <span class="w-2.5 h-2.5 rounded-sm bg-amber-500"></span> Hampir
          </span>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-100">
            <span class="w-2.5 h-2.5 rounded-sm bg-rose-600"></span> Tertinggal
          </span>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Bacaan SVG Chart -->
        <div class="bg-slate-50/70 p-4 rounded-xl border border-slate-100">
          <div class="flex justify-between items-center mb-3">
            <span class="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
              <i data-lucide="book" class="w-4 h-4"></i> Target Bacaan (Iqro / Al-Qur'an)
            </span>
            <span class="text-[11px] text-slate-400 font-medium">Jumlah Siswa</span>
          </div>
          ${generateGradeBarChartSVG(gradeStatsList, 'bacaan')}
        </div>

        <!-- Hafalan SVG Chart -->
        <div class="bg-slate-50/70 p-4 rounded-xl border border-slate-100">
          <div class="flex justify-between items-center mb-3">
            <span class="text-xs font-bold text-purple-700 flex items-center gap-1.5">
              <i data-lucide="bookmark" class="w-4 h-4"></i> Target Hafalan
            </span>
            <span class="text-[11px] text-slate-400 font-medium">Jumlah Siswa</span>
          </div>
          ${generateGradeBarChartSVG(gradeStatsList, 'hafalan')}
        </div>
      </div>
    </div>
  </div>`;

  if (window.lucide) lucide.createIcons();
}

// ============ EXPORT & PRINT ============

function exportStatsPDF() {
  const reports = getReportsByPeriod(statsPeriod);
  const latestReports = getLatestStudentStatus(reports);
  const students = getStudents();
  const map = getGradeKelasMap();
  const tol = getKetuntasanTolerance();
  const countMumtaz = latestReports.filter(r => normalizeReportStatus(r.status) === 'Mumtaz').length;
  const countJayyidJiddan = latestReports.filter(r => normalizeReportStatus(r.status) === 'Jayyid jiddan').length;
  const countJayyid = latestReports.filter(r => normalizeReportStatus(r.status) === 'Jayyid').length;
  const countRasib = latestReports.filter(r => normalizeReportStatus(r.status) === 'Rasib').length;
  const total = latestReports.length || 1;
  const reportCount = reports.length;
  const totalLulus = countMumtaz + countJayyidJiddan + countJayyid;
  const avg = latestReports.length > 0 ? Math.round(totalLulus / latestReports.length * 100) : 0;

  const gradeStatsList = [];
  let grandTotalSiswa = 0;
  let grandTercapaiBacaan = 0;
  let grandHampirTercapaiBacaan = 0;
  let grandTertinggalBacaan = 0;
  let grandTercapaiHafalan = 0;
  let grandHampirTercapaiHafalan = 0;
  let grandTertinggalHafalan = 0;

  const tableRowsHtml = Object.keys(map).map(gradeName => {
    const ks = students.filter(s => s.grade === gradeName);
    const totalSiswa = ks.length;
    const stMetrics = calculateTuntasMetrics(ks, reports);
    
    const tercapaiB = stMetrics.tuntasBacaan;
    const hampirTercapaiB = stMetrics.hampirTercapaiBacaan;
    const tertinggalB = stMetrics.tertinggalBacaan;
    const pctB = totalSiswa > 0 ? Math.round((tercapaiB / totalSiswa) * 100) : 0;

    const tercapaiH = stMetrics.tuntasHafalan;
    const hampirTercapaiH = stMetrics.hampirTercapaiHafalan;
    const tertinggalH = stMetrics.tertinggalHafalan;
    const pctH = totalSiswa > 0 ? Math.round((tercapaiH / totalSiswa) * 100) : 0;

    grandTotalSiswa += totalSiswa;
    grandTercapaiBacaan += tercapaiB;
    grandHampirTercapaiBacaan += hampirTercapaiB;
    grandTertinggalBacaan += tertinggalB;
    grandTercapaiHafalan += tercapaiH;
    grandHampirTercapaiHafalan += hampirTercapaiH;
    grandTertinggalHafalan += tertinggalH;

    gradeStatsList.push({
      gradeName,
      totalSiswa,
      tercapaiB,
      hampirTercapaiB,
      tertinggalB,
      pctB,
      tercapaiH,
      hampirTercapaiH,
      tertinggalH,
      pctH
    });

    return `
      <tr>
        <td style="font-weight: bold; border: 1px solid #cbd5e1; padding: 8px;">${escapeHtml(gradeName)}</td>
        <td style="text-align: center; border: 1px solid #cbd5e1; padding: 8px;">${totalSiswa}</td>
        <td style="text-align: center; font-weight: bold; color: #047857; border: 1px solid #cbd5e1; padding: 8px; background-color: #f0fdf4;">${tercapaiB}</td>
        <td style="text-align: center; font-weight: bold; color: #b45309; border: 1px solid #cbd5e1; padding: 8px; background-color: #fffbeb;">${hampirTercapaiB}</td>
        <td style="text-align: center; color: #b91c1c; border: 1px solid #cbd5e1; padding: 8px; background-color: #fef2f2;">${tertinggalB}</td>
        <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1; padding: 8px;">${pctB}%</td>
        <td style="text-align: center; font-weight: bold; color: #6d28d9; border: 1px solid #cbd5e1; padding: 8px; background-color: #faf5ff;">${tercapaiH}</td>
        <td style="text-align: center; font-weight: bold; color: #b45309; border: 1px solid #cbd5e1; padding: 8px; background-color: #fffbeb;">${hampirTercapaiH}</td>
        <td style="text-align: center; color: #b91c1c; border: 1px solid #cbd5e1; padding: 8px; background-color: #fef2f2;">${tertinggalH}</td>
        <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1; padding: 8px;">${pctH}%</td>
      </tr>
    `;
  }).join('');

  const grandPctBacaan = grandTotalSiswa > 0 ? Math.round((grandTercapaiBacaan / grandTotalSiswa) * 100) : 0;
  const grandPctHafalan = grandTotalSiswa > 0 ? Math.round((grandTercapaiHafalan / grandTotalSiswa) * 100) : 0;

  const totalRowHtml = `
    <tr style="background-color: #f8fafc; font-weight: bold; border-top: 2px solid #059669;">
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: left;">TOTAL KESELURUHAN</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${grandTotalSiswa}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #047857; background-color: #dcfce7;">${grandTercapaiBacaan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #b45309; background-color: #fef3c7;">${grandHampirTercapaiBacaan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #b91c1c; background-color: #fee2e2;">${grandTertinggalBacaan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${grandPctBacaan}%</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #6d28d9; background-color: #f3e8ff;">${grandTercapaiHafalan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #b45309; background-color: #fef3c7;">${grandHampirTercapaiHafalan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #b91c1c; background-color: #fee2e2;">${grandTertinggalHafalan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${grandPctHafalan}%</td>
    </tr>
  `;
  
  let htmlContent = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8">
      <title>Laporan Statistik Pembelajaran Al-Qur'an</title>
      <style>
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 25px; color: #1e293b; line-height: 1.5; }
        h1 { color: #047857; border-bottom: 3px solid #047857; padding-bottom: 8px; font-size: 20px; }
        h2 { color: #0f172a; margin-top: 22px; font-size: 15px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
        th { padding: 8px; text-align: left; border: 1px solid #cbd5e1; font-weight: bold; }
        td { padding: 8px; border: 1px solid #cbd5e1; }
        .period-box { background: #f0fdf4; border-left: 4px solid #047857; padding: 10px 14px; margin: 12px 0 20px 0; font-size: 13px; color: #065f46; font-weight: 500; }
        .stats-box { margin-top: 20px; padding: 14px; background-color: #f8fafc; border-left: 4px solid #047857; font-size: 13px; border-radius: 4px; }
        .footer { margin-top: 25px; font-size: 11px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 8px; }
      </style>
    </head>
    <body>
      <h1>📊 Laporan Statistik Pembelajaran Al-Qur'an</h1>
      <div class="period-box">
        Periode Laporan: <strong>${getPeriodLabel()}</strong> &bull; Total Laporan Masuk: <strong>${reportCount}</strong> entri
      </div>
      
      <h2>1. Status Capaian Laporan Siswa (Update Terakhir)</h2>
      <table>
        <tr style="background-color: #f1f5f9;"><th>Status</th><th>Jumlah Siswa</th><th>Persentase</th></tr>
        <tr><td style="color: #047857; font-weight: bold;">⭐ Mumtaz</td><td><strong>${countMumtaz}</strong> siswa</td><td>${latestReports.length > 0 ? Math.round(countMumtaz / total * 100) : 0}%</td></tr>
        <tr><td style="color: #0284c7; font-weight: bold;">✓ Jayyid jiddan</td><td><strong>${countJayyidJiddan}</strong> siswa</td><td>${latestReports.length > 0 ? Math.round(countJayyidJiddan / total * 100) : 0}%</td></tr>
        <tr><td style="color: #b45309; font-weight: bold;">• Jayyid</td><td><strong>${countJayyid}</strong> siswa</td><td>${latestReports.length > 0 ? Math.round(countJayyid / total * 100) : 0}%</td></tr>
        <tr><td style="color: #e11d48; font-weight: bold;">⚠ Rasib (Mengulang)</td><td><strong>${countRasib}</strong> siswa</td><td>${latestReports.length > 0 ? Math.round(countRasib / total * 100) : 0}%</td></tr>
        <tr style="background-color: #ecfdf5; font-weight: bold;"><td>Total Siswa Disimak</td><td>${latestReports.length} siswa</td><td>100%</td></tr>
      </table>
      
      <h2>2. Progress Ketuntasan Target Per Tingkat (Grade)</h2>
      <table>
        <thead>
          <tr style="background-color: #064e3b; color: white;">
            <th rowspan="2" style="border: 1px solid #cbd5e1; padding: 8px; text-align: left; vertical-align: middle;">Tingkat (Grade)</th>
            <th rowspan="2" style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; vertical-align: middle;">Total Siswa</th>
            <th colspan="4" style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #047857;">Target Bacaan (Iqro / Al-Qur'an)</th>
            <th colspan="4" style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #6d28d9;">Target Hafalan</th>
          </tr>
          <tr style="color: white;">
            <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #059669; font-size: 11px;">Tercapai</th>
            <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #059669; font-size: 11px;">Hampir Tercapai</th>
            <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #059669; font-size: 11px;">Tertinggal</th>
            <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #059669; font-size: 11px;">%</th>
            <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #7c3aed; font-size: 11px;">Tercapai</th>
            <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #7c3aed; font-size: 11px;">Hampir Tercapai</th>
            <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #7c3aed; font-size: 11px;">Tertinggal</th>
            <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #7c3aed; font-size: 11px;">%</th>
          </tr>
        </thead>
        <tbody>
          ${tableRowsHtml}
          ${totalRowHtml}
        </tbody>
      </table>
      <div style="font-size: 11px; color: #64748b; margin-top: 6px; font-style: italic;">
        * Keterangan Kategori Ketuntasan: <strong>Tercapai</strong> (Mencapai target kurikulum), <strong>Hampir Tercapai</strong> (Bacaan &le; ${tol.toleransiHalamanBacaan} halaman sebelum target / Hafalan &le; ${tol.toleransiSuratHafalan} surat sebelum target), <strong>Tertinggal</strong> (Bacaan &gt; ${tol.toleransiHalamanBacaan} halaman sebelum target / Hafalan &gt; ${tol.toleransiSuratHafalan} surat sebelum target).
      </div>
      
      ${renderGradeBarChartSectionHtml(gradeStatsList)}
      
      <h2>4. Komposisi Tipe Laporan Masuk</h2>
      <table>
        <tr style="background-color: #f1f5f9;"><th>Tipe Laporan</th><th>Jumlah Entri</th></tr>
        <tr><td>📖 Iqro'</td><td>${reports.filter(r => r.report_type === 'iqro').length} laporan</td></tr>
        <tr><td>📖 Bacaan Al-Qur'an</td><td>${reports.filter(r => r.report_type === 'quran').length} laporan</td></tr>
        <tr><td>📚 Hafalan</td><td>${reports.filter(r => r.report_type === 'hafalan').length} laporan</td></tr>
      </table>
      
      <div class="stats-box">
        <strong>📌 Ringkasan Umum:</strong><br>
        &bull; Total Siswa Terdaftar: <strong>${students.length}</strong> siswa<br>
        &bull; Total Entri Laporan Dalam Periode Ini: <strong>${reportCount}</strong> entri<br>
        &bull; Rata-rata Tingkat Kelancaran Siswa: <strong>${avg}%</strong>
      </div>
      
      <div class="footer">
        Dicetak secara otomatis dari Sistem IKASI Qur'an Learning pada ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} pukul ${new Date().toLocaleTimeString('id-ID')}.
      </div>
    </body>
  </html>`;
  
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Statistik-${statsPeriod}-${today().replace(/-/g, '')}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
  showToast('Laporan statistik berhasil diunduh', 'success');
}

function printStats() {
  const reports = getReportsByPeriod(statsPeriod);
  const latestReports = getLatestStudentStatus(reports);
  const students = getStudents();
  const map = getGradeKelasMap();
  const tol = getKetuntasanTolerance();
  const countMumtaz = latestReports.filter(r => normalizeReportStatus(r.status) === 'Mumtaz').length;
  const countJayyidJiddan = latestReports.filter(r => normalizeReportStatus(r.status) === 'Jayyid jiddan').length;
  const countJayyid = latestReports.filter(r => normalizeReportStatus(r.status) === 'Jayyid').length;
  const countRasib = latestReports.filter(r => normalizeReportStatus(r.status) === 'Rasib').length;
  const total = latestReports.length || 1;
  const reportCount = reports.length;
  const totalLulus = countMumtaz + countJayyidJiddan + countJayyid;
  const avg = latestReports.length > 0 ? Math.round(totalLulus / latestReports.length * 100) : 0;

  const gradeStatsList = [];
  let grandTotalSiswa = 0;
  let grandTercapaiBacaan = 0;
  let grandHampirTercapaiBacaan = 0;
  let grandTertinggalBacaan = 0;
  let grandTercapaiHafalan = 0;
  let grandHampirTercapaiHafalan = 0;
  let grandTertinggalHafalan = 0;

  const tableRowsHtml = Object.keys(map).map(gradeName => {
    const ks = students.filter(s => s.grade === gradeName);
    const totalSiswa = ks.length;
    const stMetrics = calculateTuntasMetrics(ks, reports);
    
    const tercapaiB = stMetrics.tuntasBacaan;
    const hampirTercapaiB = stMetrics.hampirTercapaiBacaan;
    const tertinggalB = stMetrics.tertinggalBacaan;
    const pctB = totalSiswa > 0 ? Math.round((tercapaiB / totalSiswa) * 100) : 0;

    const tercapaiH = stMetrics.tuntasHafalan;
    const hampirTercapaiH = stMetrics.hampirTercapaiHafalan;
    const tertinggalH = stMetrics.tertinggalHafalan;
    const pctH = totalSiswa > 0 ? Math.round((tercapaiH / totalSiswa) * 100) : 0;

    grandTotalSiswa += totalSiswa;
    grandTercapaiBacaan += tercapaiB;
    grandHampirTercapaiBacaan += hampirTercapaiB;
    grandTertinggalBacaan += tertinggalB;
    grandTercapaiHafalan += tercapaiH;
    grandHampirTercapaiHafalan += hampirTercapaiH;
    grandTertinggalHafalan += tertinggalH;

    gradeStatsList.push({
      gradeName,
      totalSiswa,
      tercapaiB,
      hampirTercapaiB,
      tertinggalB,
      pctB,
      tercapaiH,
      hampirTercapaiH,
      tertinggalH,
      pctH
    });

    return `
      <tr>
        <td style="font-weight: bold; border: 1px solid #cbd5e1; padding: 7px;">${escapeHtml(gradeName)}</td>
        <td style="text-align: center; border: 1px solid #cbd5e1; padding: 7px;">${totalSiswa}</td>
        <td style="text-align: center; font-weight: bold; color: #047857; border: 1px solid #cbd5e1; padding: 7px; background-color: #f0fdf4;">${tercapaiB}</td>
        <td style="text-align: center; font-weight: bold; color: #b45309; border: 1px solid #cbd5e1; padding: 7px; background-color: #fffbeb;">${hampirTercapaiB}</td>
        <td style="text-align: center; color: #b91c1c; border: 1px solid #cbd5e1; padding: 7px; background-color: #fef2f2;">${tertinggalB}</td>
        <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1; padding: 7px;">${pctB}%</td>
        <td style="text-align: center; font-weight: bold; color: #6d28d9; border: 1px solid #cbd5e1; padding: 7px; background-color: #faf5ff;">${tercapaiH}</td>
        <td style="text-align: center; font-weight: bold; color: #b45309; border: 1px solid #cbd5e1; padding: 7px; background-color: #fffbeb;">${hampirTercapaiH}</td>
        <td style="text-align: center; color: #b91c1c; border: 1px solid #cbd5e1; padding: 7px; background-color: #fef2f2;">${tertinggalH}</td>
        <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1; padding: 7px;">${pctH}%</td>
      </tr>
    `;
  }).join('');

  const grandPctBacaan = grandTotalSiswa > 0 ? Math.round((grandTercapaiBacaan / grandTotalSiswa) * 100) : 0;
  const grandPctHafalan = grandTotalSiswa > 0 ? Math.round((grandTercapaiHafalan / grandTotalSiswa) * 100) : 0;

  const totalRowHtml = `
    <tr style="background-color: #f8fafc; font-weight: bold; border-top: 2px solid #059669;">
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: left;">TOTAL KESELURUHAN</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${grandTotalSiswa}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #047857; background-color: #dcfce7;">${grandTercapaiBacaan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #b45309; background-color: #fef3c7;">${grandHampirTercapaiBacaan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #b91c1c; background-color: #fee2e2;">${grandTertinggalBacaan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${grandPctBacaan}%</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #6d28d9; background-color: #f3e8ff;">${grandTercapaiHafalan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #b45309; background-color: #fef3c7;">${grandHampirTercapaiHafalan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #b91c1c; background-color: #fee2e2;">${grandTertinggalHafalan}</td>
      <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${grandPctHafalan}%</td>
    </tr>
  `;
  
  let printContent = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8">
      <title>Cetak Laporan Statistik Pembelajaran</title>
      <style>
        @media print {
          body { margin: 0; padding: 15px; }
          .no-print { display: none !important; }
        }
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b; line-height: 1.5; padding: 20px; }
        .container { max-width: 900px; margin: 0 auto; }
        h1 { color: #047857; text-align: center; border-bottom: 3px solid #047857; padding-bottom: 8px; font-size: 22px; margin-bottom: 5px; }
        .header-info { text-align: center; margin-bottom: 20px; color: #475569; font-size: 13px; font-weight: 500; }
        h2 { color: #0f172a; margin-top: 25px; font-size: 15px; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
        th { padding: 7px; text-align: left; }
        td { padding: 7px; }
        .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 20px; }
        .stat-card { padding: 12px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #047857; border-radius: 6px; }
        .stat-value { font-size: 22px; font-weight: bold; color: #047857; }
        .stat-label { font-size: 11px; color: #64748b; margin-top: 4px; font-weight: 600; text-transform: uppercase; }
        button { padding: 10px 18px; background-color: #047857; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 13px; }
        button:hover { background-color: #065f46; }
        .no-print { text-align: center; margin-bottom: 25px; background: #f1f5f9; padding: 12px; border-radius: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="no-print">
          <button onclick="window.print()">🖨️ Cetak Dokumen Sekarang</button>
          <button onclick="window.close()" style="background-color: #64748b; margin-left: 8px;">❌ Tutup</button>
        </div>
        
        <h1>📊 Laporan Statistik Pembelajaran Al-Qur'an</h1>
        <div class="header-info">
          Periode: <strong>${getPeriodLabel()}</strong><br>
          Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} pukul ${new Date().toLocaleTimeString('id-ID')}
        </div>
        
        <h2>1. Status Capaian Laporan Siswa (Update Terakhir)</h2>
        <table>
          <tr style="background-color: #f1f5f9;">
            <th style="border: 1px solid #cbd5e1; padding: 8px;">Status</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">Jumlah Siswa</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">Persentase</th>
          </tr>
          <tr>
            <td style="font-weight:bold; color:#047857; border: 1px solid #cbd5e1; padding: 8px;">⭐ Mumtaz</td>
            <td style="text-align: center; border: 1px solid #cbd5e1; padding: 8px;"><strong>${countMumtaz}</strong> siswa</td>
            <td style="text-align: center; border: 1px solid #cbd5e1; padding: 8px;">${latestReports.length > 0 ? Math.round(countMumtaz / total * 100) : 0}%</td>
          </tr>
          <tr>
            <td style="font-weight:bold; color:#0284c7; border: 1px solid #cbd5e1; padding: 8px;">✓ Jayyid jiddan</td>
            <td style="text-align: center; border: 1px solid #cbd5e1; padding: 8px;"><strong>${countJayyidJiddan}</strong> siswa</td>
            <td style="text-align: center; border: 1px solid #cbd5e1; padding: 8px;">${latestReports.length > 0 ? Math.round(countJayyidJiddan / total * 100) : 0}%</td>
          </tr>
          <tr>
            <td style="font-weight:bold; color:#b45309; border: 1px solid #cbd5e1; padding: 8px;">• Jayyid</td>
            <td style="text-align: center; border: 1px solid #cbd5e1; padding: 8px;"><strong>${countJayyid}</strong> siswa</td>
            <td style="text-align: center; border: 1px solid #cbd5e1; padding: 8px;">${latestReports.length > 0 ? Math.round(countJayyid / total * 100) : 0}%</td>
          </tr>
          <tr>
            <td style="font-weight:bold; color:#e11d48; border: 1px solid #cbd5e1; padding: 8px;">⚠ Rasib (Mengulang)</td>
            <td style="text-align: center; border: 1px solid #cbd5e1; padding: 8px;"><strong>${countRasib}</strong> siswa</td>
            <td style="text-align: center; border: 1px solid #cbd5e1; padding: 8px;">${latestReports.length > 0 ? Math.round(countRasib / total * 100) : 0}%</td>
          </tr>
          <tr style="background-color: #ecfdf5; font-weight: bold;">
            <td style="border: 1px solid #cbd5e1; padding: 8px;">Total Siswa Disimak</td>
            <td style="text-align: center; border: 1px solid #cbd5e1; padding: 8px;">${latestReports.length} siswa</td>
            <td style="text-align: center; border: 1px solid #cbd5e1; padding: 8px;">100%</td>
          </tr>
        </table>
        
        <h2>2. Progress Ketuntasan Target Per Tingkat (Grade)</h2>
        <table>
          <thead>
            <tr style="background-color: #064e3b; color: white;">
              <th rowspan="2" style="border: 1px solid #cbd5e1; padding: 8px; text-align: left; vertical-align: middle;">Tingkat (Grade)</th>
              <th rowspan="2" style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; vertical-align: middle;">Total Siswa</th>
              <th colspan="4" style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #047857;">Target Bacaan (Iqro / Al-Qur'an)</th>
              <th colspan="4" style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #6d28d9;">Target Hafalan</th>
            </tr>
            <tr style="color: white;">
              <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #059669; font-size: 11px;">Tercapai</th>
              <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #059669; font-size: 11px;">Hampir Tercapai</th>
              <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #059669; font-size: 11px;">Tertinggal</th>
              <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #059669; font-size: 11px;">%</th>
              <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #7c3aed; font-size: 11px;">Tercapai</th>
              <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #7c3aed; font-size: 11px;">Hampir Tercapai</th>
              <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #7c3aed; font-size: 11px;">Tertinggal</th>
              <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; background-color: #7c3aed; font-size: 11px;">%</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
            ${totalRowHtml}
          </tbody>
        </table>
        <div style="font-size: 11px; color: #64748b; margin-top: 6px; font-style: italic;">
          * Keterangan Kategori Ketuntasan: <strong>Tercapai</strong> (Mencapai target kurikulum), <strong>Hampir Tercapai</strong> (Bacaan &le; ${tol.toleransiHalamanBacaan} halaman sebelum target / Hafalan &le; ${tol.toleransiSuratHafalan} surat sebelum target), <strong>Tertinggal</strong> (Bacaan &gt; ${tol.toleransiHalamanBacaan} halaman sebelum target / Hafalan &gt; ${tol.toleransiSuratHafalan} surat sebelum target).
        </div>
        
        ${renderGradeBarChartSectionHtml(gradeStatsList)}
        
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">${students.length}</div>
            <div class="stat-label">Total Siswa Terdaftar</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${reportCount}</div>
            <div class="stat-label">Total Laporan Masuk</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${avg}%</div>
            <div class="stat-label">Tingkat Kelancaran</div>
          </div>
        </div>
      </div>
    </body>
  </html>`;
  
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(printContent);
    printWindow.document.close();
  }
}

function getStudentHalaqohMap() {
  const map = {};
  const halaqohList = typeof getHalaqohList === 'function' ? getHalaqohList() : [];
  halaqohList.forEach(h => {
    (h.student_ids || []).forEach(sid => {
      if (!map[sid]) {
        map[sid] = {
          halaqohName: h.name || '-',
          teacherName: h.teacher_name || '-'
        };
      }
    });
  });
  return map;
}

function evaluateStudentTargetsForExport(student, stReports, globalTolerance) {
  const grade = student.grade;
  const sortDesc = (a, b) => new Date(b.tanggal || 0) - new Date(a.tanggal || 0) || new Date(b.created_at || 0) - new Date(a.created_at || 0);

  const bacaanReports = stReports.filter(r => r.report_type === 'iqro' || r.report_type === 'quran').sort(sortDesc);
  const hafalanReports = stReports.filter(r => r.report_type === 'hafalan').sort(sortDesc);

  const tIqro = allData.find(x => x.type === 'setting' && x.subject === `iqro_target_${grade}`)?.data || { target_iqro_jilid: 1, target_iqro_halaman: 120 };
  const tHafalan = allData.find(x => x.type === 'setting' && x.subject === `hafalan_target_${grade}`)?.data || { target_hafalan_juz: 30, target_surat_awal: '', target_ayat_akhir: 1 };

  const tolBacaan = (tIqro && typeof tIqro.toleransi_halaman === 'number') ? tIqro.toleransi_halaman : globalTolerance.toleransiHalamanBacaan;
  const tolHafalan = (tHafalan && typeof tHafalan.toleransi_surat === 'number') ? tHafalan.toleransi_surat : globalTolerance.toleransiSuratHafalan;

  const targetBacaanScore = getBacaanScore('iqro', tIqro.target_iqro_jilid, tIqro.target_iqro_halaman);
  const targetHafalanScore = getHafalanScore(tHafalan.target_hafalan_juz, tHafalan.target_surat_awal, tHafalan.target_ayat_akhir);
  const targetPageIndex = getIqroPageIndex(tIqro.target_iqro_jilid, tIqro.target_iqro_halaman);

  const targetBacaanLabel = `Jilid ${tIqro.target_iqro_jilid} Hal ${tIqro.target_iqro_halaman}`;
  const targetHafalanLabel = `${tHafalan.target_surat_awal || 'Juz ' + (tHafalan.target_hafalan_juz || 30)} Ayat ${tHafalan.target_ayat_akhir || 1}`;

  // Bacaan
  let capaianBacaan = 'Belum ada laporan';
  let statusKetuntasanBacaan = 'Tertinggal';
  if (bacaanReports.length > 0) {
    const latest = bacaanReports[0];
    capaianBacaan = latest.report_type === 'iqro'
      ? `Jilid ${latest.iqro_jilid} Hal ${latest.iqro_halaman}`
      : `Juz ${latest.juz} ${latest.surat} (${latest.ayat_dari}-${latest.ayat_sampai})`;
    const isTercapai = latest.report_type === 'quran' || getBacaanScore(latest.report_type, latest.iqro_jilid, latest.iqro_halaman) >= targetBacaanScore;
    if (isTercapai) {
      statusKetuntasanBacaan = 'Tercapai';
    } else {
      const pageDiff = targetPageIndex - getIqroPageIndex(latest.iqro_jilid, latest.iqro_halaman);
      statusKetuntasanBacaan = pageDiff <= tolBacaan ? 'Hampir Tercapai' : 'Tertinggal';
    }
  } else {
    const initJilid = parseInt(student.iqro_jilid) || 0;
    const initHal = parseInt(student.iqro_halaman) || 0;
    if (initJilid > 0) {
      capaianBacaan = `Data Awal: Jilid ${initJilid} Hal ${initHal}`;
      const isTercapai = getBacaanScore('iqro', initJilid, initHal) >= targetBacaanScore;
      if (isTercapai) {
        statusKetuntasanBacaan = 'Tercapai';
      } else {
        const pageDiff = targetPageIndex - getIqroPageIndex(initJilid, initHal);
        statusKetuntasanBacaan = pageDiff <= tolBacaan ? 'Hampir Tercapai' : 'Tertinggal';
      }
    } else {
      const pageDiff = targetPageIndex - 1;
      statusKetuntasanBacaan = (pageDiff <= tolBacaan && targetPageIndex <= tolBacaan) ? 'Hampir Tercapai' : 'Tertinggal';
    }
  }

  // Hafalan
  const targetSurat = tHafalan.target_surat_awal || (getSuratByJuz(tHafalan.target_hafalan_juz || 30)[0]?.name || 'An-Naba');
  let targetSuratIdx = getHafalanSuratIndex(targetSurat);
  if (targetSuratIdx === -1) targetSuratIdx = getHafalanSuratIndex('An-Naba');

  let capaianHafalan = 'Belum ada laporan';
  let statusKetuntasanHafalan = 'Tertinggal';
  if (hafalanReports.length > 0) {
    const latest = hafalanReports[0];
    capaianHafalan = `Juz ${latest.juz} ${latest.surat} (${latest.ayat_dari}-${latest.ayat_sampai})`;
    if (getHafalanScore(latest.juz, latest.surat, latest.ayat_sampai) >= targetHafalanScore) {
      statusKetuntasanHafalan = 'Tercapai';
    } else {
      const studentSuratIdx = getHafalanSuratIndex(latest.surat);
      if (studentSuratIdx !== -1) {
        const suratDiff = targetSuratIdx - studentSuratIdx;
        statusKetuntasanHafalan = (suratDiff <= tolHafalan && suratDiff >= 0) ? 'Hampir Tercapai' : 'Tertinggal';
      }
    }
  }

  return {
    capaianBacaan,
    targetBacaanLabel,
    statusKetuntasanBacaan,
    capaianHafalan,
    targetHafalanLabel,
    statusKetuntasanHafalan
  };
}

function getSingleReportKetuntasan(r, student) {
  if (!student) return '-';
  const grade = student.grade;
  if (r.report_type === 'iqro' || r.report_type === 'quran') {
    const tIqro = allData.find(x => x.type === 'setting' && x.subject === `iqro_target_${grade}`)?.data;
    if (!tIqro) return 'Belum ada target';
    const targetScore = getBacaanScore('iqro', tIqro.target_iqro_jilid, tIqro.target_iqro_halaman);
    const reportScore = getBacaanScore(r.report_type, r.iqro_jilid, r.iqro_halaman);
    return reportScore >= targetScore ? 'Tuntas' : 'Belum Tuntas';
  }
  if (r.report_type === 'hafalan') {
    const tHafalan = allData.find(x => x.type === 'setting' && x.subject === `hafalan_target_${grade}`)?.data;
    if (!tHafalan) return 'Belum ada target';
    const targetScore = getHafalanScore(tHafalan.target_hafalan_juz, tHafalan.target_surat_awal, tHafalan.target_ayat_akhir);
    const reportScore = getHafalanScore(r.juz, r.surat, r.ayat_sampai);
    return reportScore >= targetScore ? 'Tuntas' : 'Belum Tuntas';
  }
  return '-';
}

function exportStatsExcel() {
  if (typeof XLSX === 'undefined') {
    showToast('Library Excel belum termuat, periksa koneksi internet', 'error');
    return;
  }

  const reports = getReportsByPeriod(statsPeriod);
  const latestReports = getLatestStudentStatus(reports);
  const students = getStudents();
  const map = getGradeKelasMap();
  const tol = getKetuntasanTolerance();
  const halaqohMap = getStudentHalaqohMap();

  const countMumtaz = latestReports.filter(r => normalizeReportStatus(r.status) === 'Mumtaz').length;
  const countJayyidJiddan = latestReports.filter(r => normalizeReportStatus(r.status) === 'Jayyid jiddan').length;
  const countJayyid = latestReports.filter(r => normalizeReportStatus(r.status) === 'Jayyid').length;
  const countRasib = latestReports.filter(r => normalizeReportStatus(r.status) === 'Rasib').length;
  const total = latestReports.length || 1;
  const reportCount = reports.length;
  const totalLulus = countMumtaz + countJayyidJiddan + countJayyid;
  const avg = latestReports.length > 0 ? Math.round(totalLulus / latestReports.length * 100) : 0;

  // ===== SHEET 1: RINGKASAN STATISTIK (DATA SUDAH JADI SEPERTI PDF) =====
  const summaryAoa = [
    ['LAPORAN STATISTIK PEMBELAJARAN AL-QUR\'AN'],
    ['Periode Laporan', getPeriodLabel()],
    ['Total Laporan Masuk', reportCount],
    ['Tanggal Export', new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('id-ID')],
    [],
    ['1. STATUS CAPAIAN LAPORAN SISWA (UPDATE TERAKHIR)'],
    ['Status', 'Jumlah Siswa', 'Persentase (%)'],
    ['Mumtaz', countMumtaz, latestReports.length > 0 ? Math.round(countMumtaz / total * 100) : 0],
    ['Jayyid jiddan', countJayyidJiddan, latestReports.length > 0 ? Math.round(countJayyidJiddan / total * 100) : 0],
    ['Jayyid', countJayyid, latestReports.length > 0 ? Math.round(countJayyid / total * 100) : 0],
    ['Rasib (Mengulang)', countRasib, latestReports.length > 0 ? Math.round(countRasib / total * 100) : 0],
    ['Total Siswa Disimak', latestReports.length, latestReports.length > 0 ? 100 : 0],
    [],
    ['2. PROGRESS KETUNTASAN TARGET PER TINGKAT (GRADE)'],
    ['Tingkat (Grade)', 'Total Siswa', 'Bacaan: Tercapai', 'Bacaan: Hampir Tercapai', 'Bacaan: Tertinggal', 'Bacaan: % Tercapai', 'Hafalan: Tercapai', 'Hafalan: Hampir Tercapai', 'Hafalan: Tertinggal', 'Hafalan: % Tercapai']
  ];

  let grandTotalSiswa = 0;
  let grandTercapaiB = 0, grandHampirB = 0, grandTertinggalB = 0;
  let grandTercapaiH = 0, grandHampirH = 0, grandTertinggalH = 0;

  Object.keys(map).forEach(gradeName => {
    const ks = students.filter(s => s.grade === gradeName);
    const totalSiswa = ks.length;
    const stMetrics = calculateTuntasMetrics(ks, reports);
    const pctB = totalSiswa > 0 ? Math.round((stMetrics.tuntasBacaan / totalSiswa) * 100) : 0;
    const pctH = totalSiswa > 0 ? Math.round((stMetrics.tuntasHafalan / totalSiswa) * 100) : 0;

    grandTotalSiswa += totalSiswa;
    grandTercapaiB += stMetrics.tuntasBacaan;
    grandHampirB += stMetrics.hampirTercapaiBacaan;
    grandTertinggalB += stMetrics.tertinggalBacaan;
    grandTercapaiH += stMetrics.tuntasHafalan;
    grandHampirH += stMetrics.hampirTercapaiHafalan;
    grandTertinggalH += stMetrics.tertinggalHafalan;

    summaryAoa.push([
      gradeName,
      totalSiswa,
      stMetrics.tuntasBacaan,
      stMetrics.hampirTercapaiBacaan,
      stMetrics.tertinggalBacaan,
      pctB,
      stMetrics.tuntasHafalan,
      stMetrics.hampirTercapaiHafalan,
      stMetrics.tertinggalHafalan,
      pctH
    ]);
  });

  const grandPctB = grandTotalSiswa > 0 ? Math.round((grandTercapaiB / grandTotalSiswa) * 100) : 0;
  const grandPctH = grandTotalSiswa > 0 ? Math.round((grandTercapaiH / grandTotalSiswa) * 100) : 0;
  summaryAoa.push([
    'TOTAL KESELURUHAN',
    grandTotalSiswa,
    grandTercapaiB,
    grandHampirB,
    grandTertinggalB,
    grandPctB,
    grandTercapaiH,
    grandHampirH,
    grandTertinggalH,
    grandPctH
  ]);
  summaryAoa.push([`Keterangan Toleransi: Hampir Tercapai = Bacaan <= ${tol.toleransiHalamanBacaan} halaman sebelum target / Hafalan <= ${tol.toleransiSuratHafalan} surat sebelum target`]);

  summaryAoa.push(
    [],
    ['3. KOMPOSISI TIPE LAPORAN MASUK'],
    ['Tipe Laporan', 'Jumlah Entri'],
    ['Iqro\'', reports.filter(r => r.report_type === 'iqro').length],
    ['Bacaan Al-Qur\'an', reports.filter(r => r.report_type === 'quran').length],
    ['Hafalan', reports.filter(r => r.report_type === 'hafalan').length],
    ['Total Entri', reportCount],
    [],
    ['4. RINGKASAN UMUM'],
    ['Total Siswa Terdaftar', students.length],
    ['Total Entri Laporan Dalam Periode Ini', reportCount],
    ['Rata-rata Tingkat Kelancaran Siswa (%)', avg]
  );

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryAoa);
  wsSummary['!cols'] = [
    { wch: 28 }, { wch: 16 }, { wch: 18 }, { wch: 22 }, { wch: 18 },
    { wch: 18 }, { wch: 18 }, { wch: 22 }, { wch: 18 }, { wch: 18 }
  ];

  // ===== SHEET 2: DATA RAW LAPORAN (UNTUK DIOLAH TIM MONITORING) =====
  const sortedRawReports = [...reports].sort((a, b) => {
    const dDiff = new Date(b.tanggal || 0) - new Date(a.tanggal || 0);
    if (dDiff !== 0) return dDiff;
    return new Date(b.created_at || 0) - new Date(a.created_at || 0);
  });

  const rawReportsAoa = [
    [
      'No', 'ID Laporan', 'Tanggal', 'ID Siswa', 'Nama Siswa', 'Tingkat (Grade)', 'Kelas',
      'Halaqoh', 'Guru Pembimbing', 'Kategori', 'Tipe Laporan', 'Jilid Iqro', 'Halaman Iqro',
      'Juz', 'Surat', 'Ayat Dari', 'Ayat Sampai', 'Jumlah Ayat', 'Status Kelancaran',
      'Ketuntasan Target', 'Catatan Guru', 'Waktu Input'
    ]
  ];

  sortedRawReports.forEach((r, idx) => {
    const student = students.find(s => s.__backendId === r.student_id);
    const hInfo = halaqohMap[r.student_id] || { halaqohName: '-', teacherName: '-' };
    const isIqro = r.report_type === 'iqro';
    const kategori = (isIqro || r.report_type === 'quran') ? 'Bacaan' : 'Hafalan';
    const ayatDari = !isIqro ? (parseInt(r.ayat_dari) || 0) : '';
    const ayatSampai = !isIqro ? (parseInt(r.ayat_sampai) || 0) : '';
    const jumlahAyat = (!isIqro && ayatSampai >= ayatDari && ayatDari > 0) ? (ayatSampai - ayatDari + 1) : (!isIqro ? 0 : '');

    rawReportsAoa.push([
      idx + 1,
      r.__backendId || '',
      extractDateStr(r.tanggal) || '-',
      r.student_id || '',
      student?.name || '-',
      student?.grade || '-',
      student?.kelas || '-',
      hInfo.halaqohName,
      hInfo.teacherName,
      kategori,
      r.report_type || '-',
      isIqro ? (parseInt(r.iqro_jilid) || 0) : '',
      isIqro ? (parseInt(r.iqro_halaman) || 0) : '',
      !isIqro ? (parseInt(r.juz) || 0) : '',
      !isIqro ? (r.surat || '') : '',
      ayatDari,
      ayatSampai,
      jumlahAyat,
      normalizeReportStatus(r.status) || '-',
      getSingleReportKetuntasan(r, student),
      r.catatan || '',
      r.created_at || ''
    ]);
  });

  const wsRawReports = XLSX.utils.aoa_to_sheet(rawReportsAoa);
  wsRawReports['!cols'] = [
    { wch: 5 }, { wch: 18 }, { wch: 12 }, { wch: 18 }, { wch: 24 }, { wch: 15 }, { wch: 13 },
    { wch: 20 }, { wch: 22 }, { wch: 10 }, { wch: 12 }, { wch: 10 }, { wch: 13 },
    { wch: 6 }, { wch: 18 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 16 },
    { wch: 16 }, { wch: 30 }, { wch: 22 }
  ];

  // ===== SHEET 3: DATA RAW SISWA (REKAP EVALUASI PER SISWA) =====
  const rawStudentsAoa = [
    [
      'No', 'ID Siswa', 'Nama Siswa', 'Tingkat (Grade)', 'Kelas', 'Halaqoh', 'Guru Pembimbing',
      'Jumlah Laporan (Periode)', 'Tanggal Laporan Terakhir', 'Status Kelancaran Terakhir',
      'Capaian Bacaan Terakhir', 'Target Bacaan Grade', 'Ketuntasan Bacaan',
      'Capaian Hafalan Terakhir', 'Target Hafalan Grade', 'Ketuntasan Hafalan'
    ]
  ];

  const sortedStudents = [...students].sort((a, b) => (a.grade || '').localeCompare(b.grade || '') || (a.kelas || '').localeCompare(b.kelas || '') || (a.name || '').localeCompare(b.name || ''));
  sortedStudents.forEach((student, idx) => {
    const stReports = reports.filter(r => r.student_id === student.__backendId);
    const stSorted = [...stReports].sort((a, b) => new Date(b.tanggal || 0) - new Date(a.tanggal || 0) || new Date(b.created_at || 0) - new Date(a.created_at || 0));
    const latest = stSorted[0];
    const hInfo = halaqohMap[student.__backendId] || { halaqohName: '-', teacherName: '-' };
    const evalRes = evaluateStudentTargetsForExport(student, stReports, tol);

    rawStudentsAoa.push([
      idx + 1,
      student.__backendId || '',
      student.name || '-',
      student.grade || '-',
      student.kelas || '-',
      hInfo.halaqohName,
      hInfo.teacherName,
      stReports.length,
      latest ? (extractDateStr(latest.tanggal) || '-') : '-',
      latest ? normalizeReportStatus(latest.status) : '-',
      evalRes.capaianBacaan,
      evalRes.targetBacaanLabel,
      evalRes.statusKetuntasanBacaan,
      evalRes.capaianHafalan,
      evalRes.targetHafalanLabel,
      evalRes.statusKetuntasanHafalan
    ]);
  });

  const wsRawStudents = XLSX.utils.aoa_to_sheet(rawStudentsAoa);
  wsRawStudents['!cols'] = [
    { wch: 5 }, { wch: 18 }, { wch: 24 }, { wch: 15 }, { wch: 13 }, { wch: 20 }, { wch: 22 },
    { wch: 16 }, { wch: 18 }, { wch: 20 },
    { wch: 28 }, { wch: 20 }, { wch: 18 },
    { wch: 28 }, { wch: 24 }, { wch: 18 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan Statistik');
  XLSX.utils.book_append_sheet(wb, wsRawReports, 'Data RAW Laporan');
  XLSX.utils.book_append_sheet(wb, wsRawStudents, 'Data RAW Siswa');

  XLSX.writeFile(wb, `Statistik-${statsPeriod}-${today().replace(/-/g, '')}.xlsx`);
  showToast('Statistik & Data RAW Excel berhasil diunduh', 'success');
}
