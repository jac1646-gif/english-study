import { useEffect, useState } from 'react'
import { getVolume, onVolumeChange, setVolume, speak } from '../lib/speech'

/** 확성기 버튼: 누르면 음소거 켜기/끄기, 마우스를 올리면 오른쪽으로 늘어나며 볼륨 막대가 나온다 */
export function VolumeControl({ collapsed }: { collapsed: boolean }) {
  const [v, setV] = useState(getVolume)
  useEffect(() => onVolumeChange(() => setV(getVolume())), [])
  const silent = v.muted || v.volume === 0
  const pct = Math.round(v.volume * 100)

  return (
    <div className={`vol ${collapsed ? 'with-menu-btn' : ''} ${silent ? 'muted' : ''}`}>
      <button
        className="vol-btn"
        onClick={() => setVolume({ muted: !v.muted })}
        title={v.muted ? '음소거 끄기' : '음소거'}
        aria-label={v.muted ? '음소거 끄기' : '음소거'}
      >
        <svg width="13" height="13" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3 7.5h3l4.5-3.8v12.6L6 12.5H3Z" fill="currentColor" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          {silent ? (
            <path d="m13.5 7.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <>
              <path d="M13.4 7.4a3.6 3.6 0 0 1 0 5.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              {v.volume > 0.5 && (
                <path d="M15.8 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </>
          )}
        </svg>
      </button>
      <div className="vol-panel">
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={v.muted ? 0 : pct}
          aria-label="음성 볼륨"
          style={{ ['--p' as string]: `${v.muted ? 0 : pct}%` }}
          onChange={(e) => setVolume({ volume: Number(e.target.value) / 100, muted: false })}
          onPointerUp={() => speak('Hello!', 1)}
          onKeyUp={() => speak('Hello!', 1)}
        />
        <span className="vol-num">{v.muted ? '끔' : pct}</span>
      </div>
    </div>
  )
}
