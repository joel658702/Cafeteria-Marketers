import React, { useState, useRef } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Sparkles,
  AlertOctagon,
  FileDown,
  Eraser,
  ShieldCheck,
  Thermometer,
  Boxes,
  ClipboardList
} from 'lucide-react';
import { InvimaCheck } from '../types';

interface AuditoriaInvimaProps {
  checklist: InvimaCheck[];
  onToggleCheck: (id: string, newStatus: 'Cumple' | 'No Cumple' | 'N/A') => void;
  onUpdateObservation: (id: string, obs: string) => void;
}

export default function AuditoriaInvima({ 
  checklist, 
  onToggleCheck, 
  onUpdateObservation 
}: AuditoriaInvimaProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  // Group checklist by categories
  const categories = ['Temperatura', 'Higiene', 'Almacenamiento', 'Documentación'];
  
  const groupedChecks = categories.reduce((acc, cat) => {
    acc[cat] = checklist.filter(c => c.category === cat);
    return acc;
  }, {} as Record<string, InvimaCheck[]>);

  // Score
  const compliesCount = checklist.filter(c => c.status === 'Cumple').length;
  const nonCompliesCount = checklist.filter(c => c.status === 'No Cumple').length;
  const totalCount = checklist.length;
  const score = totalCount > 0 ? Math.round((compliesCount / totalCount) * 100) : 0;

  // Signature Pad Logic
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1c1917'; // stone-900

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
    setHasSignature(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const exportToPDF = () => {
    window.print();
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Temperatura': return <Thermometer className="w-5 h-5" />;
      case 'Higiene': return <ShieldCheck className="w-5 h-5" />;
      case 'Almacenamiento': return <Boxes className="w-5 h-5" />;
      case 'Documentación': return <ClipboardList className="w-5 h-5" />;
      default: return null;
    }
  };

  return (
    <div className="flex-grow flex flex-col overflow-y-auto bg-stone-150 p-4 sm:p-8 relative print:bg-white print:p-0 print:overflow-visible">
      {/* Print Styles */}
      <style>{`
        @media print {
          @page { margin: 0.5cm; size: A4 portrait; }
          body { 
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact; 
            background-color: white !important; 
            zoom: 0.75;
          }
          #sidebar, header.print-hide, .no-print { display: none !important; }
          
          /* Extreme compression for 1 page layout */
          .mb-8, .mb-12, .mb-4 { margin-bottom: 0.25rem !important; }
          .pb-6, .pb-2 { padding-bottom: 0 !important; border-bottom-width: 1px !important; }
          .space-y-8 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.25rem !important; }
          .space-y-3 > :not([hidden]) ~ :not([hidden]) { margin-top: 0 !important; }
          .space-y-4 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.15rem !important; }
          .p-4 { padding: 0.15rem 0.25rem !important; }
          .p-6, .sm\\:p-8 { padding: 0.25rem !important; }
          .gap-8, .gap-6, .gap-4, .gap-2 { gap: 0.15rem !important; }
          
          /* Typographic scaling */
          .text-3xl { font-size: 1rem !important; line-height: 1 !important; }
          .text-lg { font-size: 0.8rem !important; margin:0 !important; }
          .text-sm { font-size: 0.7rem !important; }
          .text-xs { font-size: 0.6rem !important; }
          .text-\\[10px\\] { font-size: 0.5rem !important; }
          
          /* Specific elements compression */
          input[type="text"] { border: none !important; padding: 0 !important; font-size: 0.6rem !important; height: auto !important; }
          input[value=""] { display: none !important; } /* Hide empty observations in print */
          canvas { height: 45px !important; }
          svg.w-5.h-5, svg.w-6.h-6 { width: 0.8rem !important; height: 0.8rem !important; }
          
          .print-break-inside-avoid { page-break-inside: avoid; }
          .border-4 { border-width: 1px !important; }
          .border-2 { border-width: 1px !important; }
          .rounded-3xl, .rounded-xl, .rounded-2xl { border-radius: 4px !important; }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-8 border-b-2 border-stone-800 pb-6 print:border-b-2 print:border-black">
        <div>
          <h2 className="text-3xl font-black text-stone-950 tracking-tight font-mono uppercase">
            Auditoría de Calidad INVIMA
          </h2>
          <p className="text-sm text-stone-600 font-medium mt-1">
            Registro Oficial de Inspección Sanitaria (Decreto 3075 / Res. 2674)
          </p>
          <p className="text-xs font-mono text-stone-500 mt-2">
            Fecha: {new Date().toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Scorecard Visual */}
        <div className="bg-white border-2 border-stone-850 p-4 rounded-2xl shadow-bold flex items-center gap-4 shrink-0 print:shadow-none print:border-2 print:border-black">
          <div className="text-center">
            <span className="text-[10px] uppercase font-mono font-bold text-stone-400 block leading-none">CUMPLIMIENTO</span>
            <span className="text-3xl font-black font-mono text-stone-900 leading-none mt-1 inline-block">
              {score}%
            </span>
          </div>
          <div className="h-10 w-px bg-stone-200 print:bg-black" />
          <div>
            <span className="text-[10px] uppercase font-mono font-bold text-stone-400 block leading-none">CONCEPTO</span>
            <span className={`text-sm font-black uppercase mt-1 inline-block px-2 py-0.5 rounded border-2 ${
              score >= 100 
                ? 'bg-green-100 text-green-700 border-green-500' 
                : 'bg-red-100 text-red-700 border-red-500'
            } print:bg-transparent`}>
              {score >= 100 ? 'FAVORABLE' : 'CON INFRACCIONES'}
            </span>
          </div>
        </div>
      </div>

      {/* Checklist Sections */}
      <div className="space-y-8 mb-12">
        {categories.map((cat) => (
          <section key={cat} className="print-break-inside-avoid">
            <h3 className="flex items-center gap-2 text-lg font-black font-mono uppercase text-stone-800 border-b-2 border-stone-300 pb-2 mb-4">
              <span className="text-amber-600 print:text-black">
                {getCategoryIcon(cat)}
              </span>
              {cat}
            </h3>
            
            <div className="space-y-3">
              {groupedChecks[cat]?.map(item => (
                <div 
                  key={item.id}
                  className="bg-white p-4 rounded-xl border-2 border-stone-200 shadow-sm flex flex-col xl:flex-row justify-between gap-4 print:border print:border-stone-400 print:shadow-none print:break-inside-avoid"
                >
                  <div className="flex-1 space-y-2">
                    <p className="font-extrabold text-stone-900 text-sm sm:text-base leading-snug">
                      {item.metric}
                    </p>
                    <input
                      type="text"
                      placeholder="Observaciones adicionales (Opcional)..."
                      value={item.obs}
                      onChange={(e) => onUpdateObservation(item.id, e.target.value)}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-300 focus:border-amber-500 focus:outline-none rounded-lg text-sm font-medium text-stone-800 placeholder:text-stone-400 print:border-none print:bg-transparent print:p-0 print:text-black"
                    />
                  </div>

                  {/* Toggles (Hidden in print if we only want the result, but let's show the result nicely) */}
                  <div className="shrink-0 flex sm:flex-col items-center justify-end gap-2 shrink-0">
                    <button
                      onClick={() => onToggleCheck(item.id, 'Cumple')}
                      className={`px-4 py-3 sm:w-40 rounded-xl font-bold font-mono text-xs uppercase border-2 transition-all flex items-center justify-center gap-1.5 ${
                        item.status === 'Cumple'
                          ? 'bg-green-600 text-white border-green-700 shadow-bold print:bg-white print:text-black print:border-black'
                          : 'bg-white text-stone-500 hover:bg-stone-50 border-stone-200 print:hidden'
                      }`}
                      style={{ minHeight: '44px' }}
                    >
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      CUMPLE
                    </button>

                    <button
                      onClick={() => onToggleCheck(item.id, 'No Cumple')}
                      className={`px-4 py-3 sm:w-40 rounded-xl font-bold font-mono text-xs uppercase border-2 transition-all flex items-center justify-center gap-1.5 ${
                        item.status === 'No Cumple'
                          ? 'bg-red-600 text-white border-red-700 shadow-bold print:bg-white print:text-black print:border-black'
                          : 'bg-white text-stone-500 hover:bg-stone-50 border-stone-200 print:hidden'
                      }`}
                      style={{ minHeight: '44px' }}
                    >
                      <XCircle className="w-5 h-5 shrink-0" />
                      INFRACCIÓN
                    </button>
                    
                    {/* Fallback string for print if N/A */}
                    {item.status === 'N/A' && (
                      <div className="hidden print:block font-bold border-2 border-dashed border-stone-400 px-4 py-2 rounded-lg">
                        PENDIENTE DE REVISIÓN
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Signature and Export Footer */}
      <div className="mt-auto bg-stone-900 text-stone-100 p-6 sm:p-8 rounded-3xl shadow-bold flex flex-col lg:flex-row gap-8 items-start justify-between border-4 border-stone-950 print:bg-white print:text-black print:border-black print:border-2 print:shadow-none print:break-inside-avoid">
        
        <div className="w-full lg:w-1/2 space-y-4">
          <div>
            <h4 className="font-black font-mono text-lg uppercase tracking-wide flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-amber-500 print:hidden" />
              Firma del Operario a Cargo
            </h4>
            <p className="text-xs text-stone-400 mt-1 print:text-stone-600">
              Certifico bajo gravedad de juramento que la inspección se realizó acorde a los lineamientos sanitarios del Decreto 3075.
            </p>
          </div>
          
          <div className="relative bg-white rounded-2xl overflow-hidden border-2 border-stone-700 print:border-black print:border-2">
            <canvas
              ref={canvasRef}
              width={600}
              height={150}
              className="w-full h-32 touch-none cursor-crosshair"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseOut={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
            {!hasSignature && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-stone-300 font-black text-2xl uppercase tracking-widest opacity-50 print:hidden">
                FIRME AQUÍ
              </div>
            )}
          </div>
          <div className="flex justify-end no-print">
            <button
              onClick={clearSignature}
              className="flex items-center gap-1.5 text-xs font-bold uppercase text-stone-400 hover:text-white transition-colors"
            >
              <Eraser className="w-4 h-4" /> Borrar Firma
            </button>
          </div>
        </div>

        <div className="w-full lg:w-auto flex flex-col gap-4 min-w-[280px]">
          {nonCompliesCount > 0 && (
            <div className="bg-red-500/20 border border-red-500/50 p-4 rounded-xl print:hidden">
              <div className="flex items-start gap-2">
                <AlertOctagon className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs font-bold text-red-200">
                  ATENCIÓN: Existen {nonCompliesCount} contravenciones activas. Se requiere plan de acción correctivo antes de certificar.
                </p>
              </div>
            </div>
          )}

          {nonCompliesCount === 0 && totalCount > 0 && compliesCount === totalCount && (
            <div className="bg-green-500/20 border border-green-500/50 p-4 rounded-xl print:hidden">
              <div className="flex items-start gap-2">
                <Sparkles className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs font-bold text-green-200">
                  ¡Excelente! La planta opera bajo condiciones óptimas de inocuidad alimentaria.
                </p>
              </div>
            </div>
          )}

          <button
            onClick={exportToPDF}
            disabled={!hasSignature}
            className="no-print mt-auto w-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-black uppercase text-sm py-4 px-6 rounded-xl border-b-4 border-amber-700 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
          >
            <FileDown className="w-5 h-5" />
            Generar Reporte PDF
          </button>
        </div>

      </div>

    </div>
  );
}
