/**
 * Cổng mật khẩu HTTP Basic bản WEB CRYPTO — cho Worker của TRANG RIÊNG (`deploy/rieng/`,
 * STATUS §4 Đợt 9 · G4). Cùng luật với `basic-auth.ts` (G3, `node:crypto`), nhưng Worker
 * không có `node:crypto` khi chưa bật `nodejs_compat` — nên viết lại bằng `crypto.subtle`.
 *
 * So THỜI GIAN HẰNG trên băm SHA-256 hai phía: băm trước để hai đầu vào luôn dài bằng nhau,
 * rồi gộp mọi byte khác nhau bằng XOR — không dừng ở byte sai đầu tiên.
 */

/**
 * Đường không cần mật khẩu: manifest + biểu tượng. Chrome tải manifest KHÔNG kèm
 * thông tin đăng nhập, bị 401 là mất nút "Cài ứng dụng" (G1). Hai thứ này
 * không chứa gì riêng tư.
 */
export const PUBLIC_PATHS: readonly RegExp[] = [/^\/manifest\.webmanifest$/, /^\/icons\//];

const enc = new TextEncoder();
const digest = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));

async function sameSecret(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export async function checkBasicAuthWeb(header: string | null, user: string, pass: string): Promise<boolean> {
  if (!header?.startsWith('Basic ')) return false;
  let decoded: string;
  try {
    const bin = atob(header.slice(6).trim());
    decoded = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
  } catch { return false; }
  const i = decoded.indexOf(':');
  if (i < 0) return false;
  // Cả hai phép so đều chạy, không dừng sớm khi tên sai — không để lộ tên nào đúng.
  const [okUser, okPass] = await Promise.all([sameSecret(decoded.slice(0, i), user), sameSecret(decoded.slice(i + 1), pass)]);
  return okUser && okPass;
}
