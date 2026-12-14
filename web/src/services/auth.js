// Menyimpan dan membaca sesi login guru di localStorage.
const KUNCI_TOKEN = 'dolan_token';
const KUNCI_GURU = 'dolan_guru';

export function simpanSesiLogin(token, guru) {
  localStorage.setItem(KUNCI_TOKEN, token);
  localStorage.setItem(KUNCI_GURU, JSON.stringify(guru));
}

export function hapusSesiLogin() {
  localStorage.removeItem(KUNCI_TOKEN);
  localStorage.removeItem(KUNCI_GURU);
}

export function ambilToken() {
  return localStorage.getItem(KUNCI_TOKEN);
}

export function sudahLogin() {
  return Boolean(ambilToken());
}

export function ambilGuru() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_GURU)) || null;
  } catch {
    return null;
  }
}

export function simpanGuru(guru) {
  localStorage.setItem(KUNCI_GURU, JSON.stringify(guru));
}
