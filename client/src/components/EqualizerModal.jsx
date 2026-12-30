import React, { useRef, useState, useEffect } from 'react';
import { X, Sliders, RotateCcw, Check, Info } from 'lucide-react';

export const EQ_PRESETS = {
  Original: [0, 0, 0, 0, 0],
  'Bass Boost': [7, 4, 0, -1, -2],
  'Vocal Clarity': [-3, -2, 4, 6, 3],
  'Electronic': [6, 3, -3, 4, 5],
  Rock: [4, 2, -1, 5, 3],
  Acoustic: [1, 2, 2, 4, 4],
  Pop: [3, 1, 3, 2, 2],
  'Classical': [1, 2, 0, 2, 5],
  Jazz: [3, 2, 1, 1, 2],
  'Hip-Hop': [7, 4, -2, 2, 3],
  'Late Night': [2, 1, 3, 1, -4],
  'Treble Boost': [-3, -2, 0, 4, 7],
  'Warm': [4, 3, 1, -3, -4],
  'Bass Reducer': [-6, -4, -1, 2, 2],
  'Super Bass': [10, 7, 3, -4, -5]
};

export const FREQ_LABELS = ['60Hz', '250Hz', '1kHz', '4kHz', '12kHz'];

const FREQ_INFO = [
  { freq: '60 Hz', controls: 'Deep bass', hear: 'Subwoofer rumble, kick drums' },
  { freq: '250 Hz', controls: 'Bass / warmth', hear: 'Body, fullness, warmth' },
  { freq: '1 kHz', controls: 'Midrange', hear: 'Main body of voices and instruments' },
  { freq: '4 kHz', controls: 'Presence', hear: 'Vocal clarity, attack, detail' },
  { freq: '12 kHz', controls: 'Treble / brilliance', hear: 'Air, sparkle, cymbal detail' }
];

const TRACK_HEIGHT = 132;
const MID_Y = TRACK_HEIGHT / 2;
const HALF_RANGE = 52; // max travel above/below center for +12dB / -12dB

// Build a smooth Catmull-Rom cubic Bezier SVG path through all band dots
function buildSmoothPath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

export default function EqualizerModal({
  isOpen,
  onClose,
  eqGains = [0, 0, 0, 0, 0],
  onChangeGain,
  currentPreset = 'Original',
  onSelectPreset
}) {
  const trackAreaRef = useRef(null);
  const [boardWidth, setBoardWidth] = useState(460);
  const [showInfo, setShowInfo] = useState(false);
  const [activeBand, setActiveBand] = useState(null);

  const updateGainFromPointer = (idx, clientY, targetEl) => {
    const rect = (trackAreaRef.current || targetEl)?.getBoundingClientRect();
    if (!rect || rect.height === 0) return;
    const relY = clientY - rect.top;
    const clampedY = Math.max(MID_Y - HALF_RANGE, Math.min(MID_Y + HALF_RANGE, relY));
    const rawGain = ((MID_Y - clampedY) / HALF_RANGE) * 12;
    const nextGain = Math.round(Math.max(-12, Math.min(12, rawGain)));
    if (onChangeGain) onChangeGain(idx, nextGain);
  };

  useEffect(() => {
    if (!isOpen) {
      setShowInfo(false);
      return;
    }
    if (showInfo) return;
    const el = trackAreaRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (el.clientWidth > 0) setBoardWidth(el.clientWidth);
    };
    updateWidth();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateWidth) : null;
    if (ro) ro.observe(el);
    window.addEventListener('resize', updateWidth);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, [isOpen, showInfo]);

  if (!isOpen) return null;

  const points = FREQ_LABELS.map((_, idx) => {
    const gain = Math.max(-12, Math.min(12, Number(eqGains[idx]) || 0));
    const x = ((idx + 0.5) / FREQ_LABELS.length) * boardWidth;
    const y = MID_Y - (gain / 12) * HALF_RANGE;
    return { x, y, gain };
  });

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${MID_Y} L ${points[0].x.toFixed(2)} ${MID_Y} Z`
      : '';

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 2500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'fadeIn 0.15s ease-out'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '560px',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          padding: '20px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.18), 0 0 0 1px rgba(0, 0, 0, 0.05)',
          border: '1px solid #f1f5f9',
          animation: 'slideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #e0246a, #cc3344)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 12px rgba(224, 36, 106, 0.25)',
              flexShrink: 0
            }}>
              <Sliders size={20} />
            </div>
            <div>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '800',
                color: '#0f172a',
                margin: 0,
                letterSpacing: '-0.3px'
              }}>
                Audio Studio Equalizer
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0', fontWeight: '500' }}>
                15-Band Precision Frequency Control
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <button
              onClick={() => setShowInfo(!showInfo)}
              title={showInfo ? 'Back to Equalizer' : 'Equalizer Guide'}
              aria-label="Equalizer information"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: showInfo ? '#fdeef1' : '#f8fafc',
                border: showInfo ? '1.5px solid #e0246a' : '1px solid #e2e8f0',
                cursor: 'pointer',
                color: showInfo ? '#e0246a' : '#64748b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s ease'
              }}
            >
              <Info size={16} />
            </button>

            <button
              onClick={onClose}
              title="Close"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                cursor: 'pointer',
                color: '#64748b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f1f5f9';
                e.currentTarget.style.color = '#0f172a';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.color = '#64748b';
              }}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {showInfo ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{
              backgroundColor: '#f8fafc',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              padding: '14px 16px',
              fontSize: '13px',
              color: '#334155',
              lineHeight: 1.5
            }}>
              <p style={{ margin: '0 0 8px 0', fontWeight: '600', color: '#0f172a' }}>
                An equalizer (EQ) controls the loudness of different frequency ranges in audio.
              </p>
              <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <li>
                  <strong style={{ color: '#e0246a' }}>Positive (+dB):</strong> Increases that frequency range.
                </li>
                <li>
                  <strong style={{ color: '#0284c7' }}>Negative (-dB):</strong> Decreases that frequency range.
                </li>
                <li>
                  <strong style={{ color: '#475569' }}>0 dB:</strong> Leaves the original audio unchanged.
                </li>
              </ul>
            </div>

            <div style={{
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              overflow: 'hidden'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', textAlign: 'left' }}>
                    <th style={{ padding: '9px 10px', fontWeight: '800', color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Frequency</th>
                    <th style={{ padding: '9px 10px', fontWeight: '800', color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Controls</th>
                    <th style={{ padding: '9px 10px', fontWeight: '800', color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>What you hear</th>
                  </tr>
                </thead>
                <tbody>
                  {FREQ_INFO.map((row, idx) => (
                    <tr
                      key={row.freq}
                      style={{
                        borderBottom: idx < FREQ_INFO.length - 1 ? '1px solid #f1f5f9' : 'none',
                        backgroundColor: '#ffffff'
                      }}
                    >
                      <td style={{ padding: '9px 10px', fontWeight: '700', color: '#e0246a', whiteSpace: 'nowrap' }}>{row.freq}</td>
                      <td style={{ padding: '9px 10px', fontWeight: '600', color: '#0f172a' }}>{row.controls}</td>
                      <td style={{ padding: '9px 10px', color: '#475569', lineHeight: 1.35 }}>{row.hear}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowInfo(false)}
                className="btn-red-action"
                style={{
                  padding: '8px 20px',
                  borderRadius: '9999px',
                  fontSize: '13px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                Back to Equalizer
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Preset Selection Buttons */}
            <div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                marginBottom: '10px',
                minWidth: 0
              }}>
                <span style={{
                  fontSize: '11px',
                  color: '#94a3b8',
                  fontWeight: '800',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  minWidth: 0
                }}>
                  Sound Profiles &amp; Presets
                </span>
                {currentPreset && (
                  <span style={{
                    fontSize: '11.5px',
                    fontWeight: '700',
                    color: '#e0246a',
                    backgroundColor: '#fdeef1',
                    padding: '3px 10px',
                    borderRadius: '9999px',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}>
                    Active: {currentPreset}
                  </span>
                )}
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                gap: '5px',
                width: '100%',
                padding: '5px',
                borderRadius: '14px',
                backgroundColor: '#f1f5f9',
                border: '1px solid rgba(15, 23, 42, 0.04)'
              }}>
                {Object.keys(EQ_PRESETS).map(name => {
                  const active = currentPreset === name;
                  return (
                    <button
                      key={name}
                      onClick={() => onSelectPreset(name)}
                      title={name}
                      style={{
                        width: '100%',
                        height: '40px',
                        padding: '3px 2px',
                        borderRadius: '10px',
                        border: active
                          ? '1px solid rgba(255, 255, 255, 0.28)'
                          : '1px solid rgba(15, 23, 42, 0.05)',
                        fontSize: 'clamp(9.2px, 2.45vw, 11px)',
                        fontWeight: active ? '700' : '600',
                        lineHeight: 1.15,
                        letterSpacing: '-0.02em',
                        cursor: 'pointer',
                        background: active
                          ? 'linear-gradient(135deg, #fb7185 0%, #f43f5e 45%, #db2777 100%)'
                          : '#ffffff',
                        color: active ? '#ffffff' : '#334155',
                        boxShadow: active
                          ? '0 6px 14px -3px rgba(244, 63, 94, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.35)'
                          : '0 1px 3px rgba(15, 23, 42, 0.05)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        whiteSpace: 'normal',
                        wordBreak: 'normal',
                        overflowWrap: 'normal',
                        hyphens: 'none',
                        overflow: 'hidden',
                        transform: active ? 'translateY(-1px)' : 'none',
                        transition: 'all 0.18s cubic-bezier(0.22, 1, 0.36, 1)'
                      }}
                      onMouseEnter={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = '#fff1f2';
                          e.currentTarget.style.color = '#e11d48';
                          e.currentTarget.style.borderColor = 'rgba(244, 63, 94, 0.22)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                          e.currentTarget.style.boxShadow = '0 4px 10px -2px rgba(244, 63, 94, 0.18)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = '#ffffff';
                          e.currentTarget.style.color = '#334155';
                          e.currentTarget.style.borderColor = 'rgba(15, 23, 42, 0.05)';
                          e.currentTarget.style.transform = 'none';
                          e.currentTarget.style.boxShadow = '0 1px 3px rgba(15, 23, 42, 0.05)';
                        }
                      }}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5-Band Smooth Curve Slider Board */}
            <div style={{
              backgroundColor: '#f8fafc',
              borderRadius: '20px',
              border: '1.5px solid #e2e8f0',
              padding: '18px 12px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '12px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Top dB Badges Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', alignItems: 'center' }}>
                {FREQ_LABELS.map((label, idx) => {
                  const gain = eqGains[idx] || 0;
                  const isBoost = gain > 0;
                  const isCut = gain < 0;
                  return (
                    <div key={`badge-${label}`} style={{ display: 'flex', justifyContent: 'center' }}>
                      <span style={{
                        fontSize: '11px',
                        color: isBoost ? '#e0246a' : isCut ? '#0284c7' : '#64748b',
                        fontWeight: '800',
                        fontVariantNumeric: 'tabular-nums',
                        backgroundColor: isBoost ? '#fdeef1' : isCut ? '#e0f2fe' : '#ffffff',
                        border: isBoost ? '1px solid #fecdd3' : isCut ? '1px solid #bae6fd' : '1px solid #e2e8f0',
                        padding: '2px 7px',
                        borderRadius: '6px',
                        minWidth: '36px',
                        textAlign: 'center'
                      }}>
                        {gain > 0 ? `+${gain}` : gain}dB
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Track Area with Smooth Colored SVG Curve */}
              <div
                ref={trackAreaRef}
                style={{
                  position: 'relative',
                  width: '100%',
                  height: `${TRACK_HEIGHT}px`,
                  userSelect: 'none'
                }}
              >
                {/* SVG Curve, Shaded Gradient Areas, Center Line & Vertical Rails */}
                <svg
                  width="100%"
                  height={TRACK_HEIGHT}
                  viewBox={`0 0 ${boardWidth} ${TRACK_HEIGHT}`}
                  preserveAspectRatio="none"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    overflow: 'visible',
                    pointerEvents: 'none'
                  }}
                >
                  <defs>
                    {/* Pink boost gradient (above 0dB) */}
                    <linearGradient id="eqPinkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fb7185" stopOpacity="0.65" />
                      <stop offset="100%" stopColor="#fda4af" stopOpacity="0.08" />
                    </linearGradient>

                    {/* Blue cut gradient (below 0dB) */}
                    <linearGradient id="eqBlueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.58" />
                    </linearGradient>

                    {/* Clip above 0dB center line */}
                    <clipPath id="eqClipAbove">
                      <rect x="0" y="0" width={boardWidth} height={MID_Y} />
                    </clipPath>

                    {/* Clip below 0dB center line */}
                    <clipPath id="eqClipBelow">
                      <rect x="0" y={MID_Y} width={boardWidth} height={TRACK_HEIGHT - MID_Y} />
                    </clipPath>
                  </defs>

                  {/* Vertical Band Rails */}
                  {points.map((pt, i) => (
                    <line
                      key={`rail-${i}`}
                      x1={pt.x}
                      y1={6}
                      x2={pt.x}
                      y2={TRACK_HEIGHT - 6}
                      stroke="#e2e8f0"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  ))}

                  {/* Horizontal 0dB Baseline */}
                  <line
                    x1="0"
                    y1={MID_Y}
                    x2={boardWidth}
                    y2={MID_Y}
                    stroke="#cbd5e1"
                    strokeWidth="1.2"
                  />

                  {/* Pink Boost Fill & Stroke (above 0dB) */}
                  {areaPath && (
                    <g clipPath="url(#eqClipAbove)">
                      <path d={areaPath} fill="url(#eqPinkGrad)" />
                      <path
                        d={linePath}
                        fill="none"
                        stroke="#f43f5e"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}

                  {/* Blue Cut Fill & Stroke (below 0dB) */}
                  {areaPath && (
                    <g clipPath="url(#eqClipBelow)">
                      <path d={areaPath} fill="url(#eqBlueGrad)" />
                      <path
                        d={linePath}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}
                </svg>

                {/* Visible Red Dots with White Ring (exact curve nodes) */}
                {points.map((pt, idx) => (
                  <div
                    key={`dot-${idx}`}
                    style={{
                      position: 'absolute',
                      left: `${((idx + 0.5) / FREQ_LABELS.length) * 100}%`,
                      top: `${pt.y}px`,
                      transform: activeBand === idx ? 'translate(-50%, -50%) scale(1.22)' : 'translate(-50%, -50%)',
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: '#e11d48',
                      border: '2.5px solid #ffffff',
                      boxShadow: activeBand === idx
                        ? '0 0 0 5px rgba(225, 29, 72, 0.16), 0 2px 8px rgba(15, 23, 42, 0.24)'
                        : '0 2px 6px rgba(15, 23, 42, 0.22)',
                      transition: activeBand === idx ? 'none' : 'transform 0.12s ease, box-shadow 0.12s ease',
                      pointerEvents: 'none',
                      zIndex: 3
                    }}
                  />
                ))}

                {/* Direct Pointer-Capture Vertical Drag Columns (zero overlap on mobile & desktop) */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  zIndex: 4,
                  touchAction: 'none'
                }}>
                  {FREQ_LABELS.map((label, idx) => {
                    const gain = eqGains[idx] || 0;
                    return (
                      <div
                        key={`input-${label}`}
                        role="slider"
                        tabIndex={0}
                        aria-label={`${label} frequency gain`}
                        aria-valuemin={-12}
                        aria-valuemax={12}
                        aria-valuenow={gain}
                        onPointerDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setActiveBand(idx);
                          try {
                            e.currentTarget.setPointerCapture(e.pointerId);
                          } catch (_) { }
                          updateGainFromPointer(idx, e.clientY, e.currentTarget);
                        }}
                        onPointerMove={(e) => {
                          if (activeBand !== idx) return;
                          e.preventDefault();
                          updateGainFromPointer(idx, e.clientY, e.currentTarget);
                        }}
                        onPointerUp={(e) => {
                          if (activeBand === idx) setActiveBand(null);
                          try {
                            e.currentTarget.releasePointerCapture(e.pointerId);
                          } catch (_) { }
                        }}
                        onPointerCancel={() => setActiveBand(null)}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
                            e.preventDefault();
                            onChangeGain?.(idx, Math.min(12, gain + 1));
                          } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
                            e.preventDefault();
                            onChangeGain?.(idx, Math.max(-12, gain - 1));
                          }
                        }}
                        style={{
                          height: '100%',
                          width: '100%',
                          cursor: 'ns-resize',
                          touchAction: 'none',
                          outline: 'none'
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Bottom Frequency Labels Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', alignItems: 'center' }}>
                {FREQ_LABELS.map(label => (
                  <span
                    key={`label-${label}`}
                    style={{
                      textAlign: 'center',
                      fontSize: '12px',
                      color: '#0f172a',
                      fontWeight: '700',
                      letterSpacing: '0.02em'
                    }}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '6px',
              borderTop: '1px solid rgba(0, 0, 0, 0.05)'
            }}>
              <button
                onClick={() => onSelectPreset('Original')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  borderRadius: '9999px',
                  border: '1.5px solid #fecdd3',
                  backgroundColor: '#fff1f2',
                  color: '#e11d48',
                  cursor: 'pointer',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#ffe4e6'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fff1f2'}
              >
                <RotateCcw size={13} /> Reset to Original
              </button>

              <button
                onClick={onClose}
                className="btn-red-action"
                style={{
                  padding: '8px 22px',
                  borderRadius: '9999px',
                  fontSize: '13px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Check size={14} /> Done
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
