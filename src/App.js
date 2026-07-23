import React, { useState, useEffect } from 'react';
import './App.css';

const TEXT = {
  es: {
    hint: 'Coloca fichas para construir tu historia',
    reiniciar: 'Reiniciar',
    basurero: '🗑️ basurero',
    zoom: 'ZOOM',
    modes: ['libre', 'guiado', 'qué pasaría si', 'contrarreloj'],
    categories: ['accion', 'sitio', 'actores'],
  },
  en: {
    hint: 'Place cards to build your story',
    reiniciar: 'Reset',
    basurero: '🗑️ trash',
    zoom: 'ZOOM',
    modes: ['free', 'guided', 'what if', 'countdown'],
    categories: ['action', 'site', 'actors'],
  },
};

const CARDS = {
  accion: [
    { id: 'a0', label: { es: '', en: '' }, color: '#c12e1e98', blank: true },
    { id: 'a1', label: { es: 'Cultivar Nativas', en: 'Grow Native Plants' }, color: '#992316e1' },
    { id: 'a2', label: { es: 'Crear Arte', en: 'Create Art' }, color: '#992316e1' },
    { id: 'a3', label: { es: 'Educar', en: 'Educate' }, color: '#992316e1' },
    { id: 'a4', label: { es: 'Contaminar', en: 'Pollute' }, color: '#992316e1' },
    { id: 'a5', label: { es: 'Restaurar', en: 'Restore' }, color: '#992316e1' },
    { id: 'a6', label: { es: 'Urbanizar', en: 'Urbanize' }, color: '#992316e1' },
  ],
  sitio: [
    { id: 's0', label: { es: '', en: '' }, color: '#0b5310ec', blank: true },
    { id: 's1', label: { es: 'Humedal', en: 'Wetland' }, color: '#0b5310' },
    { id: 's2', label: { es: 'Bosque Altoandino', en: 'Highland Forest' }, color: '#0b5310' },
    { id: 's3', label: { es: 'Páramo', en: 'Páramo' }, color: '#0b5310' },
    { id: 's4', label: { es: 'Zonas Secas', en: 'Dry Zones' }, color: '#0b5310' },
    { id: 's5', label: { es: 'Sabana', en: 'Savanna' }, color: '#0b5310' },
    { id: 's6', label: { es: 'Parque', en: 'Park' }, color: '#6ec912a6' },
    { id: 's7', label: { es: 'Plaza', en: 'Plaza' }, color: '#6ec912a6' },
    { id: 's8', label: { es: 'Zona Natural', en: 'Natural Zone' }, color: '#6ec912a6' },
  ],
  actores: [
    { id: 'ac0', label: { es: '', en: '' }, color: '#280542b7', blank: true },
    { id: 'ac1', label: { es: 'Líder Comunitario', en: 'Community Leader' }, color: '#2d054ad6' },
    { id: 'ac2', label: { es: 'Líder Institucional', en: 'Institutional Leader' }, color: '#2d054ad6' },
    { id: 'ac3', label: { es: 'Activista', en: 'Activist' }, color: '#2d054ad6' },
    { id: 'ac4', label: { es: 'Educador', en: 'Educator' }, color: '#2d054ad6' },
    { id: 'ac5', label: { es: 'Estudiante', en: 'Student' }, color: '#2d054ad6' },
    { id: 'ac6', label: { es: 'Empresario/a', en: 'Business Owner' }, color: '#2d054ad6' },
    { id: 'ac7', label: { es: 'Niño Primera Infancia', en: 'Young Child' }, color: '#2d054ad6' },
    { id: 'ac8', label: { es: 'Adulto Mayor', en: 'Elder' }, color: '#2d054ad6' },
    { id: 'n1', label: { es: 'Fauna', en: 'Fauna' }, color: '#6A0DAD' },
    { id: 'n2', label: { es: 'Flora', en: 'Flora' }, color: '#6A0DAD' },
    { id: 'n3', label: { es: 'Fungi', en: 'Fungi' }, color: '#6A0DAD' },
  ],
};

function HexShape({ card, size = 50, opacity = 1, lang = 'es'}) {
  const r = size;
  const cx = r;
  const cy = r;
  const points = [0, 1, 2, 3, 4, 5].map(i => {
    const angle = (Math.PI / 180) * (60 * i - 90);
    return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
  }).join(' ');

  const label = typeof card.label === 'object' ? (card.label[lang] || '') : (card.label || '');

  return (
    <svg width={r * 2} height={r * 2} viewBox={`0 0 ${r * 2} ${r * 2}`} style={{ display: 'block', opacity }}>
      <polygon points={points} fill={card.color} stroke={(card.blank || card.custom) ? '#e2b96f' : 'white'} strokeWidth={(card.blank || card.custom) ? '2' : '1.5'} strokeOpacity={(card.blank || card.custom) ? '1' : '0.3'} />
      {card.blank && !card.editing && (
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#e2b96f" fontSize="20" fontFamily="Segoe UI, sans-serif">+</text>
      )}
      {!card.blank && label.length > 0 && (
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="9" fontFamily="Segoe UI, sans-serif" fontWeight="600">
          {label.split(' ').map((word, i, arr) => (
            <tspan key={i} x={cx} dy={i === 0 ? `${-(arr.length - 1) * 6}` : '13'}>{word}</tspan>
          ))}
        </text>
      )}
    </svg>
  );
}

function App() {
  const [activeCategory, setActiveCategory] = useState('accion');
  const [activeMode, setActiveMode] = useState('libre');
  const [placedCards, setPlacedCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [editingUid, setEditingUid] = useState(null);
  const clickTimer = React.useRef(null);
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const canvasRef = React.useRef(null);
  const [lang, setLang] = useState('es');

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedCard(null);
    };
    const handleRightClick = (e) => {
      e.preventDefault();
      setSelectedCard(null);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('contextmenu', handleRightClick);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('contextmenu', handleRightClick);
    };
  }, []);

  const snapToGrid = (x, y) => {
    const r = 50;
    const w = r * Math.sqrt(3);
    const h = r * 2;
    const row = Math.round(y / (h * 0.75));
    const col = Math.round((x - (row % 2 === 0 ? 0 : w / 2)) / w);
    const snappedX = col * w + (row % 2 === 0 ? 0 : w / 2);
    const snappedY = row * (h * 0.75);
    return { x: snappedX, y: snappedY };
  };

  const handleCanvasClick = (e) => {
    if (!selectedCard) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rawX = e.clientX - rect.left - 50;
    const rawY = e.clientY - rect.top - 50;
    const { x, y } = snapToGrid(rawX, rawY);
    setPlacedCards(prev => [...prev, { ...selectedCard, x, y, uid: Date.now() }]);
    setSelectedCard(null);
  };

  return (
    <div className="game-container" style={{ cursor: selectedCard ? 'none' : 'default' }}>

      {/* GHOST FOLLOWING CURSOR */}
      {selectedCard && (
        <div style={{
          position: 'fixed',
          left: mousePos.x - 50,
          top: mousePos.y - 50,
          pointerEvents: 'none',
          zIndex: 1000,
          opacity: 0.75,
        }}>
          <HexShape card={selectedCard} lang={lang} />
        </div>
      )}

      {/* TOP BAR */}
      <div className="top-bar">
        <span className="game-title">Teje tu Historia</span>
        <div className="mode-buttons">
          {TEXT[lang].modes.map(mode => (
            <button
              key={mode}
              className={`mode-btn ${activeMode === mode ? 'active' : ''}`}
              onClick={() => setActiveMode(mode)}
            >
              {mode}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            className="lang-btn"
            onClick={() => setLang(prev => prev === 'es' ? 'en' : 'es')}
          >
            {lang === 'es' ? '🌐 ES' : '🌐 EN'}
          </button>
          {placedCards.length > 0 && (
            <button
              className="trash-btn"
              onClick={() => setPlacedCards([])}
            >
              {TEXT[lang].reiniciar}
            </button>
          )}
        </div>
      </div>

      {/* MAIN CANVAS */}
      <div
        className="canvas-area"
        ref={canvasRef}
        onWheel={(e) => {
          e.preventDefault();
          const delta = e.deltaY * -0.001;
          setZoom(prev => Math.min(Math.max(prev + delta, 0.3), 3));
        }}
        onMouseDown={(e) => {
          if (e.button === 1 || (e.button === 0 && !selectedCard)) {
            setIsPanning(true);
            setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
          }
        }}
        onMouseMove={(e) => {
          if (isPanning) {
            setPanOffset({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
          }
        }}
        onMouseUp={() => setIsPanning(false)}
        onMouseLeave={() => setIsPanning(false)}
        onClick={(e) => {
          if (!selectedCard || isPanning) return;
          const rect = canvasRef.current.getBoundingClientRect();
          const rawX = (e.clientX - rect.left - panOffset.x) / zoom - 50;
          const rawY = (e.clientY - rect.top - panOffset.y) / zoom - 50;
          const { x, y } = snapToGrid(rawX, rawY);
          setPlacedCards(prev => [...prev, { ...selectedCard, x, y, uid: Date.now() }]);
          setSelectedCard(null);
        }}
        style={{
          backgroundPosition: `${panOffset.x}px ${panOffset.y}px`,
          backgroundSize: `${56 * zoom}px ${100 * zoom}px`,
          cursor: isPanning ? 'grabbing' : selectedCard ? 'none' : 'grab',
        }}
      >
        {placedCards.length === 0 && !selectedCard && (
          <p className="canvas-hint">{TEXT[lang].hint}</p>
        )}
        
        <div
          className="trash-zone"
          style={{ zIndex: 10 }}
          onMouseEnter={(e) => {
            if (selectedCard) {
              e.currentTarget.style.borderColor = '#C0392B';
              e.currentTarget.style.color = '#C0392B';
              e.currentTarget.style.background = 'rgba(192, 57, 43, 0.1)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '';
            e.currentTarget.style.color = '';
            e.currentTarget.style.background = '';
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (selectedCard) setSelectedCard(null);
          }}
        >
          {TEXT[lang].basurero}
        </div>

        <div className="zoom-slider">
          <span className="zoom-label">{TEXT[lang].zoom}</span>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type="range"
              min="10"
              max="200"
              value={zoom * 100}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val > 90 && val < 110) {
                  setZoom(1);
                } else {
                  setZoom(val / 100);
                }
              }}
              onClick={(e) => e.stopPropagation()}
              style={{ width: '100px' }}
            />
            <div
              style={{
                position: 'absolute',
                left: 'calc(50% - 3px)',                
                top: '5px',
                width: '2px',
                height: '6px',
                background: '#e2b96f',
                pointerEvents: 'none',
                zIndex: 0,
              }}
            />
          </div>
          <span className="zoom-label">{Math.round(zoom * 100)}%</span>
        </div>

        <div style={{
          transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
          position: 'absolute',
          width: '100%',
          height: '100%',
        }}>
          {placedCards.map(card => (
          <div
            key={card.uid}
            style={{ position: 'absolute', left: card.x, top: card.y }}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setPlacedCards(prev => prev.filter(c => c.uid !== card.uid));
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (e.detail >= 2) return;
              clickTimer.current = setTimeout(() => {
                setSelectedCard(card);
                setPlacedCards(prev => prev.filter(c => c.uid !== card.uid));
              }, 300);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              clearTimeout(clickTimer.current);
              setEditingUid(card.uid);
              setPlacedCards(prev => prev.map(c =>
                c.uid === card.uid ? { ...c, editing: true } : c
              ));
            }}
          >
            {editingUid === card.uid ? (
              <div style={{ position: 'relative', width: 100, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <HexShape card={card} lang={lang} />
                <input
                  autoFocus
                  onFocus={(e) => e.target.select()}
                  value={typeof card.label === 'object' ? card.label[lang] || '' : card.label || ''}
                  onChange={(e) => {
                    setPlacedCards(prev => prev.map(c =>
                      c.uid === card.uid ? { ...c, label: { es: e.target.value, en: e.target.value } } : c
                    ));
                  }}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '70px',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: '1px solid white',
                    color: 'white',
                    textAlign: 'center',
                    fontSize: '9px',
                    outline: 'none',
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setPlacedCards(prev => prev.map(c =>
                        c.uid === card.uid ? ({ ...c, label: { es: e.target.value, en: e.target.value }, blank: false, custom: true, editing: false }) : c
                      ));
                      setEditingUid(null);
                    }
                    if (e.key === 'Escape') setEditingUid(null);
                  }}
                  onBlur={(e) => {
                    setPlacedCards(prev => prev.map(c =>
                      c.uid === card.uid ? ({ ...c, label: { es: e.target.value, en: e.target.value }, blank: false, custom: true, editing: false }) : c
                    ));
                    setEditingUid(null);
                  }}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            ) : (
              <HexShape card={card} lang={lang} />
            )}
          </div>
        ))}
        </div>
      </div>
      

      {/* BOTTOM STRIP */}
      <div className="bottom-panel">
        <div className="category-buttons">
          {TEXT[lang].categories.map((cat, i) => (
            <button
              key={cat}
              className={`cat-btn ${activeCategory === ['accion', 'sitio', 'actores'][i] ? 'active' : ''}`}
              onClick={() => setActiveCategory(['accion', 'sitio', 'actores'][i])}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="hex-strip">
          {CARDS[activeCategory].map(card => (
            <div
              key={card.id}
              onClick={() => setSelectedCard(card)}
              style={{
                flexShrink: 0,
                cursor: 'pointer',
                outline: selectedCard?.id === card.id ? '2px solid white' : 'none',
                borderRadius: '4px',
              }}
            >
              <HexShape card={card} lang={lang} />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default App;