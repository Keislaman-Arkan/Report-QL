/**
 * Vercel Serverless Function: Reset Password User oleh Admin
 * Membutuhkan Environment Variables di Vercel:
 * - SUPABASE_URL
 * - SUPABASE_SERVICE_ROLE_KEY
 */
function toAuthEmail(usernameOrEmail) {
  const raw = String(usernameOrEmail || '').trim().toLowerCase();
  if (!raw) return '';
  if (raw.includes('@')) return raw;
  const clean = raw.replace(/[^a-z0-9._-]/g, '');
  return `${clean || 'user'}@quranlearning.local`;
}

async function supabaseFetch(baseUrl, apiKey, endpoint, options = {}) {
  const res = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`,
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

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const baseUrl = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!baseUrl || !serviceKey) {
    res.status(500).json({ error: 'Konfigurasi server (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) belum diatur di Vercel.' });
    return;
  }

  const authHeader = req.headers.authorization || '';
  const callerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!callerToken) {
    res.status(401).json({ error: 'Sesi login tidak ditemukan. Silakan login ulang sebagai Admin.' });
    return;
  }

  try {
    // 1. Verifikasi JWT pemanggil ke Supabase Auth
    const callerAuthRes = await fetch(`${baseUrl}/auth/v1/user`, {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${callerToken}`
      }
    });
    if (!callerAuthRes.ok) {
      res.status(401).json({ error: 'Token sesi tidak valid atau kedaluwarsa. Silakan login ulang.' });
      return;
    }
    const callerAuthUser = await callerAuthRes.json();

    // 2. Pastikan pemanggil memiliki role 'admin' di tabel public.users
    const adminCheck = await supabaseFetch(
      baseUrl,
      serviceKey,
      `/rest/v1/users?user_id=eq.${encodeURIComponent(callerAuthUser.id)}&select=id,role&limit=1`
    );
    const callerProfile = Array.isArray(adminCheck.data) ? adminCheck.data[0] : null;
    if (!callerProfile || callerProfile.role !== 'admin') {
      res.status(403).json({ error: 'Akses ditolak. Hanya Admin yang dapat mereset password pengguna.' });
      return;
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { targetUserId, targetAuthUserId, email, newPassword } = body;

    if (!newPassword || String(newPassword).length < 6) {
      res.status(400).json({ error: 'Kata sandi baru minimal harus 6 karakter.' });
      return;
    }

    // 3. Cari user_id Auth milik target
    let authUid = targetAuthUserId || null;
    if (!authUid && targetUserId) {
      const targetRes = await supabaseFetch(
        baseUrl,
        serviceKey,
        `/rest/v1/users?id=eq.${encodeURIComponent(targetUserId)}&select=id,user_id,email,name&limit=1`
      );
      const targetRow = Array.isArray(targetRes.data) ? targetRes.data[0] : null;
      if (targetRow) {
        authUid = targetRow.user_id || null;
        if (!authUid) {
          const candidateEmail = toAuthEmail(targetRow.email || targetRow.name || email);
          if (candidateEmail) {
            const listRes = await supabaseFetch(baseUrl, serviceKey, '/auth/v1/admin/users?page=1&per_page=1000');
            const found = listRes.data?.users?.find(u => (u.email || '').toLowerCase() === candidateEmail);
            if (found) {
              authUid = found.id;
              await supabaseFetch(baseUrl, serviceKey, `/rest/v1/users?id=eq.${encodeURIComponent(targetRow.id)}`, {
                method: 'PATCH',
                body: JSON.stringify({ user_id: authUid })
              });
            }
          }
        }
      }
    }

    if (!authUid) {
      res.status(404).json({ error: 'Akun target belum terhubung ke Supabase Auth (user_id kosong).' });
      return;
    }

    // 4. Update password di Supabase Auth via Admin API
    const updateRes = await supabaseFetch(
      baseUrl,
      serviceKey,
      `/auth/v1/admin/users/${encodeURIComponent(authUid)}`,
      {
        method: 'PUT',
        body: JSON.stringify({ password: String(newPassword) })
      }
    );

    if (!updateRes.ok) {
      res.status(updateRes.status || 500).json({
        error: updateRes.data?.msg || updateRes.data?.message || 'Gagal memperbarui password di Supabase Auth.'
      });
      return;
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err?.message || 'Terjadi kesalahan pada server.' });
  }
};
