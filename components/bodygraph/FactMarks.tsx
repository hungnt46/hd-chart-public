/**
 * Hình nhỏ của bảng thông tin (bảng phải): trung tâm và kênh vẽ bằng ĐÚNG ngôn ngữ của biểu đồ bên cạnh —
 * dáng + màu trung tâm, thanh kênh hai nửa đỏ (Design) / mực (Personality) / sọc (cả hai). Hưng chốt 2026-12-28
 * (STATUS §5 #101). Màu đọc từ `THEMES`, không giữ mã màu riêng. Chỉ là hình minh hoạ: luôn `aria-hidden`,
 * chữ bên cạnh đã nói đủ.
 */
import type { JSX } from 'react';
import { CenterId } from '../../calc-core/rave/derive/tables.js';
import type { ActivationSource } from '../../calc-core/rave/derive/activation-source.js';
import { THEMES } from './theme.js';

const T = THEMES.classic;
const SQUARE = 'M2 2H14V14H2Z';
/** Dáng trong hộp 16×16, hướng tam giác như trên bodygraph. */
const CENTER_SHAPE: Readonly<Record<CenterId, string>> = {
  [CenterId.Head]: 'M8 1.5L15 14H1Z',
  [CenterId.Ajna]: 'M8 14.5L1 2H15Z',
  [CenterId.Throat]: SQUARE,
  [CenterId.G]: 'M8 .8L15.2 8L8 15.2L.8 8Z',
  [CenterId.Heart]: 'M8 2.5L15 13H1Z',
  [CenterId.Spleen]: 'M14.5 8L2 1V15Z',
  [CenterId.SolarPlexus]: 'M1.5 8L14 1V15Z',
  [CenterId.Sacral]: SQUARE,
  [CenterId.Root]: SQUARE,
};
/** Thứ tự đọc: từ trên xuống dưới như trên biểu đồ. */
export const CENTER_ORDER: readonly CenterId[] = [
  CenterId.Head, CenterId.Ajna, CenterId.Throat, CenterId.G, CenterId.Heart,
  CenterId.Spleen, CenterId.SolarPlexus, CenterId.Sacral, CenterId.Root,
];

export function CenterMark({ id }: { id: CenterId }): JSX.Element {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" className="shrink-0" aria-hidden="true">
      <path d={CENTER_SHAPE[id]} fill={T.centerFill[id]} stroke={T.centerStroke} strokeWidth=".8" strokeLinejoin="round" />
    </svg>
  );
}

const HALF = 31, H = 9, STRIPE = 6;
function HalfBar({ x, source }: { x: number; source: ActivationSource }): JSX.Element {
  return (
    /* `<svg>` lồng tự cắt phần tràn ⇒ vạch chéo không lấn sang nửa kia. */
    <svg x={x} width={HALF} height={H} data-half={source}>
      <rect width={HALF} height={H} fill={source === 'personality' ? T.personality : T.design} />
      {source === 'both' && Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${i * STRIPE - 4} ${H + 1}L${i * STRIPE + 1} -1`} stroke={T.personality} strokeWidth="2" />
      ))}
    </svg>
  );
}

/** Thanh kênh: nửa trái = cổng nhỏ, nửa phải = cổng lớn. */
export function ChannelMark({ left, right }: { left: ActivationSource; right: ActivationSource }): JSX.Element {
  return (
    <svg viewBox={`0 0 ${HALF * 2} ${H}`} width={HALF * 2} height={H} aria-hidden="true"
         className="shrink-0 overflow-hidden rounded-full">
      <HalfBar x={0} source={left} />
      <HalfBar x={HALF} source={right} />
    </svg>
  );
}
