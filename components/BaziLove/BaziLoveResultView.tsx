'use client';

import type {
  BaziCompatibilityResult,
  BaziLoveLocale,
  BaziLovePersonInput,
  CompatibilityLayerId,
  CompatibilityNote
} from '@/lib/bazi-love/types';
import {
  GAN_NAMES,
  PILLAR_NAMES,
  WUXING_NAMES,
  ZHI_NAMES
} from '@/lib/bazi-love/engine';
import styles from './BaziLove.module.css';

interface BaziLoveResultViewProps {
  compatibility: BaziCompatibilityResult;
  people: [BaziLovePersonInput, BaziLovePersonInput];
  locale: BaziLoveLocale;
}

// Presentational scale only: clamps the engine's 4 layer scores into a
// consistent 0..1 range so the harmony diamond stays legible regardless of
// how extreme a given pair's chart is. Never fed back into the engine.
const DIAMOND_MIN_SCORE = -15;
const DIAMOND_MAX_SCORE = 15;
const DIAMOND_CENTER = 110;
const DIAMOND_MIN_RADIUS = 8;
const DIAMOND_MAX_RADIUS = 72;

function diamondRadius(score: number): number {
  const t = Math.min(1, Math.max(0, (score - DIAMOND_MIN_SCORE) / (DIAMOND_MAX_SCORE - DIAMOND_MIN_SCORE)));
  return DIAMOND_MIN_RADIUS + t * DIAMOND_MAX_RADIUS;
}

const DIAMOND_AXIS_ORDER: CompatibilityLayerId[] = ['elements', 'interactions', 'roles', 'cycles'];

export function BaziLoveResultView({
  compatibility,
  people,
  locale
}: BaziLoveResultViewProps) {
  const isVi = locale === 'vi';
  const chartA = compatibility.charts[0];
  const chartB = compatibility.charts[1];

  const layerById = Object.fromEntries(compatibility.layers.map((layer) => [layer.id, layer]));
  const [topAxis, rightAxis, bottomAxis, leftAxis] = DIAMOND_AXIS_ORDER.map(
    (id) => diamondRadius(layerById[id]?.score ?? 0)
  );
  const diamondPoints = [
    `${DIAMOND_CENTER},${DIAMOND_CENTER - topAxis}`,
    `${DIAMOND_CENTER + rightAxis},${DIAMOND_CENTER}`,
    `${DIAMOND_CENTER},${DIAMOND_CENTER + bottomAxis}`,
    `${DIAMOND_CENTER - leftAxis},${DIAMOND_CENTER}`
  ].join(' ');

  const supportiveCount = compatibility.layers.filter((l) => l.score > 0).length;
  const challengingCount = compatibility.layers.filter((l) => l.score < 0).length;
  const sortedLayers = [...compatibility.layers].sort((a, b) => b.score - a.score);
  const topLayer = sortedLayers[0];
  const bottomLayer = sortedLayers[sortedLayers.length - 1];
  const formatScore = (n: number) => `${n > 0 ? '+' : ''}${n}`;

  const getNoteText = (note: CompatibilityNote) => {
    const text = isVi ? note.text.vi : note.text.en;
    if (note.occurrenceRate === undefined || note.occurrenceRate >= 0.999) return text;
    const rate = Math.round(note.occurrenceRate * 100);
    return isVi
      ? `${text} — phụ thuộc giờ sinh (${rate}% kịch bản)`
      : `${text} — birth-hour dependent (${rate}% of scenarios)`;
  };

  const getPillarReading = (gan?: string, zhi?: string) => {
    if (!gan || !zhi) return isVi ? 'Chưa rõ' : 'Unknown';
    const gName = isVi ? (GAN_NAMES[gan]?.vi || gan) : (GAN_NAMES[gan]?.en || gan);
    const zName = isVi ? (ZHI_NAMES[zhi]?.vi || zhi) : (ZHI_NAMES[zhi]?.en || zhi);
    return `${gName} ${zName}`;
  };

  return (
    <div className={styles.resultRoot}>
      {/* Overview: harmony diamond built from the 4 real layer scores */}
      <div className={styles.overviewPanel}>
        <div className={styles.diamondCol}>
          <div className={styles.diamondWrap}>
            <svg viewBox="0 0 220 220" width="180" height="180" aria-hidden="true">
              <polygon className={styles.diamondGrid} points="110,30 190,110 110,190 30,110" />
              <polygon className={styles.diamondGrid} points="110,50 170,110 110,170 50,110" />
              <polygon className={styles.diamondGrid} points="110,70 150,110 110,150 70,110" />
              <line className={styles.diamondAxis} x1="110" y1="110" x2="110" y2="30" />
              <line className={styles.diamondAxis} x1="110" y1="110" x2="190" y2="110" />
              <line className={styles.diamondAxis} x1="110" y1="110" x2="110" y2="190" />
              <line className={styles.diamondAxis} x1="110" y1="110" x2="30" y2="110" />
              <polygon className={styles.diamondShape} points={diamondPoints} />
              {diamondPoints.split(' ').map((point, idx) => {
                const [cx, cy] = point.split(',');
                return <circle key={idx} className={styles.diamondDot} cx={cx} cy={cy} r="4" />;
              })}
            </svg>
          </div>
          <ul className={styles.diamondLegend}>
            {DIAMOND_AXIS_ORDER.map((id) => {
              const layer = layerById[id];
              if (!layer) return null;
              return (
                <li key={id} className={styles.diamondLegendItem}>
                  <span className={styles.diamondLegendLabel}>{isVi ? layer.label.vi : layer.label.en}</span>
                  <strong>{formatScore(layer.score)}</strong>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <div className={styles.verdictKicker}>
            {isVi ? 'Tổng quan 4 lớp phân tích' : 'Overview of the 4 analysis layers'}
          </div>
          {topLayer && bottomLayer && (
            <p className={styles.verdictText}>
              {isVi
                ? `${topLayer.label.vi} đang là điểm tựa mạnh nhất (${formatScore(topLayer.score)}), trong khi ${bottomLayer.label.vi} là nơi hai người cần thấu cảm nhiều hơn (${formatScore(bottomLayer.score)}).`
                : `${topLayer.label.en} is your strongest pillar (${formatScore(topLayer.score)}), while ${bottomLayer.label.en} is where the two of you may need more patience (${formatScore(bottomLayer.score)}).`}
            </p>
          )}
          <div className={styles.verdictScale}>
            {supportiveCount > 0 && (
              <span className={`${styles.verdictChip} ${styles.verdictChipPositive}`}>
                {isVi ? `${supportiveCount}/4 lớp thiên về hỗ trợ` : `${supportiveCount}/4 layers lean supportive`}
              </span>
            )}
            {challengingCount > 0 && (
              <span className={`${styles.verdictChip} ${styles.verdictChipCaution}`}>
                {isVi ? `${challengingCount}/4 lớp cần dung hòa` : `${challengingCount}/4 layers need patience`}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Four Pillars of Both People */}
      <div className={styles.sectionHead}>
        <span className={styles.sectionIndex}>01</span>
        <h3 className={styles.sectionTitle}>{isVi ? 'Tứ Trụ của hai người' : 'Both Four Pillars'}</h3>
      </div>
      <div className={styles.chartsSummary}>
        {/* Person A Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div className={styles.chartName}>
              <span>{people[0].name}</span>
              <span className={styles.chartRoleBadge}>
                {isVi ? 'Người A' : 'Person A'}
              </span>
            </div>
            <div className={styles.chartYinYangSeal} aria-hidden="true">☯</div>
          </div>

          <div className={styles.pillarsRow}>
            {chartA.pillars.map((pillar, idx) => (
              <div key={idx} className={`${styles.pillarCell}${idx === 2 ? ` ${styles.pillarCellDay}` : ''}`}>
                <div className={styles.pillarLabel}>
                  {isVi ? PILLAR_NAMES[idx].vi : PILLAR_NAMES[idx].en}
                </div>
                <div className={styles.pillarChars}>
                  {pillar ? `${pillar.gan}${pillar.zhi}` : (isVi ? '??' : '??')}
                </div>
                <div className={styles.pillarViReading}>
                  {getPillarReading(pillar?.gan, pillar?.zhi)}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.elementChips}>
            <span className={`${styles.elementChip} ${styles.elementChipGold}`}>
              {isVi ? 'Nhật chủ: ' : 'Day Master: '}
              <strong>
                {chartA.dayMaster} ({isVi ? WUXING_NAMES[chartA.dayMasterElement === 'wood' ? '木' : chartA.dayMasterElement === 'fire' ? '火' : chartA.dayMasterElement === 'earth' ? '土' : chartA.dayMasterElement === 'metal' ? '金' : '水']?.vi : chartA.dayMasterElement})
              </strong>
            </span>
            <span className={styles.elementChip}>
              {isVi ? 'Dụng thần: ' : 'Useful God: '}
              <strong>
                {isVi ? WUXING_NAMES[chartA.usefulElement === 'wood' ? '木' : chartA.usefulElement === 'fire' ? '火' : chartA.usefulElement === 'earth' ? '土' : chartA.usefulElement === 'metal' ? '金' : '水']?.vi : chartA.usefulElement}
              </strong>
            </span>
            <span className={styles.elementChip}>
              {isVi ? 'Kỵ thần: ' : 'Challenging: '}
              <strong>
                {isVi ? WUXING_NAMES[chartA.challengingElement === 'wood' ? '木' : chartA.challengingElement === 'fire' ? '火' : chartA.challengingElement === 'earth' ? '土' : chartA.challengingElement === 'metal' ? '金' : '水']?.vi : chartA.challengingElement}
              </strong>
            </span>
          </div>
        </div>

        {/* Person B Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div className={styles.chartName}>
              <span>{people[1].name}</span>
              <span className={styles.chartRoleBadge}>
                {isVi ? 'Người B' : 'Person B'}
              </span>
            </div>
            <div className={styles.chartYinYangSeal} aria-hidden="true">☯</div>
          </div>

          <div className={styles.pillarsRow}>
            {chartB.pillars.map((pillar, idx) => (
              <div key={idx} className={`${styles.pillarCell}${idx === 2 ? ` ${styles.pillarCellDay}` : ''}`}>
                <div className={styles.pillarLabel}>
                  {isVi ? PILLAR_NAMES[idx].vi : PILLAR_NAMES[idx].en}
                </div>
                <div className={styles.pillarChars}>
                  {pillar ? `${pillar.gan}${pillar.zhi}` : (isVi ? '??' : '??')}
                </div>
                <div className={styles.pillarViReading}>
                  {getPillarReading(pillar?.gan, pillar?.zhi)}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.elementChips}>
            <span className={`${styles.elementChip} ${styles.elementChipGold}`}>
              {isVi ? 'Nhật chủ: ' : 'Day Master: '}
              <strong>
                {chartB.dayMaster} ({isVi ? WUXING_NAMES[chartB.dayMasterElement === 'wood' ? '木' : chartB.dayMasterElement === 'fire' ? '火' : chartB.dayMasterElement === 'earth' ? '土' : chartB.dayMasterElement === 'metal' ? '金' : '水']?.vi : chartB.dayMasterElement})
              </strong>
            </span>
            <span className={styles.elementChip}>
              {isVi ? 'Dụng thần: ' : 'Useful God: '}
              <strong>
                {isVi ? WUXING_NAMES[chartB.usefulElement === 'wood' ? '木' : chartB.usefulElement === 'fire' ? '火' : chartB.usefulElement === 'earth' ? '土' : chartB.usefulElement === 'metal' ? '金' : '水']?.vi : chartB.usefulElement}
              </strong>
            </span>
            <span className={styles.elementChip}>
              {isVi ? 'Kỵ thần: ' : 'Challenging: '}
              <strong>
                {isVi ? WUXING_NAMES[chartB.challengingElement === 'wood' ? '木' : chartB.challengingElement === 'fire' ? '火' : chartB.challengingElement === 'earth' ? '土' : chartB.challengingElement === 'metal' ? '金' : '水']?.vi : chartB.challengingElement}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Assumptions Notice if unknown hours */}
      {compatibility.assumptions.length > 0 && (
        <div className={styles.disclaimerBox}>
          {compatibility.assumptions.map((item, index) => (
            <p key={index}>✦ {isVi ? item.vi : item.en}</p>
          ))}
        </div>
      )}

      {/* 4 Aspect Cards (2x2 Grid) */}
      <div className={styles.sectionHead}>
        <span className={styles.sectionIndex}>02</span>
        <h3 className={styles.sectionTitle}>{isVi ? '4 lớp phân tích chi tiết' : '4 Detailed Analysis Layers'}</h3>
      </div>
      <div className={styles.aspectsGrid}>
        {compatibility.layers.map((layer) => {
          const isPos = layer.score > 0;
          const isNeg = layer.score < 0;
          const scoreClass = isPos
            ? styles.aspectScorePositive
            : isNeg
            ? styles.aspectScoreNegative
            : styles.aspectScoreNeutral;

          const scoreText = layer.uncertain
            ? `[${layer.minScore > 0 ? '+' : ''}${layer.minScore} ~ ${layer.maxScore > 0 ? '+' : ''}${layer.maxScore}]`
            : `${layer.score > 0 ? '+' : ''}${layer.score}`;

          return (
            <div key={layer.id} className={styles.aspectCard}>
              <div className={styles.aspectHeader}>
                <span className={styles.aspectTitle}>{isVi ? layer.label.vi : layer.label.en}</span>
                <span className={`${styles.aspectScore} ${scoreClass}`}>{scoreText}</span>
              </div>
              <ul className={styles.aspectNotes}>
                {layer.notes.slice(0, 4).map((note, noteIdx) => {
                  const badgeClass =
                    note.kind === 'positive'
                      ? styles.notePlus
                      : note.kind === 'negative'
                      ? styles.noteMinus
                      : styles.noteDot;
                  const sign = note.kind === 'positive' ? '+' : note.kind === 'negative' ? '−' : '·';
                  return (
                    <li key={noteIdx} className={styles.aspectNoteItem}>
                      <span className={`${styles.noteBadge} ${badgeClass}`}>{sign}</span>
                      <span>{getNoteText(note)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Strengths & Frictions Highlights */}
      <div className={styles.sectionHead}>
        <span className={styles.sectionIndex}>03</span>
        <h3 className={styles.sectionTitle}>{isVi ? 'Điểm tựa & vùng cần thấu cảm' : 'Strengths & Growth Areas'}</h3>
      </div>
      <div className={styles.highlightsGrid}>
        <div className={`${styles.highlightCard} ${styles.highlightCardPositive}`}>
          <div className={`${styles.highlightTitle} ${styles.highlightTitlePositive}`}>
            <span>✦</span>
            <span>{isVi ? 'Điểm Hỗ Trợ & Nâng Đỡ Nổi Bật' : 'Key Supportive Connections'}</span>
          </div>
          <ul className={styles.highlightList}>
            {compatibility.strengths.slice(0, 5).map((s, idx) => (
              <li key={idx}>
                <span className={styles.markPositive}>✓</span>
                <span>{getNoteText(s)}</span>
              </li>
            ))}
            {compatibility.strengths.length === 0 && (
              <li>
                <span className={styles.markNeutral}>·</span>
                <span>{isVi ? 'Không có điểm nâng đỡ cực đoan, năng lượng tương đối trung hòa.' : 'Neutral supportive baseline.'}</span>
              </li>
            )}
          </ul>
        </div>

        <div className={`${styles.highlightCard} ${styles.highlightCardNegative}`}>
          <div className={`${styles.highlightTitle} ${styles.highlightTitleNegative}`}>
            <span>✦</span>
            <span>{isVi ? 'Vùng Dễ Nảy Sinh Ma Sát Cần Thấu Cảm' : 'Growth & Friction Areas'}</span>
          </div>
          <ul className={styles.highlightList}>
            {compatibility.frictions.slice(0, 5).map((f, idx) => (
              <li key={idx}>
                <span className={styles.markCaution}>!</span>
                <span>{getNoteText(f)}</span>
              </li>
            ))}
            {compatibility.frictions.length === 0 && (
              <li>
                <span className={styles.markNeutral}>·</span>
                <span>{isVi ? 'Ít điểm xung khắc gay gắt, nền tảng êm ả.' : 'Minimal direct astrological friction.'}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Philosophy & Disclaimer Box */}
      <div className={styles.disclaimerBox}>
        <p>
          {isVi
            ? '✦ Lưu ý chiêm nghiệm: Bát Tự phản ánh xu hướng năng lượng tự nhiên giữa hai cá nhân, không phải kết luận định mệnh bất biến. Mọi mối quan hệ bền vững đều khởi sinh từ sự lắng nghe, tôn trọng và ý thức cùng vun đắp.'
            : '✦ Contemplative Note: Bazi reflects innate energetic predispositions, not an unchangeable fate. Long-lasting harmony is nurtured through conscious listening, mutual respect, and dedicated emotional presence.'}
        </p>
      </div>
    </div>
  );
}
