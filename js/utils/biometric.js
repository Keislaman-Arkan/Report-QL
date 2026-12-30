/**
 * Modul Utilitas Login Cepat Biometrik (WebAuthn + WebCrypto AES-GCM 256-bit)
 * Menyimpan kredensial terenkripsi di localStorage agar setiap login biometrik
 * selalu menerbitkan sesi Supabase Auth baru yang segar (menghindari Invalid Refresh Token).
 */
(function (global) {
  const STORAGE_KEY = 'ql_biometric_creds_v1';

  function bufferToBase64Url(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBuffer(base64Url) {
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (base64.length % 4)) % 4;
    const padded = base64 + '='.repeat(padLen);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function readStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeStore(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list || []));
  }

  function normalizeUserKey(username) {
    return String(username || '').trim().toLowerCase();
  }

  async function encryptCredentials(payload) {
    const key = await window.crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(JSON.stringify(payload));
    const encrypted = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoded
    );
    const keyJwk = await window.crypto.subtle.exportKey('jwk', key);
    return {
      iv: bufferToBase64Url(iv.buffer),
      ciphertext: bufferToBase64Url(encrypted),
      keyJwk
    };
  }

  async function decryptCredentials(entry) {
    const key = await window.crypto.subtle.importKey(
      'jwk',
      entry.keyJwk,
      { name: 'AES-GCM' },
      false,
      ['decrypt']
    );
    const iv = new Uint8Array(base64UrlToBuffer(entry.iv));
    const ciphertext = base64UrlToBuffer(entry.ciphertext);
    const decrypted = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );
    return JSON.parse(new TextDecoder().decode(decrypted));
  }

  function mapWebAuthnError(err) {
    if (!err) return 'Verifikasi biometrik gagal.';
    const name = err.name || '';
    if (name === 'NotAllowedError') {
      return 'Verifikasi biometrik dibatalkan atau waktu habis. Silakan coba lagi.';
    }
    if (name === 'NotSupportedError') {
      return 'Autentikator biometrik (Sidik Jari / Face ID / Windows Hello) tidak didukung di browser atau perangkat ini.';
    }
    if (name === 'SecurityError') {
      return 'Akses biometrik ditolak karena konteks keamanan. Pastikan halaman dibuka lewat HTTPS langsung di Safari (iOS) atau Chrome (Android).';
    }
    if (name === 'InvalidStateError') {
      return 'Kredensial biometrik sudah terdaftar sebelumnya pada perangkat ini.';
    }
    return err.message || 'Terjadi kesalahan saat memproses biometrik.';
  }

  async function getSupportDetail() {
    const isSecure = Boolean(window.isSecureContext);
    const hasWebAuthn = Boolean(window.PublicKeyCredential && navigator.credentials);
    const hasCrypto = Boolean(window.crypto && window.crypto.subtle);

    if (!isSecure) {
      return {
        supported: false,
        platformAvailable: false,
        reason: 'Halaman harus diakses melalui HTTPS (Secure Context) agar fitur biometrik dapat digunakan.'
      };
    }

    if (!hasWebAuthn || !hasCrypto) {
      return {
        supported: false,
        platformAvailable: false,
        reason: 'Browser ini tidak mendukung WebAuthn / WebCrypto. Buka langsung di Safari (iOS) atau Chrome (Android), bukan browser bawaan aplikasi seperti WhatsApp.'
      };
    }

    let platformAvailable = false;
    try {
      if (typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
        platformAvailable = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      }
    } catch (e) {
      platformAvailable = false;
    }

    return {
      supported: true,
      platformAvailable,
      reason: platformAvailable
        ? ''
        : 'Perangkat iOS/PWA terkadang melaporkan status sensor belum terdeteksi, namun Anda tetap dapat mencoba mengaktifkan Sidik Jari / Face ID.'
    };
  }

  function isEnrolled(username) {
    const list = readStore();
    if (!username) return list.length > 0;
    const key = normalizeUserKey(username);
    return list.some(item => normalizeUserKey(item.username) === key);
  }

  function getEnrolledList() {
    return readStore().map(item => ({
      credentialId: item.credentialId,
      username: item.username,
      nama: item.nama,
      createdAt: item.createdAt
    }));
  }

  function unenroll(username) {
    if (!username) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    const key = normalizeUserKey(username);
    const filtered = readStore().filter(item => normalizeUserKey(item.username) !== key);
    writeStore(filtered);
  }

  async function enroll({ username, password, nama }) {
    const support = await getSupportDetail();
    if (!support.supported) {
      throw new Error(support.reason);
    }

    const challenge = window.crypto.getRandomValues(new Uint8Array(32));
    const userIdBytes = new TextEncoder().encode(normalizeUserKey(username));
    const rpId = window.location.hostname;

    let credential;
    try {
      credential = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: {
            name: "Qur'an Learning",
            id: rpId
          },
          user: {
            id: userIdBytes,
            name: username,
            displayName: nama || username
          },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7 },   // ES256
            { type: 'public-key', alg: -257 }  // RS256
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            residentKey: 'preferred'
          },
          timeout: 60000,
          attestation: 'none'
        }
      });
    } catch (err) {
      throw new Error(mapWebAuthnError(err));
    }

    if (!credential || !credential.rawId) {
      throw new Error('Gagal membuat kredensial biometrik.');
    }

    const credentialId = bufferToBase64Url(credential.rawId);
    const encrypted = await encryptCredentials({ username, password });

    const key = normalizeUserKey(username);
    const list = readStore().filter(item => normalizeUserKey(item.username) !== key);
    list.push({
      credentialId,
      username,
      nama: nama || username,
      iv: encrypted.iv,
      ciphertext: encrypted.ciphertext,
      keyJwk: encrypted.keyJwk,
      createdAt: new Date().toISOString()
    });
    writeStore(list);

    return { credentialId, username, nama: nama || username };
  }

  async function authenticate(preferredUsername) {
    const support = await getSupportDetail();
    if (!support.supported) {
      throw new Error(support.reason);
    }

    const list = readStore();
    if (list.length === 0) {
      throw new Error('Login biometrik belum aktif di perangkat ini. Silakan login manual terlebih dahulu, lalu aktifkan di Pengaturan Akun.');
    }

    let targetList = list;
    if (preferredUsername) {
      const key = normalizeUserKey(preferredUsername);
      const matched = list.filter(item => normalizeUserKey(item.username) === key);
      if (matched.length > 0) targetList = matched;
    }

    const challenge = window.crypto.getRandomValues(new Uint8Array(32));
    const allowCredentials = targetList.map(item => ({
      type: 'public-key',
      id: base64UrlToBuffer(item.credentialId),
      transports: ['internal']
    }));

    let assertion;
    try {
      assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          rpId: window.location.hostname,
          allowCredentials,
          userVerification: 'required',
          timeout: 60000
        }
      });
    } catch (err) {
      throw new Error(mapWebAuthnError(err));
    }

    if (!assertion || !assertion.rawId) {
      throw new Error('Verifikasi biometrik tidak mengembalikan kredensial.');
    }

    const matchedId = bufferToBase64Url(assertion.rawId);
    const entry = list.find(item => item.credentialId === matchedId) || targetList[0];
    if (!entry) {
      throw new Error('Data kredensial biometrik tidak ditemukan di perangkat ini.');
    }

    try {
      const creds = await decryptCredentials(entry);
      return {
        username: creds.username,
        password: creds.password,
        nama: entry.nama
      };
    } catch (e) {
      throw new Error('Gagal mendekripsi kredensial lokal. Silakan aktifkan ulang biometrik di Pengaturan Akun.');
    }
  }

  global.BiometricAuth = {
    getSupportDetail,
    isEnrolled,
    getEnrolledList,
    enroll,
    authenticate,
    unenroll
  };
})(window);
