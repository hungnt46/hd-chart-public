/**
 * Chữ hiệu "Human Design Vietnam" (Aura): "Human Design" Newsreader + "Vietnam" chữ phụ,
 * hai chữ CÙNG đường chân chữ (website chốt: căn baseline, không căn giữa dọc).
 * Bấm ⇒ trang chủ website, mở ở cửa sổ cha (trong iframe /chart/ phải rời cả iframe).
 * Tên riêng, không dịch.
 * Thiếu chỗ (điện thoại hẹp) thì "Vietnam" TỰ xuống dòng dưới (Hưng chốt cách B, 2026-12-24) — theo chỗ trống,
 * không theo mốc bề ngang: nút "Create Chart" dài hơn "Tạo Chart" nên tiếng Anh chật sớm hơn (tới 384px).
 */
import type { JSX } from 'react';
import { SITE_LINKS } from '../../lib/site-links.js';

/* `testId` chỉ cho chữ hiệu trên header — bảng menu website (luôn nằm trong DOM) dựng thêm một bản không testId. */
/* `tight` (điện thoại có chart, hàng một thêm nút ⋯): chữ co theo bề ngang màn, 20px từ 400px trở lên. */
export function Brand({ small = false, tight = false, testId }: { small?: boolean; tight?: boolean; testId?: string }): JSX.Element {
  return (
    <a href={SITE_LINKS[0]!.href} target="_top" data-testid={testId}
       className="flex min-h-11 min-w-0 items-center text-ink no-underline">
      <span className="inline-flex min-w-0 flex-wrap content-center items-baseline gap-x-1.5 gap-y-0.5">
        <span className={`display whitespace-nowrap leading-none tracking-[-.01em] ${tight ? 'text-[length:min(1.25rem,5vw)]' : small ? 'text-xl' : 'text-[length:var(--text-brand)]'}`}>Human Design</span>
        <span className="text-sm leading-none text-ink-2">Vietnam</span>
      </span>
    </a>
  );
}
