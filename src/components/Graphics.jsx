const icons = {
  pause: 'M6 4h3v16H6zM15 4h3v16h-3z',
  play: 'M6 3l14 9-14 9z',
  arrow: 'M3 12h18m-8-8 8 8-8 8',
  replay: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  share: 'M12 15V2m-5 5 5-5 5 5M4 11v9q0 1 1 1h14q1 0 1-1v-9',
  close: 'M5 5l14 14M19 5 5 19',
  link: 'M9 15l6-6m-5-3 2-2a5.66 5.66 0 0 1 8 8l-3 3m-3 3-2 2a5.66 5.66 0 0 1-8-8l3-3',
  download: 'M12 2v13m-5-5 5 5 5-5M4 17v4h16v-4',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 9q2 3 0 6M19 5q6 7 0 14',
  muted: 'M2 9h4l5-5v16l-5-5H2zM16 9l6 6m0-6-6 6',
  archive: 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  edit: 'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  external: 'M5 19 19 5M7 5h12v12',
}

export function Icon({ name }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  )
}

export function Year({ year }) {
  return (
    <span className="year">
      <svg viewBox="0 0 200 156" aria-hidden="true">
        <defs>
          <path id="burst" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round"
          d="M100 3 114 23 140 7 144 31 175 24 168 48 195 52 178 70 198 85 171 94 185 116 156 114 158 139 131 129 121 152 101 134 82 153 72 130 44 141 46 115 16 117 29 95 2 85 22 70 5 52 32 48 25 24 55 31 60 7 84 23Z" />
        </defs>
        <use href="#burst" fill="currentColor" x="3" y="4" />
        <use href="#burst" fill="var(--pink)" />
      </svg>
      <span>{year}</span>
    </span>
  )
}

function Spark({ className }) {
  return (
    <svg className={className} viewBox="0 0 50 60" fill="currentColor">
      <path d="M25 0C28 22 30 25 50 30C30 34 28 39 25 60C21 39 19 34 0 30C19 25 21 22 25 0Z" />
    </svg>
  )
}

export function Illustration({ art }) {
  return (
    <div className="art" aria-hidden="true">
      <img src={`/art/${art}.webp`} alt="" draggable="false" />
      <Spark className="spark large" />
      <Spark className="spark small" />
      <Spark className="spark last" />
    </div>
  )
}
