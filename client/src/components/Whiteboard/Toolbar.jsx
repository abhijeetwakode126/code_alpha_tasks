/**
 * Toolbar — drawing tools for the Fabric.js whiteboard.
 *
 * Props:
 *   activeTool / setActiveTool   — 'pen' | 'eraser' | 'select'
 *   activeColor / setActiveColor — hex color string
 *   brushSize / setBrushSize     — number (px)
 *   onClear                      — clears canvas + broadcasts
 *   onShareCanvas                — toggles live canvas stream share
 *   isSharingCanvas              — boolean, whether canvas is being shared
 */
export default function Toolbar({
  activeTool,    setActiveTool,
  activeColor,   setActiveColor,
  brushSize,     setBrushSize,
  onClear,
  onShareCanvas,
  isSharingCanvas,
}) {
  const colors = [
    '#1a1a1a', '#ef4444', '#3b82f6', '#22c55e',
    '#f59e0b', '#a855f7', '#ffffff',
  ];

  const sizes = [2, 4, 8];

  return (
    <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-100
                    bg-white flex-wrap">

      {/* Tools */}
      <div className="flex items-center gap-1">
        {/* Pen */}
        <button
          title="Pen"
          onClick={() => setActiveTool('pen')}
          className={`p-1.5 rounded-lg transition-colors ${
            activeTool === 'pen'
              ? 'bg-brand-100 text-brand-600'
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 19l7-7 3 3-7 7-3-3z"/>
            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>
            <path d="M2 2l7.586 7.586"/>
            <circle cx="11" cy="11" r="2"/>
          </svg>
        </button>

        {/* Eraser */}
        <button
          title="Eraser"
          onClick={() => setActiveTool('eraser')}
          className={`p-1.5 rounded-lg transition-colors ${
            activeTool === 'eraser'
              ? 'bg-brand-100 text-brand-600'
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 20H7L3 16l10-10 7 7-3.5 3.5"/>
            <path d="M6.5 17.5l3-3"/>
          </svg>
        </button>

        {/* Select */}
        <button
          title="Select"
          onClick={() => setActiveTool('select')}
          className={`p-1.5 rounded-lg transition-colors ${
            activeTool === 'select'
              ? 'bg-brand-100 text-brand-600'
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 3l14 9-7 1-4 7L5 3z"/>
          </svg>
        </button>
      </div>

      <div className="w-px h-6 bg-gray-200" />

      {/* Colors */}
      <div className="flex items-center gap-1.5">
        {colors.map((color) => (
          <button
            key={color}
            title={color}
            onClick={() => setActiveColor(color)}
            style={{ backgroundColor: color }}
            className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
              activeColor === color
                ? 'border-brand-500 scale-110'
                : 'border-gray-300'
            }`}
          />
        ))}
      </div>

      <div className="w-px h-6 bg-gray-200" />

      {/* Brush sizes */}
      <div className="flex items-center gap-2">
        {sizes.map((size) => (
          <button
            key={size}
            title={`${size}px`}
            onClick={() => setBrushSize(size)}
            className={`flex items-center justify-center w-7 h-7 rounded-lg
                        transition-colors ${
              brushSize === size
                ? 'bg-brand-100'
                : 'hover:bg-gray-100'
            }`}
          >
            <span
              className="rounded-full bg-gray-800 block"
              style={{ width: size + 4, height: size + 4 }}
            />
          </button>
        ))}
      </div>

      <div className="w-px h-6 bg-gray-200" />

      {/* Clear */}
      <button
        onClick={onClear}
        className="text-sm text-red-500 hover:text-red-700 font-medium
                   transition-colors px-2"
      >
        Clear all
      </button>

      {/* ✅ Share Canvas as video — only shown if onShareCanvas is provided */}
      {onShareCanvas && (
        <>
          <div className="w-px h-6 bg-gray-200" />
          <button
            onClick={onShareCanvas}
            title={isSharingCanvas ? 'Stop sharing canvas' : 'Share canvas as video'}
            className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5
                        rounded-lg transition-colors ${
              isSharingCanvas
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-brand-400 text-white hover:bg-brand-600'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
              <line x1="8" y1="21" x2="16" y2="21"/>
              <line x1="12" y1="17" x2="12" y2="21"/>
            </svg>
            {isSharingCanvas ? 'Stop sharing' : 'Share canvas'}
          </button>
        </>
      )}
    </div>
  );
}