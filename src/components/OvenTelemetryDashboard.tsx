import React from 'react';
import telemetryData from '../data/telemetry_mock.json';

const OvenTelemetryDashboard: React.FC = () => {
  // Filtrar solo los datos de HR-02 para la gráfica
  const hr02Data = telemetryData.filter(d => d.horno_id === 'HR-02');
  
  // Parámetros del SVG
  const width = 600;
  const height = 200;
  const padding = 40;
  
  const minTemp = 140;
  const maxTemp = 200;
  
  // Coordenadas
  const getX = (index: number) => padding + (index * (width - padding * 2) / (hr02Data.length - 1));
  const getY = (temp: number) => height - padding - ((temp - minTemp) / (maxTemp - minTemp)) * (height - padding * 2);

  // Generar path
  const pathD = hr02Data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.temperatura_interna_c)}`).join(' ');

  // Encontrar anomalía
  const hasAnomaly = hr02Data.some(d => d.temperatura_interna_c < 180);

  return (
    <div className="bg-[#1e1e1e] text-white p-6 rounded-xl border border-gray-700 shadow-2xl max-w-4xl font-sans">
      <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-orange-400">🔥 Telemetría de Hornos (HR-02)</h2>
          <p className="text-gray-400 text-sm mt-1">Sincronización en tiempo real vía sensores industriales</p>
        </div>
        <div className="bg-gray-800 px-4 py-2 rounded-lg flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
          <span className="text-sm font-semibold tracking-wide uppercase text-red-400">Alerta Activa</span>
        </div>
      </div>

      {hasAnomaly && (
        <div className="bg-red-900/30 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg flex justify-between items-center">
          <div>
            <h3 className="text-red-400 font-bold flex items-center gap-2">
              ⚠️ CAÍDA CRÍTICA DE TEMPERATURA DETECTADA
            </h3>
            <p className="text-gray-300 text-sm mt-1">
              La puerta del Horno Convector B (HR-02) permaneció abierta durante 7 minutos. 
              La temperatura bajó a 150°C, afectando la curva de horneado.
            </p>
            <div className="mt-3 flex gap-4">
              <span className="bg-red-950 text-red-300 text-xs px-2 py-1 rounded border border-red-800">
                Lote Afectado: <strong className="text-white">#L-998 (Croissants)</strong>
              </span>
              <span className="bg-gray-800 text-gray-300 text-xs px-2 py-1 rounded border border-gray-600">
                Operario: M. Rodríguez
              </span>
            </div>
          </div>
          <button className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded text-sm font-bold transition-colors">
            Generar Reporte INVIMA
          </button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
          <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Temperatura Actual</p>
          <p className="text-3xl font-bold text-white">190°C</p>
          <p className="text-green-400 text-xs mt-1">▲ Recuperada</p>
        </div>
        <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
          <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Humedad Relativa</p>
          <p className="text-3xl font-bold text-white">35%</p>
          <p className="text-gray-400 text-xs mt-1">Rango Óptimo</p>
        </div>
        <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
          <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Estado</p>
          <p className="text-3xl font-bold text-orange-400">Horneando</p>
          <p className="text-gray-400 text-xs mt-1">Tiempo restante: 2m 30s</p>
        </div>
      </div>

      <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
        <h3 className="text-sm text-gray-400 mb-4 font-semibold tracking-wide uppercase">Curva de Temperatura vs Tiempo (Últimos 15 min)</h3>
        <div className="relative overflow-hidden flex justify-center items-center">
          <svg width={width} height={height} className="overflow-visible">
            {/* Grid Lines */}
            {[150, 160, 170, 180, 190, 200].map(temp => (
              <g key={temp}>
                <line 
                  x1={padding} 
                  y1={getY(temp)} 
                  x2={width - padding} 
                  y2={getY(temp)} 
                  stroke="#374151" 
                  strokeWidth="1" 
                  strokeDasharray="4 4" 
                />
                <text x={padding - 10} y={getY(temp) + 4} fill="#9CA3AF" fontSize="10" textAnchor="end">
                  {temp}°C
                </text>
              </g>
            ))}
            
            {/* Rango de Inocuidad / Zona Verde */}
            <rect 
              x={padding} 
              y={getY(200)} 
              width={width - padding * 2} 
              height={getY(180) - getY(200)} 
              fill="#10B981" 
              fillOpacity="0.1" 
            />

            {/* Line Chart */}
            <path 
              d={pathD} 
              fill="none" 
              stroke="#F97316" 
              strokeWidth="3" 
              strokeLinejoin="round" 
              strokeLinecap="round" 
            />

            {/* Data Points */}
            {hr02Data.map((d, i) => (
              <circle 
                key={i} 
                cx={getX(i)} 
                cy={getY(d.temperatura_interna_c)} 
                r="4" 
                fill={d.temperatura_interna_c < 180 ? '#EF4444' : '#F97316'} 
                stroke="#1F2937"
                strokeWidth="2"
              >
                <title>{`${new Date(d.timestamp).toLocaleTimeString()} - ${d.temperatura_interna_c}°C`}</title>
              </circle>
            ))}

            {/* Highlight Anomaly Zone */}
            <rect 
              x={getX(5)} 
              y={padding} 
              width={getX(11) - getX(5)} 
              height={height - padding * 2} 
              fill="#EF4444" 
              fillOpacity="0.1" 
            />
            <text x={getX(8)} y={padding - 10} fill="#EF4444" fontSize="10" textAnchor="middle" fontWeight="bold">
              CAÍDA (7 MIN)
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default OvenTelemetryDashboard;
