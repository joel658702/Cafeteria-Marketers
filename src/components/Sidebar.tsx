/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag,
  ClipboardCheck, 
  TrendingUp, 
  FolderLock, 
  FileCheck,
  Settings,
  Flame,
  XSquare,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  onCerrarTurno: () => void;
  terminalName: string;
}

export default function Sidebar({ currentTab, setTab, onCerrarTurno, terminalName }: SidebarProps) {
  const menuItems = [
    {
      id: 'command-center',
      label: 'Control Central',
      sublabel: 'Telemetría y Alertas',
      icon: LayoutDashboard,
    },
    {
      id: 'caja',
      label: 'Caja Terminal',
      sublabel: 'Punto de Venta POS',
      icon: ShoppingBag,
    },
    {
      id: 'inventario',
      label: 'Inventario',
      sublabel: 'Insumos y Productos',
      icon: Flame,
    },
    {
      id: 'reportes',
      label: 'Reportes y Docs',
      sublabel: 'Auditorías y Ventas',
      icon: TrendingUp,
    },
    {
      id: 'auditoria-invima',
      label: 'Auditoría INVIMA',
      sublabel: 'Aseguramiento de Calidad',
      icon: FileCheck,
    },
    {
      id: 'dark-os',
      label: 'Dark OS',
      sublabel: 'Dashboard Industrial (UX)',
      icon: LayoutDashboard,
    }
  ];

  return (
    <aside className="w-72 bg-neutral-900 border-r-2 border-amber-900/30 flex flex-col text-neutral-100 flex-shrink-0 h-screen overflow-y-auto">
      {/* Brand Header */}
      <div className="p-6 bg-amber-950/20 border-b-2 border-stone-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-amber-600 rounded-lg flex items-center justify-center border-2 border-amber-400 shadow-bold">
            <span className="text-2xl font-black text-stone-900">SP</span>
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-1">
              Super Pan
            </h1>
            <p className="text-xs uppercase font-mono tracking-wider text-amber-500 font-bold">
              {terminalName}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-2 mt-4 select-none">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-left transition-all relative ${
                isActive
                  ? 'bg-amber-600 text-stone-950 font-bold shadow-lg border-2 border-amber-400 scale-[1.02]'
                  : 'text-stone-300 hover:bg-stone-800/80 hover:text-white border-2 border-transparent'
              }`}
              style={{ minHeight: '56px' }}
              id={`tab-btn-${item.id}`}
            >
              <div className={`p-1.5 rounded-lg ${isActive ? 'bg-stone-900 text-amber-500' : 'bg-stone-800/60 text-amber-600'}`}>
                <Icon className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black leading-none">{item.label}</p>
                <p className={`text-[10px] mt-0.5 font-mono ${isActive ? 'text-stone-900/80' : 'text-stone-500'}`}>
                  {item.sublabel}
                </p>
              </div>
              {isActive && (
                <div className="absolute right-3 w-2.5 h-2.5 bg-stone-950 rounded-full animate-ping" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Controls */}
      <div className="p-4 border-t-2 border-stone-800 bg-stone-950/40 space-y-3">
        <button
          onClick={onCerrarTurno}
          className="w-full bg-red-600 hover:bg-red-500 text-white font-heavy py-4 px-4 rounded-xl font-bold uppercase text-sm tracking-wider border-2 border-red-400 shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 "
          style={{ minHeight: '52px' }}
          id="btn-cerrar-turno"
        >
          <XSquare className="w-5 h-5 stroke-[2.5]" />
          Cerrar Turno Pos
        </button>

        <div className="flex items-center justify-between text-xs font-mono text-stone-500 px-2 pt-1 border-t border-stone-800/60">
          <span>OS INDUSTRIAL V2.9</span>
          <span className="text-amber-500 font-bold">&#9679; ONLINE</span>
        </div>
      </div>
    </aside>
  );
}
