import { 
  ThermometerSun, 
  Activity, 
  AlertOctagon, 
  CheckCircle2, 
  XOctagon, 
  Search,
  BellRing,
  ArrowLeft
} from 'lucide-react';

interface Props {
  onBack: () => void;
}

export default function CommandCenterDark({ onBack }: Props) {
  // Chart coordinates calculation for 45 minutes
  const width = 800;
  const height = 300;
  const padding = 40;
  
  // Mock Data arrays for 45 mins
  const hr01Data = Array.from({length: 45}).map((_, i) => 210 + (Math.random() * 2 - 1));
  const hr02Data = Array.from({length: 45}).map((_, i) => {
    if (i < 25) return 210 + (Math.random() * 2 - 1); // Stable
    if (i === 25) return 180; // Drop starts
    if (i > 25 && i < 32) return 150; // Dropped
    return 150 + ((i - 32) * 5); // Recovery
  });

  const getX = (index: number) => padding + (index * (width - padding * 2) / 44);
  const getY = (temp: number) => height - padding - ((temp - 130) / (230 - 130)) * (height - padding * 2);

  const hr01Path = hr01Data.map((t, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(t)}`).join(' ');
  const hr02Path = hr02Data.map((t, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(t)}`).join(' ');

  return (
    <div className="bg-[#0b0f19] min-h-screen w-full text-slate-300 font-sans flex flex-col selection:bg-blue-500/30">
      
      {/* 1. Header (Top Bar) */}
      <header className="bg-[#111827] border-b border-slate-800 p-4 flex items-center justify-between shadow-md z-10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="p-2 mr-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
            title="Volver a la App Principal"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.5)]">
            <Activity className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-wider">SUPER PAN COMMAND CENTER</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-[#1e293b] border border-slate-700 px-4 py-2 rounded-lg flex items-center gap-3">
            <ThermometerSun className="text-emerald-400 w-5 h-5" />
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-bold">Temp. Promedio</p>
              <p className="text-emerald-400 font-black text-sm">205°C</p>
            </div>
          </div>
          <div className="bg-[#1e293b] border border-slate-700 px-4 py-2 rounded-lg flex items-center gap-3">
            <CheckCircle2 className="text-blue-400 w-5 h-5" />
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-bold">Lotes Activos</p>
              <p className="text-white font-black text-sm">3 en proceso</p>
            </div>
          </div>
          <div className="bg-red-950/40 border border-red-900/50 px-4 py-2 rounded-lg flex items-center gap-3 shadow-[0_0_20px_rgba(220,38,38,0.15)]">
            <BellRing className="text-red-500 w-5 h-5 animate-pulse" />
            <div>
              <p className="text-[10px] text-red-400 uppercase font-bold">Alertas INVIMA</p>
              <p className="text-red-500 font-black text-sm">1 Crítica</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Layout */}
      <div className="flex-1 grid grid-cols-12 gap-6 p-6 overflow-hidden">
        
        {/* 2. Panel Izquierdo (Rotación y Stock) */}
        <div className="col-span-3 bg-[#111827] border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-[#1e293b]/50">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="text-blue-500 w-4 h-4" />
              Rotación & Stock
            </h2>
          </div>
          
          <div className="p-4 space-y-6 overflow-y-auto">
            {/* Pan Francés */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <p className="font-bold text-slate-200">Pan Francés Artesanal</p>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded">92%</span>
              </div>
              <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                <div className="h-full bg-emerald-500 w-[92%] shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
              </div>
              <p className="text-[10px] text-slate-500 text-right">460 / 500 pz</p>
            </div>

            {/* Croissant */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <p className="font-bold text-slate-200">Croissant de Mantequilla</p>
                <span className="text-xs font-mono text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded">85%</span>
              </div>
              <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                <div className="h-full bg-blue-500 w-[85%] shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
              </div>
              <p className="text-[10px] text-slate-500 text-right">170 / 200 pz</p>
            </div>

            {/* Pandebono */}
            <div className="space-y-2 opacity-60">
              <div className="flex justify-between items-center">
                <p className="font-bold text-slate-200">Pandebono Valluno</p>
                <span className="text-xs font-mono text-orange-400 bg-orange-400/10 px-2 py-0.5 rounded">40%</span>
              </div>
              <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                <div className="h-full bg-orange-500 w-[40%]" />
              </div>
              <p className="text-[10px] text-slate-500 text-right">40 / 100 pz</p>
            </div>
          </div>
        </div>

        {/* 3. Panel Central (Telemetría IoT en Vivo) */}
        <div className="col-span-6 bg-[#111827] border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-[#1e293b]/50 flex justify-between items-center">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ThermometerSun className="text-blue-500 w-4 h-4" />
              Telemetría IoT (Últimos 45 min)
            </h2>
            <div className="flex gap-4 text-xs font-mono">
              <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500"></div>HR-01</span>
              <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>HR-02</span>
            </div>
          </div>

          <div className="flex-1 p-4 flex items-center justify-center relative">
            <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="overflow-visible">
              {/* Y Axis Grid */}
              {[150, 170, 190, 210, 230].map(temp => (
                <g key={temp}>
                  <line x1={padding} y1={getY(temp)} x2={width - padding} y2={getY(temp)} stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
                  <text x={padding - 10} y={getY(temp) + 4} fill="#64748B" fontSize="12" textAnchor="end">{temp}°</text>
                </g>
              ))}

              {/* X Axis Grid (Time) */}
              {[-45, -30, -15, 0].map((min, idx) => (
                <text key={min} x={padding + (idx * (width - padding * 2) / 3)} y={height - 15} fill="#64748B" fontSize="12" textAnchor="middle">
                  {min === 0 ? 'Ahora' : `${min}m`}
                </text>
              ))}

              {/* HR-01 Stable Line */}
              <path d={hr01Path} fill="none" stroke="#3b82f6" strokeWidth="3" style={{ filter: 'drop-shadow(0px 0px 4px rgba(59,130,246,0.4))' }} />
              
              {/* HR-02 Critical Drop Line */}
              <path d={hr02Path} fill="none" stroke="#ef4444" strokeWidth="4" style={{ filter: 'drop-shadow(0px 0px 6px rgba(239,68,68,0.6))' }} />

              {/* Anomaly Indicator */}
              <circle cx={getX(25)} cy={getY(180)} r="6" fill="#ef4444" className="animate-ping" style={{ transformOrigin: `${getX(25)}px ${getY(180)}px` }} />
              <circle cx={getX(25)} cy={getY(180)} r="6" fill="#ef4444" />
              <text x={getX(25)} y={getY(180) - 15} fill="#fca5a5" fontSize="12" fontWeight="bold" textAnchor="middle">Apertura</text>
            </svg>
          </div>
        </div>

        {/* 4. Panel Derecho (Compliance INVIMA) */}
        <div className="col-span-3 bg-[#111827] border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
          <div className="p-4 border-b border-red-900/30 bg-red-950/20">
            <h2 className="text-sm font-bold text-red-500 uppercase tracking-wider flex items-center gap-2">
              <AlertOctagon className="w-4 h-4" />
              Compliance INVIMA
            </h2>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-center">
            
            <div className="bg-red-950/40 border-2 border-red-600/50 rounded-xl p-5 text-center shadow-[0_0_30px_rgba(220,38,38,0.15)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-red-600"></div>
              
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/30">
                <XOctagon className="text-red-500 w-8 h-8" />
              </div>

              <h3 className="text-red-400 font-black tracking-widest uppercase text-xs mb-1">Action Required</h3>
              <p className="text-white font-bold text-lg leading-tight mb-2">LOTE L-998 RECHAZADO</p>
              <p className="text-slate-300 text-sm mb-4">Croissant de Mantequilla</p>
              
              <div className="bg-black/40 rounded border border-red-900/30 p-3 mb-6 text-left">
                <p className="text-xs text-red-300 font-mono"><span className="text-red-500 font-bold">Razón:</span> Caída crítica de temperatura en HR-02 durante horneado. Pérdida de inocuidad térmica.</p>
              </div>

              <div className="space-y-3">
                <button className="w-full bg-[#1e293b] hover:bg-[#334155] text-slate-200 border border-slate-600 font-bold py-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 min-h-[60px]">
                  <Search className="w-4 h-4" />
                  Ver Evidencia Térmica
                </button>
                <button className="w-full bg-red-600 hover:bg-red-500 text-white font-black py-4 rounded-xl text-sm transition-colors shadow-[0_4px_20px_rgba(220,38,38,0.4)] min-h-[60px] uppercase tracking-wide">
                  Descartar Lote & Notificar
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
