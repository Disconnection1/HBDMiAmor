import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const YOUTUBE_API_KEY = 'AIzaSyBgzC_-qujz5IvP8VRe5VXcUfR6jJL8_QE'
const PLAYLIST_STORAGE_KEY = 'hbd_youtube_playlist'
const BACKGROUND_TRACK_ID = 'VLtSCBSaCIQ'

const cardData = [
  { title: 'Tu sonrisa', desc: 'Ilumina mis días y mi mundo.' },
  { title: 'Tu mirada', desc: 'Mi lugar favorito.' },
  { title: 'Tu esencia', desc: 'Única y perfecta.' },
  { title: 'Tu alegría', desc: 'Contagia a todos a tu alrededor.' },
  { title: 'A la verdadera Tú', desc: 'A quien más quiero cuidar.' },
]

const reasons = [
  { icon: '❤', title: 'Tu corazón', text: 'Eres tan buena, linda y comprensiva.' },
  { icon: '⭐', title: 'Tu forma de ser', text: 'Auténtica, única y maravillosa.' },
  { icon: '🎵', title: 'Tu risa', text: 'Ilumina mis días y mi mundo.' },
  { icon: '💬', title: 'Nuestro amor', text: 'Lo más bonito que me ha pasado.' },
  { icon: '∞', title: 'Nuestro futuro', text: 'No puedo esperar a todo lo que viene.' },
  { icon: '👑', title: 'Simplemente tú', text: 'No necesitas nada más para ser perfecta.' },
]

const defaultTracks = [
  { title: 'Feliz me siento letra', artist: 'Gunda Merced', icon: '❤', youtubeId: 'nab2Y7ffd8g' },
  { title: 'Perfume de Gardenias', artist: 'Sonora Santanera', icon: '♪', youtubeId: 'qMbcU5FXpWI' },
  { title: 'Te Regalo', artist: 'Rels B, J Abecia', icon: '❤', youtubeId: 'YNqug5jirKc' },
  { title: 'My One And Only Love', artist: 'Mon Laferte ft. Natália Lafourcade', icon: '♪', youtubeId: 'lcoqOPaBe9M' },
  { title: 'Can I Call You Rose', artist: 'Thee Sacred Souls', icon: '❤', youtubeId: 'r8iGlQfzMSY' },
]

const isPlaylistValid = (tracks) => {
  if (!Array.isArray(tracks) || tracks.length !== defaultTracks.length) return false
  return tracks.every((track, index) => {
    return (
      track &&
      typeof track.youtubeId === 'string' &&
      track.youtubeId.trim() === defaultTracks[index].youtubeId
    )
  })
}

const normalizePlaylistTracks = (tracks) => {
  if (!Array.isArray(tracks) || tracks.length === 0) return defaultTracks

  return tracks.map((track, index) => {
    const fallback = defaultTracks[index] || {}

    return {
      title: typeof track?.title === 'string' && track.title.trim() ? track.title : fallback.title || `Canción ${index + 1}`,
      artist: typeof track?.artist === 'string' && track.artist.trim() ? track.artist : fallback.artist || '',
      icon: typeof track?.icon === 'string' && track.icon.trim() ? track.icon : fallback.icon || '♪',
      youtubeId: typeof track?.youtubeId === 'string' && track.youtubeId.trim() ? track.youtubeId : fallback.youtubeId || '',
    }
  })
}

const defaultPlaylistDescription = 'Cada canción me recuerda a ti.'

const folderImages = {
  hero: '/fotos/hero.jpg',
  'card-0': '/fotos/card-0.jpg',
  'card-1': '/fotos/tu-mirada.jpeg',
  'card-2': '/fotos/card-2.jpg',
  'card-3': '/fotos/card-3.jpg',
  'card-4': '/fotos/card-4.jpg',
  surprise: '/fotos/surprise.jpg',
}

const folderVideos = {
  hero: '/fotos/hero.mp4',
  surprise: '/fotos/surprise.mp4',
}

// Load playlist from localStorage
const loadPlaylistFromStorage = () => {
  try {
    const stored = localStorage.getItem(PLAYLIST_STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (isPlaylistValid(parsed)) {
        return normalizePlaylistTracks(parsed)
      }
      localStorage.removeItem(PLAYLIST_STORAGE_KEY)
    }
  } catch (e) {
    console.error('Error loading playlist:', e)
  }
  return defaultTracks
}

function App() {
  const [previews, setPreviews] = useState({})
  const [imageErrors, setImageErrors] = useState({})
  const [modalOpen, setModalOpen] = useState(false)
  const [surpriseOpen, setSurpriseOpen] = useState(false)
  const [surpriseStage, setSurpriseStage] = useState('intro')
  const [surpriseHtmlVisible, setSurpriseHtmlVisible] = useState(false)
  const [surpriseTransitioning, setSurpriseTransitioning] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [playlistName, setPlaylistName] = useState('Canciones que te dedico en tu cumpleaños')
  const [playlistDescription, setPlaylistDescription] = useState(defaultPlaylistDescription)
  const [playlistTracks, setPlaylistTracks] = useState(() => loadPlaylistFromStorage())
  const [activeTrack, setActiveTrack] = useState(0)
  const activeTrackRef = useRef(activeTrack)
  const [bgPlaying, setBgPlaying] = useState(true)
  const [showArrow, setShowArrow] = useState(true)
  const activeArrowTimerRef = useRef(null)
  const backgroundPlayerRef = useRef(null)
  const [playerReady, setPlayerReady] = useState(false)
  const [playerState, setPlayerState] = useState(null)
  const pendingPlayRef = useRef(false)
  const playlistTracksRef = useRef(playlistTracks)
  const [activeDot, setActiveDot] = useState(0)
  const [activeNav, setActiveNav] = useState('inicio')
  const [currentLoopIndex, setCurrentLoopIndex] = useState(0)
  const carouselRef = useRef(null)
  const youtubePlayerRef = useRef(null)
  const surpriseTimerRef = useRef(null)

  const floatingHearts = useMemo(
    () =>
      Array.from({ length: 16 }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        size: 12 + Math.random() * 16,
        duration: 10 + Math.random() * 14,
        delay: Math.random() * 14,
        color: Math.random() > 0.5 ? 'var(--pink-pastel)' : 'var(--wine-glow)',
        symbol: ['♡', '❤'][Math.floor(Math.random() * 2)],
      })),
    [],
  )

  const openSurprise = () => {
    setSurpriseOpen(true)
    setSurpriseTransitioning(true)
    setSurpriseHtmlVisible(false)

    if (surpriseTimerRef.current) {
      window.clearTimeout(surpriseTimerRef.current)
    }

    surpriseTimerRef.current = window.setTimeout(() => {
      window.location.assign('/galaxy_purple%20(4).html')
    }, 1000)
  }

  const closeSurprise = () => {
    setSurpriseOpen(false)
    setSurpriseTransitioning(false)
    setSurpriseHtmlVisible(false)

    if (surpriseTimerRef.current) {
      window.clearTimeout(surpriseTimerRef.current)
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['inicio', 'carta', 'playlist', 'razones']
      let current = 'inicio'

      sections.forEach((id) => {
        const el = document.getElementById(id)
        if (el && window.scrollY + 140 >= el.offsetTop) {
          current = id
        }
      })

      setActiveNav(current)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    activeTrackRef.current = activeTrack
  }, [activeTrack])

  useEffect(() => () => {
    if (surpriseTimerRef.current) {
      window.clearTimeout(surpriseTimerRef.current)
    }
  }, [])

  useEffect(() => {
    playlistTracksRef.current = playlistTracks
  }, [playlistTracks])

  const buildYouTubeEmbedUrl = (youtubeId, autoplay = 0, loop = false, mute = false) => {
    const params = new URLSearchParams({
      autoplay: String(autoplay),
      controls: '0',
      rel: '0',
      modestbranding: '1',
      playsinline: '1',
      loop: loop ? '1' : '0',
    })

    if (mute) {
      params.set('mute', '1')
    }
    if (loop) {
      params.set('playlist', youtubeId)
    }

    return `https://www.youtube-nocookie.com/embed/${youtubeId}?${params.toString()}`
  }

  useEffect(() => {
    if (!youtubePlayerRef.current) {
      return
    }

    const currentTrack = playlistTracks[activeTrack]
    if (!currentTrack?.youtubeId) {
      return
    }

    youtubePlayerRef.current.src = buildYouTubeEmbedUrl(currentTrack.youtubeId, isPlaying ? 1 : 0)
  }, [activeTrack, playlistTracks, isPlaying])

  useEffect(() => {
    if (!backgroundPlayerRef.current) return
    backgroundPlayerRef.current.src = buildYouTubeEmbedUrl(BACKGROUND_TRACK_ID, 1, true, true)
  }, [])

  useEffect(() => {
    const resetArrowTimer = () => {
      setShowArrow(true)
      if (activeArrowTimerRef.current) {
        window.clearTimeout(activeArrowTimerRef.current)
      }
      activeArrowTimerRef.current = window.setTimeout(() => {
        setShowArrow(false)
      }, 2500)
    }

    resetArrowTimer()
    window.addEventListener('mousemove', resetArrowTimer, { passive: true })
    window.addEventListener('keydown', resetArrowTimer, { passive: true })
    window.addEventListener('touchstart', resetArrowTimer, { passive: true })

    return () => {
      window.removeEventListener('mousemove', resetArrowTimer)
      window.removeEventListener('keydown', resetArrowTimer)
      window.removeEventListener('touchstart', resetArrowTimer)
      if (activeArrowTimerRef.current) {
        window.clearTimeout(activeArrowTimerRef.current)
      }
    }
  }, [])

  // Save playlist to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(PLAYLIST_STORAGE_KEY, JSON.stringify(playlistTracks))
    } catch (e) {
      console.error('Error saving playlist:', e)
    }
  }, [playlistTracks])

  useEffect(() => {
    if (!isPlaying) return undefined

    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 225 ? 0 : prev + 1))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [isPlaying])

  useEffect(() => {
    const images = Object.values(previews).filter(Boolean)
    if (images.length <= 1) return undefined

    const timer = window.setInterval(() => {
      setCurrentLoopIndex((prev) => (prev + 1) % images.length)
    }, 3000)

    return () => window.clearInterval(timer)
  }, [previews])

  useEffect(() => {
    if (!surpriseOpen) {
      setSurpriseStage('intro')
      return undefined
    }

    document.body.style.overflow = 'hidden'
    const firstTimer = window.setTimeout(() => setSurpriseStage('text'), 900)
    const secondTimer = window.setTimeout(() => setSurpriseStage('star'), 3200)

    return () => {
      document.body.style.overflow = ''
      window.clearTimeout(firstTimer)
      window.clearTimeout(secondTimer)
    }
  }, [surpriseOpen])

  const handlePhotoUpload = (key, event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const isVideo = file.type.startsWith('video/')

    if (isVideo) {
      setImageErrors((prev) => ({ ...prev, [key]: false }))
      setPreviews((prev) => ({ ...prev, [key]: { src: URL.createObjectURL(file), kind: 'video' } }))
      return
    }

    const reader = new FileReader()
    reader.onload = (loaded) => {
      setImageErrors((prev) => ({ ...prev, [key]: false }))
      setPreviews((prev) => ({ ...prev, [key]: { src: loaded.target?.result, kind: 'image' } }))
    }
    reader.readAsDataURL(file)
  }

  const getMediaDisplay = (key) => {
    const preview = previews[key]
    if (preview && typeof preview === 'object') {
      return preview
    }

    if (preview && typeof preview === 'string') {
      return { src: preview, kind: 'image' }
    }

    if (imageErrors[key]) return null

    const videoSource = folderVideos[key]
    if (videoSource) {
      return { src: videoSource, kind: 'video' }
    }

    const imageSource = folderImages[key]
    if (imageSource) {
      return { src: imageSource, kind: 'image' }
    }

    return null
  }

  const loopMedia = useMemo(() => {
    const sources = Object.entries(previews)
      .filter(([, value]) => Boolean(value))
      .map(([key, value]) => {
        if (typeof value === 'object' && value !== null) {
          return { key, src: value.src, kind: value.kind }
        }

        return { key, src: value, kind: 'image' }
      })

    if (sources.length > 0) return sources

    const fallbackSources = Object.entries(folderImages)
      .filter(([, value]) => Boolean(value))
      .map(([key]) => ({
        key,
        src: folderVideos[key] ?? folderImages[key],
        kind: folderVideos[key] ? 'video' : 'image',
      }))

    return fallbackSources
  }, [previews])

  const activeLoopImage = loopMedia[currentLoopIndex % loopMedia.length] || null

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleCarouselScroll = (direction) => {
    carouselRef.current?.scrollBy({ left: direction * 246 * 2, behavior: 'smooth' })
  }

  const selectTrack = (index, playAfterLoad = false) => {
    setActiveTrack(index)
    setProgress(0)

    const track = playlistTracks[index]
    if (!youtubePlayerRef.current || !track?.youtubeId) {
      return
    }

    const shouldPlay = playAfterLoad || isPlaying
    setIsPlaying(shouldPlay)
    youtubePlayerRef.current.src = buildYouTubeEmbedUrl(track.youtubeId, shouldPlay ? 1 : 0)
  }

  const togglePlay = () => {
    const currentTrack = playlistTracks[activeTrack]
    if (!currentTrack || !currentTrack.youtubeId) {
      alert('Esta canción no tiene ID de YouTube configurado')
      return
    }

    if (!youtubePlayerRef.current) {
      return
    }

    if (isPlaying) {
      youtubePlayerRef.current.src = buildYouTubeEmbedUrl(currentTrack.youtubeId, 0)
      setIsPlaying(false)
      return
    }

    youtubePlayerRef.current.src = buildYouTubeEmbedUrl(currentTrack.youtubeId, 1)
    setIsPlaying(true)
  }

  const playPrevious = () => {
    const prev = (activeTrack - 1 + playlistTracks.length) % playlistTracks.length
    selectTrack(prev, isPlaying)
  }

  const playNext = () => {
    const next = (activeTrack + 1) % playlistTracks.length
    selectTrack(next, isPlaying)
  }

  const replayTrack = () => {
    const currentTrack = playlistTracks[activeTrack]
    if (!currentTrack?.youtubeId || !youtubePlayerRef.current) {
      return
    }

    youtubePlayerRef.current.src = buildYouTubeEmbedUrl(currentTrack.youtubeId, 1)
    setIsPlaying(true)
  }

  const revealSurprise = () => setSurpriseStage('revealed')

  const totalSeconds = 225
  const minutes = Math.floor(progress / 60)
  const seconds = String(progress % 60).padStart(2, '0')
  const progressPercent = (progress / totalSeconds) * 100

  return (
    <div className="app-shell">
      <div id="floatingHearts">
        {floatingHearts.map((heart) => (
          <span
            key={heart.id}
            className="floating-heart"
            style={{
              left: `${heart.left}vw`,
              fontSize: `${heart.size}px`,
              animationDuration: `${heart.duration}s`,
              animationDelay: `${heart.delay}s`,
              color: heart.color,
            }}
          >
            {heart.symbol}
          </span>
        ))}
      </div>
      <iframe
        ref={youtubePlayerRef}
        title="Reproductor de audio oculto"
        src=""
        style={{ position: 'absolute', width: '1px', height: '1px', top: 0, left: 0, opacity: 0, pointerEvents: 'none', border: 'none' }}
        allow="autoplay; encrypted-media"
      />

      <header className="navbar">
        <div className="logo">Para ti ♡</div>
        <nav className="nav-links">
          <a href="#inicio" className={activeNav === 'inicio' ? 'active' : ''} onClick={(event) => { event.preventDefault(); scrollToSection('inicio') }}>
            INICIO
          </a>
          <a href="#carta" className={activeNav === 'carta' ? 'active' : ''} onClick={(event) => { event.preventDefault(); scrollToSection('carta') }}>
            CARTA
          </a>
          <a href="#playlist" className={activeNav === 'playlist' ? 'active' : ''} onClick={(event) => { event.preventDefault(); scrollToSection('playlist') }}>
            PLAYLIST
          </a>
          <a href="#razones" className={activeNav === 'razones' ? 'active' : ''} onClick={(event) => { event.preventDefault(); scrollToSection('razones') }}>
            RAZONES
          </a>
          <a href="#sorpresa" className={activeNav === 'sorpresa' ? 'active' : ''} onClick={(event) => { event.preventDefault(); openSurprise() }}>
            SORPRESA
          </a>
        </nav>
        <button className="btn-nav" type="button" onClick={() => scrollToSection('inicio')}>
          ❤ Para ti
        </button>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-left">
          <p className="eyebrow">Hoy es tu día...</p>
          <h1>
            Feliz <span className="script">Cumpleaños</span>
          </h1>
          <p className="hero-text">
            Gracias por existir, por elegirme cada día y por llenar mi vida de tanta luz.
            <br />
            <br />
            Hoy celebro a la mujer más increíble que conozco: tú.
          </p>
          <p className="highlight">Te amo hoy, mañana y siempre. ♡</p>
          <button className="btn-primary" type="button" onClick={() => scrollToSection('carta')}>
            ❤ Hoy es todo sobre ti
          </button>
        </div>

        <div className="hero-right">
          <div className="polaroid">
            <div className="tape" />
            <label className={`photo-placeholder ${activeLoopImage ? 'has-img' : ''}`}>
              {activeLoopImage ? (
                activeLoopImage.kind === 'video' ? (
                  <video src={activeLoopImage.src} autoPlay muted loop playsInline className="photo-media" />
                ) : (
                  <img src={activeLoopImage.src} alt="Foto favorita" onError={() => setImageErrors((prev) => ({ ...prev, [activeLoopImage.key]: true }))} />
                )
              ) : (
                <div className="placeholder-content">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M4 7h3l1.5-2h7L17 7h3a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1z" />
                    <circle cx="12" cy="13" r="3.5" />
                  </svg>
                  <span>Sube su foto favorita</span>
                </div>
              )}
            </label>
          </div>
          <div className="note">
            Qué suerte la mía
            <br />
            de tener a alguien
            <br />
            tan increíble como tú
            <br />
            en mi vida. ♡
          </div>
          <div className="florals">🌸</div>
        </div>
      </section>

      <section className="increible" id="increible">
        <div className="wrap">
          <div className="section-head">
            <h2>
              <span className="deco">♡</span> Eres increíble <span className="deco">♡</span>
            </h2>
            <p>Algunas de las cosas que hacen de ti, tú.</p>
          </div>

          <div className="carousel-wrap">
            <button className="carousel-btn prev" type="button" onClick={() => handleCarouselScroll(-1)}>
              ←
            </button>
            <div
              className="carousel"
              ref={carouselRef}
              onScroll={(event) => {
                const container = event.currentTarget
                const index = Math.round(container.scrollLeft / (container.scrollWidth / cardData.length))
                setActiveDot(Math.min(cardData.length - 1, Math.max(0, index)))
              }}
            >
              {cardData.map((card, index) => (
                <div className="card" key={card.title}>
                  <div className="badge">{index + 1}</div>
                  <div className={`photo-placeholder ${getMediaDisplay(`card-${index}`) ? 'has-img' : ''}`}>
                    {getMediaDisplay(`card-${index}`) ? (
                      getMediaDisplay(`card-${index}`).kind === 'video' ? (
                        <video src={getMediaDisplay(`card-${index}`).src} autoPlay muted loop playsInline className="photo-media" />
                      ) : (
                        <img src={getMediaDisplay(`card-${index}`).src} alt={card.title} onError={() => setImageErrors((prev) => ({ ...prev, [`card-${index}`]: true }))} />
                      )
                    ) : (
                      <div className="placeholder-content">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M4 7h3l1.5-2h7L17 7h3a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1z" />
                          <circle cx="12" cy="13" r="3.5" />
                        </svg>
                        <span>Sin imagen</span>
                      </div>
                    )}
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </div>
              ))}
            </div>
            <button className="carousel-btn next" type="button" onClick={() => handleCarouselScroll(1)}>
              →
            </button>
          </div>

          <div className="dots">
            {cardData.map((card, index) => (
              <span key={card.title} className={`dot ${index === activeDot ? 'active' : ''}`} />
            ))}
          </div>
        </div>
      </section>

      <section className="playlist-section" id="playlist">
        <div className="playlist-box">
          <div className="playlist-header">
            <h2>♡ {playlistName} ♡</h2>
            <p>{playlistDescription}</p>
          </div>

          <div className="player-left">
            <div className={`vinyl ${isPlaying ? 'playing' : ''}`}>
              <div className="vinyl-center">❤</div>
            </div>
            <div className="controls">
              <button className="ctrl-btn" type="button" onClick={playPrevious}>⏮</button>
              <button className="ctrl-btn ctrl-play" type="button" onClick={togglePlay}>
                {isPlaying ? '⏸' : '▶'}
              </button>
              <button className="ctrl-btn" type="button" onClick={playNext}>⏭</button>
              <button className="ctrl-btn" type="button" onClick={replayTrack}>⟲</button>
            </div>
            <div className="progress-wrap">
              <span>{`${minutes}:${seconds}`}</span>
              <div className="progress-bar" onClick={(event) => {
                const bar = event.currentTarget
                const rect = bar.getBoundingClientRect()
                const percent = (event.clientX - rect.left) / rect.width
                setProgress(Math.floor(percent * totalSeconds))
              }}>
                <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
              </div>
              <span>3:45</span>
            </div>
          </div>

          <div className="player-right">
            <ol className="tracklist">
              {playlistTracks.map((track, index) => (
                <li
                  key={`${track.title}-${index}`}
                  className={`track ${index === activeTrack ? 'active' : ''}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span
                    className="track-num"
                    onClick={() => selectTrack(index)}
                    style={{ cursor: 'pointer' }}
                  >
                    {index + 1}
                  </span>
                  <div
                    className="track-info"
                    onClick={() => selectTrack(index)}
                    style={{ flex: 1, cursor: 'pointer' }}
                  >
                    <div className="t-title">{track.title}</div>
                    <div className="t-artist">{track.artist}</div>
                  </div>
                  <span className="track-icon">{track.icon}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="razones" id="razones">
        <div className="section-head">
          <h2>
            <span className="deco">♡</span> Razones por las que eres única <span className="deco">♡</span>
          </h2>
        </div>
        <div className="razones-grid">
          {reasons.map((reason) => (
            <div className="reason-card" key={reason.title}>
              <div className="reason-icon">{reason.icon}</div>
              <h3>{reason.title}</h3>
              <p>{reason.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="carta-section" id="carta">
        <div className="carta-box">
          <div className="envelope">
            <div className="envelope-illustration">
              <div className="env-body" />
              <div className="env-flap" />
              <div className="env-letter">Para ti ♡</div>
              <div className="env-heart">❤</div>
            </div>
          </div>
          <div className="carta-text">
            <h2>Una carta para ti</h2>
            <p>No hay palabras suficientes para explicar lo que siento por ti.</p>
            <p>Gracias por existir, por elegirme cada día y por ser mi persona favorita.</p>
            <p>Gracias por tu amor, tu paciencia y por hacerme tan feliz.</p>
            <p className="sign">Feliz cumpleaños, mi amor. ♡</p>
            <button className="btn-secondary" type="button" onClick={() => setModalOpen(true)}>
              ✉ Leer mi carta
            </button>
          </div>
        </div>
      </section>

      <section className="final-cta" id="sorpresa">
        <p className="lead">🎁 Tengo una última sorpresa para ti...</p>
        <p className="sub">¿Lista para vivirlo?</p>
        <button className="btn-glow" type="button" onClick={openSurprise}>
          Descubrir mi sorpresa →
        </button>
      </section>

      <div className={`modal-overlay ${modalOpen ? 'open' : ''}`} onClick={() => setModalOpen(false)}>
        <div className="modal-box" onClick={(event) => event.stopPropagation()}>
          <button className="modal-close" type="button" onClick={() => setModalOpen(false)}>
            ✕
          </button>
          <img
            src="/fotos/Beige Illustrated Garden Flowers Butterfly Letter.jpg"
            alt="Carta para Nayroby"
            style={{ width: '100%', height: 'auto', borderRadius: '24px' }}
          />
        </div>
      </div>

      <div className={`surprise-overlay ${surpriseOpen ? 'active' : ''}`}>
        <button className="surprise-close" type="button" onClick={closeSurprise}>
          ✕
        </button>

        <div className={`surprise-fade ${surpriseTransitioning ? 'show' : ''}`}>
          <div className="surprise-fade-heart">♡♡♡❤❤❤❤❤♡♡♡♡❤❤❤♡</div>
        </div>
      </div>
    </div>
  )
}

export default App
