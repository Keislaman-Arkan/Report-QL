/**
 * Skrip Migrasi Akun Lama (tabel public.users) ke Supabase Auth
 * Jalankan dengan Node 18+: node migrate-auth.js
 * Membutuhkan file .env berisi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY
 */
const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function toAuthEmail(usernameOrEmail) {
  const raw = String(usernameOrEmail || '').trim().toLowerCase();
  if (!raw) return '';
  if (raw.includes('@')) return raw;
  const clean = raw.replace(/[^a-z0-9._-]/g, '');
  return `${clean || 'user'}@quranlearning.local`;
}

async function supabaseRequest(baseUrl, serviceKey, endpoint, options = {}) {
  const res = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    data = text;
  }
  return { ok: res.ok, status: res.status, data };
}

async function findAuthUserByEmail(baseUrl, serviceKey, email) {
  const res = await supabaseRequest(
    baseUrl,
    serviceKey,
    `/auth/v1/admin/users?page=1&per_page=1000`
  );
  if (!res.ok || !res.data || !Array.isArray(res.data.users)) return null;
  return res.data.users.find(u => (u.email || '').toLowerCase() === email.toLowerCase()) || null;
}

async function main() {
  loadEnv();

  const baseUrl = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  if (!baseUrl || !serviceKey) {
    console.error('ERROR: SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi di file .env');
    process.exit(1);
  }

  console.log('Mengambil daftar akun dari tabel public.users...');
  const usersRes = await supabaseRequest(baseUrl, serviceKey, '/rest/v1/users?select=*');
  if (!usersRes.ok || !Array.isArray(usersRes.data)) {
    console.error('Gagal mengambil tabel users:', usersRes.status, usersRes.data);
    process.exit(1);
  }

  const users = usersRes.data;
  console.log(`Ditemukan ${users.length} akun pada tabel public.users.\n`);

  let migrated = 0;
  let skipped = 0;
  let failed = 0;

  for (const user of users) {
    const label = `${user.name || '(tanpa nama)'} [${user.email || '-'}]`;

    if (user.user_id) {
      console.log(`- SKIP: ${label} sudah memiliki user_id (${user.user_id})`);
      skipped++;
      continue;
    }

    const authEmail = toAuthEmail(user.email || user.name);
    if (!authEmail) {
      console.warn(`! GAGAL: ${label} tidak memiliki username/email yang valid`);
      failed++;
      continue;
    }

    let rawPassword = String(user.password || '');
    if (rawPassword.startsWith('sha256:')) {
      console.warn(`! PERINGATAN: ${label} menggunakan hash sha256 lokal (password asli tidak terbaca). Mengatur password sementara "123456" — harap minta user ganti password setelah login.`);
      rawPassword = '123456';
    } else if (rawPassword.length < 6) {
      console.warn(`! PERINGATAN: Password lama ${label} kurang dari 6 karakter (${rawPassword.length} karakter). Mengisi padding sementara agar diterima Supabase Auth (atau reset manual).`);
      rawPassword = rawPassword.padEnd(6, '0');
    }

    let authUserId = null;
    const createRes = await supabaseRequest(baseUrl, serviceKey, '/auth/v1/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        email: authEmail,
        password: rawPassword,
        email_confirm: true,
        user_metadata: {
          name: user.name || '',
          role: user.role || 'guru'
        }
      })
    });

    if (createRes.ok && createRes.data && createRes.data.id) {
      authUserId = createRes.data.id;
    } else {
      const existing = await findAuthUserByEmail(baseUrl, serviceKey, authEmail);
      if (existing && existing.id) {
        authUserId = existing.id;
        console.log(`  Info: Email ${authEmail} sudah ada di Auth, menghubungkan ke user_id ${authUserId}...`);
      } else {
        console.error(`! GAGAL mendaftarkan ${label} (${authEmail}):`, createRes.data);
        failed++;
        continue;
      }
    }

    const patchPayload = { user_id: authUserId };
    if (!user.email) patchPayload.email = authEmail;

    const patchRes = await supabaseRequest(
      baseUrl,
      serviceKey,
      `/rest/v1/users?id=eq.${encodeURIComponent(user.id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(patchPayload)
      }
    );

    if (!patchRes.ok) {
      console.error(`! GAGAL update user_id untuk ${label}:`, patchRes.data);
      failed++;
      continue;
    }

    console.log(`+ OK: ${label} -> ${authEmail} (user_id: ${authUserId})`);
    migrated++;
  }

  console.log('\n=== Ringkasan Migrasi ===');
  console.log(`Berhasil : ${migrated}`);
  console.log(`Dilewati : ${skipped}`);
  console.log(`Gagal    : ${failed}`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
