'use client';
/**
 * Bảng thuộc tính của chart — `data-testid="chart-summary"`.
 *
 * ★ LÁ BÀI (Hưng chốt 2026-12-28 trên ảnh so nhiều mẫu, STATUS §5 #101 — thay chồng thẻ bo tròn của Aura): một
 *   khối vàng bo tròn duy nhất — Hồ sơ lớn · Type · Chiến lược · Thẩm quyền · Dạng xác định · Thập tự, bốn góc là
 *   bốn cổng của Thập tự (trên: Personality mực; dưới: Design đỏ; ☉ trái, ⊕ phải). Bên dưới KHÔNG hộp, ngăn bằng kẻ
 *   mảnh: trung tâm xác định (dáng + màu như biểu đồ) · kênh (thanh hai nửa + tên) · dòng UTC.
 *   Đừng thêm hoạ tiết vào lá bài: bản có mặt trời, tia nắng, khung khấc góc đã bị bác ("chỉnh quá tay").
 *
 * ★ Bản ghi quy đổi giờ (UTC) xuống cuối, chữ nhỏ, nhưng VẪN luôn hiện và LUÔN là UT (luật ngoại lệ của
 *   công tắc giờ, STATUS §5 #18) — nó là trường `utIso` duy nhất ảnh hưởng kết quả, không được giấu sau một nút.
 *
 * `data-field` mang NHÃN đang hiện (theo ngôn ngữ) — e2e đọc ô bằng nhãn đó.
 */
import { Fragment, type JSX } from 'react';
import type { RaveChart } from '../../calc-core/rave/chart.js';
import { Body, DEFINING_BODIES_STANDARD } from '../../calc-core/ephemeris/bodies.js';
import { gateActivationSources } from '../../calc-core/rave/derive/activation-source.js';
import type { UTResolution } from '../../lib/time/resolveUT.js';
import { useLanguage } from '../../i18n/ui/LanguageProvider.js';
import type { UiKey } from '../../i18n/ui/index.js';
import {
  authorityName, authorityValue, centerShortName, channelShortName, crossDisplayName, crossParts, definitionName,
  definitionValue, profileName, strategyName, typeName, typeParts,
} from '../../i18n/terms.js';
import { useMedia } from './ChartCanvas.js';
import { Icon } from '../ui/Icon.js';
import { CENTER_ORDER, CenterMark, ChannelMark } from '../bodygraph/FactMarks.js';
import { THEMES } from '../bodygraph/theme.js';
import { PlanetGlyph } from '../glyphs/PlanetGlyph.js';
import { PUBLIC_EDITION } from '../../lib/edition.js';
import { CreditInfo } from '../shell/AboutCredits.js';
/* Tên kênh là DỮ KIỆN chuẩn (hd-names), không sau cờ nội dung — Hưng chốt 2026-09-28. */
import { channelName } from '../../i18n/hd-names/index.js';

/**
 * Offset GỌN cho dòng UTC (Hưng 2026-09-25: "+7:00 thành +7"): +7 · +5:30 · −3 ·
 * LMT có giây thì giữ giây (+7:06:30) — số lẻ đó chính là thông tin.
 */
export function shortOffset(minutes: number): string {
  const sign = minutes < 0 ? '−' : '+';
  const total = Math.round(Math.abs(minutes) * 60);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  const p2 = (n: number) => String(n).padStart(2, '0');
  return `${sign}${h}${m || s ? `:${p2(m)}` : ''}${s ? `:${p2(s)}` : ''}`;
}

export function chartRows(chart: RaveChart, lang: 'en' | 'vi', t: ReturnType<typeof useLanguage>['t']): [string, string][] {
  return [
    [t('prop.type'), typeName(chart.type, lang)],
    [t('prop.authority'), authorityName(chart.authority, chart.type, lang, t)],
    [t('prop.profile'), profileName(chart.profile, lang)],
    [t('prop.definition'), definitionName(chart.definition, lang)],
    [t('prop.cross'), chart.cross ? crossDisplayName(chart.cross, lang) : '—'],
  ];
}

export function ChartFacts({ chart, utcDate, resolution, lookup = true, className = '' }: {
  chart: RaveChart; utcDate: Date; resolution: UTResolution;
  /** Thẻ "Tra cứu" dẫn xuống phần tra cứu chi tiết — tắt ở tab không có phần đó (Transit). */
  lookup?: boolean;
  className?: string;
}): JSX.Element {
  const { lang, t } = useLanguage();
  /* Điện thoại: lối xuống Tra cứu là một dòng riêng "Tra cứu chi tiết · N cổng ›"; máy tính là link cuối bảng. */
  const phone = useMedia('(max-width: 639.98px)');
  const channels = [...chart.definedChannels]
    .map(ch => ({ ch, pair: [...ch.gates].sort((a, b) => a - b) }))
    .sort((x, y) => x.pair[0]! - y.pair[0]! || x.pair[1]! - y.pair[1]!);

  /* Xuống phần tra cứu chi tiết và đưa focus theo — người dùng bàn phím không bị bỏ lại trên bảng phải. */
  const openDetails = () => {
    const sec = document.querySelector<HTMLElement>('[data-testid=chart-details]');
    const h = sec?.querySelector<HTMLElement>('h2, h3');
    sec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  };
  const openChannels = () => {
    document.querySelector<HTMLButtonElement>('[data-testid=detail-tab-channels]')?.click();
    openDetails();
  };

  const type = typeParts(chart.type, lang);
  const cross = chart.cross ? crossParts(chart.cross, lang) : null;
  /* Hồ sơ: CHỈ cặp số ("2/4" — tiếng Anh "2 / 4"), bỏ tên hồ sơ (Hưng chốt 2026-10-21, mục B7). */
  const profile = profileName(chart.profile, lang).split(' - ')[0]!;
  const [lineP, lineD] = profile.split('/') as [string, string];
  const design = { color: THEMES.classic.design };
  /** [nhãn, giá trị, tên đầy đủ khi giá trị đã rút gọn] */
  const props: [string, string, string][] = [
    [t('prop.strategy'), strategyName(chart.type, lang), strategyName(chart.type, lang)],
    [t('prop.authority'), authorityValue(chart.authority, chart.type, lang, t), authorityName(chart.authority, chart.type, lang, t)],
    [t('prop.definition'), definitionValue(chart.definition, lang), definitionName(chart.definition, lang)],
  ];
  const sources = gateActivationSources(chart, DEFINING_BODIES_STANDARD);
  const centers = CENTER_ORDER.filter(id => chart.definedCenters.has(id));
  const Corner = ({ i }: { i: 0 | 1 | 2 | 3 }) => (
    <span className={`display absolute grid justify-items-center gap-0.5 text-2xl leading-none tracking-normal tabular-nums ${
      ['left-3 top-3', 'right-3 top-3', 'bottom-3 left-3', 'bottom-3 right-3'][i]!}`} style={i > 1 ? design : undefined}>
      {chart.cross!.gates[i]}
      <PlanetGlyph body={i % 2 ? Body.Earth : Body.Sun} className="text-base" />
    </span>
  );

  return (
    /*
     * ★ `@container`: dáng theo bề ngang CỦA BẢNG, không theo màn. Bảng < 40rem (bảng phải máy tính, điện thoại):
     *   một cột. ≥ 40rem (bảng rơi xuống dưới biểu đồ — tablet và 1024–1399px): lá bài 22rem bên trái, các mục
     *   còn lại xếp cột bên phải.
     */
    <div className={`@container ${className}`} data-testid="chart-summary">
    <div className="grid grid-cols-1 gap-x-8 gap-y-3.5 @min-[40rem]:grid-cols-[22rem_minmax(0,1fr)] @min-[40rem]:grid-rows-[auto_auto_1fr]">
    <section className="type-card min-w-0 @min-[40rem]:row-span-3 @min-[40rem]:self-start" aria-labelledby="facts-h">
      <h2 id="facts-h" className="sr-only">{t('facts.heading')}</h2>
      <div className="type-card-in">
        {chart.cross && (
          /* Bốn góc chỉ để NHÌN — bộ cổng đọc được bằng chữ ở mục Thập tự bên dưới. */
          <div aria-hidden="true"><Corner i={0} /><Corner i={1} /><Corner i={2} /><Corner i={3} /></div>
        )}
        {/* Thứ tự đọc: Type trước, Hồ sơ sau; nhìn thì Hồ sơ đứng trên (`order`). */}
        <div className="order-2 px-0.5">
          {/* `<wbr>`: tên tiếng Anh viết liền ("ManifestingGenerator", chữ của calc-core) gãy được thành hai dòng. */}
          <p className="display mt-2 text-balance text-3xl leading-[1.05] @min-[19rem]:text-[length:var(--text-type)]"
             data-field={t('prop.type')}>
            {type.main.split(/(?<=[a-z])(?=[A-Z])/).map((w, i) => <Fragment key={w}>{i > 0 && <wbr />}{w}</Fragment>)}
          </p>
          {type.sub && <p className="mt-1.5 text-sm" data-testid="type-sub">{type.sub}</p>}
        </div>
        <p className="display order-1 px-14 pt-[1.625rem] text-[length:var(--text-profile)] leading-none">
          <span className="sr-only">{t('prop.profile')}: </span>
          <span data-field={t('prop.profile')}>{lineP}<span className="text-ink-3">/</span><span style={design}>{lineD}</span></span>
        </p>

        <dl className="order-3 mt-4 grid gap-2 px-3.5 pb-4 leading-snug">
          {props.map(([k, v, full]) => (
            <div key={k}>
              <dt className="text-ui text-ink-2">{k}</dt>
              <dd className="text-[length:var(--text-card)] font-medium" data-field={k} title={full === v ? undefined : full}>{v}</dd>
            </div>
          ))}
        </dl>

        {cross && (
          <section className="order-4 grid min-h-20 place-items-center border-t border-ink/30 px-14 py-3" aria-labelledby="cross-h">
            <div>
              <h3 id="cross-h" className="sr-only">{t('prop.cross')}</h3>
              <div data-field={t('prop.cross')}>
                <p className="display text-balance text-xl leading-tight tracking-normal">{cross.name}</p>
                {cross.en && <p className="mt-1 text-balance text-ui leading-snug text-ink-2">{cross.en}</p>}
                <p className="sr-only">{cross.gates}</p>
              </div>
            </div>
          </section>
        )}
      </div>
    </section>

      <section className="min-w-0 pt-1 @min-[40rem]:pt-2" aria-labelledby="centers-h">
        <h3 id="centers-h" className="panel-heading mb-1.5">{t('facts.centers', { n: centers.length })}</h3>
        {centers.length ? (
          <ul className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-[length:var(--text-card)] leading-snug">
            {centers.map(id => (
              <li key={id} className="flex items-center gap-2" data-fact-center={id}><CenterMark id={id} />{centerShortName(id, lang)}</li>
            ))}
          </ul>
        ) : <p className="text-ui text-ink-2">{t('summary.noCenters')}</p>}
      </section>

      <section className="panel min-w-0" aria-labelledby="channels-h">
        <h3 id="channels-h" className="panel-heading mb-1">{t('facts.channelsTitle', { n: channels.length })}</h3>
        {channels.length > 0 && (
          <ul className="text-[length:var(--text-card)] leading-snug">
            {channels.map(({ ch, pair }) => {
              const name = channelName(ch.id, lang);
              const row = (
                <>
                  <span className="w-6 shrink-0 text-right font-semibold tabular-nums">{pair[0]}</span>
                  <ChannelMark left={sources.get(pair[0]!)!} right={sources.get(pair[1]!)!} />
                  <span className="w-6 shrink-0 font-semibold tabular-nums">{pair[1]}</span>
                  <span className="min-w-0 pl-1">{channelShortName(name)}</span>
                </>
              );
              return (
                /* Có Tra cứu (bản đầy đủ) ⇒ dòng BẤM được, dẫn tới tab Kênh của Tra cứu: 44px cảm ứng, 28px chuột. */
                <li key={ch.id} title={name}>
                  {lookup ? (
                    <button type="button" onClick={openChannels} data-testid={`facts-channel-${pair.join('-')}`}
                            aria-label={`${pair.join('–')} · ${name}`}
                            className="flex min-h-11 w-full items-center gap-2 rounded-lg text-left hover:bg-sunken mouse:min-h-7">{row}</button>
                  ) : <span className="flex min-h-7 items-center gap-2">{row}</span>}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="panel min-w-0">
      {lookup && phone && (
        <button type="button" onClick={openDetails} data-testid="open-details"
                className="-mt-3.5 mb-3 flex min-h-13 w-full items-center justify-between border-b border-line-strong text-left text-[length:var(--text-input)] font-semibold">
          {t('facts.lookupGates', { n: chart.definedGates.size })}
          <Icon name="chevronRight" size={18} className="text-ink-3" />
        </button>
      )}

      {/* Dòng cuối: bản ghi quy đổi giờ — luôn UT, xem ghi chú đầu tệp — và lối xuống Tra cứu. */}
      {/* `relative`: hộp ghi công (nút "i") neo vào CẢ dòng này, không vào nút 11px — neo vào nút thì hộp 250px
          tràn ngang màn điện thoại và bị bảng phải cắt. */}
      <div className="relative text-ui leading-snug text-ink-2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          {/* Hưng 2026-09-25: bỏ "offset"/"nguồn iana", ngày–giờ cách bằng khoảng trắng, offset ghi "UTC +7".
              2026-09-29: bỏ luôn chữ "UTC" ở ĐẦU dòng — "UTC +7" ở cuối đã nói rõ đây là giờ UTC. */}
          <div className="flex items-center gap-3 tabular-nums">
            <span><span data-testid="ut-value">{utcDate.toISOString().slice(0, 16).replace('T', ' ')}</span>
            {' · '}<span data-testid="ut-offset">{t('summary.ut')} {shortOffset(resolution.offsetMinutes)}</span></span>
            {PUBLIC_EDITION && <CreditInfo />}
          </div>
          {lookup && !phone && (
            <button type="button" onClick={openDetails} data-testid="open-details" className="link-action text-sm"
                    title={t('facts.lookupCount', { g: chart.definedGates.size, c: chart.definedChannels.length })}>
              {t('facts.lookupLink')} <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
        {resolution.confidence === 'low' && (
          <p className="mt-1.5">
            <span className="tag" data-testid="low-confidence">
              {t('summary.lowConfidence')}
            </span>
          </p>
        )}
        {/* Ghi chú đến từ `lib/time` dưới dạng MÃ + tham số; câu chữ dựng ở đây. */}
        {resolution.notes.map(n => (
          <p key={n.code} className="mt-1.5 text-ink-2" data-note={n.code}>
            {t(`note.${n.code}` as UiKey, n.vars)}
          </p>
        ))}
      </div>
      </div>
    </div>
    </div>
  );
}
