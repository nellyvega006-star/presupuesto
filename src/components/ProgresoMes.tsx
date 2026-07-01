/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { formatCurrency } from '../lib/utils';

interface ProgresoMesProps {
  percentage: number;
  totalSpent: number;
  monthlyBudget: number;
}

export function ProgresoMes({ percentage, totalSpent, monthlyBudget }: ProgresoMesProps) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="glass p-8 rounded-[2rem] h-full flex flex-col justify-between" id="progreso-mes-card">
      <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6" id="progreso-title">
        PROGRESO DEL MES
      </h3>

      <div className="flex items-center gap-6 mb-8" id="progreso-main">
        <div className="relative flex items-center justify-center w-24 h-24" id="circular-progress">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-slate-800"
            />
            <motion.circle
              cx="48"
              cy="48"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="text-indigo-500"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-xl font-bold text-white">{percentage}%</span>
            <span className="text-[8px] font-bold text-slate-500 uppercase">GASTADO</span>
          </div>
        </div>

        <div className="flex-1 space-y-4">
          <div id="progreso-values">
            <p className="text-sm font-bold text-indigo-400">
              {formatCurrency(totalSpent)}
            </p>
            <p className="text-[10px] font-medium text-slate-500">
              de {formatCurrency(monthlyBudget)}
            </p>
          </div>

          <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden" id="mini-progress-bar">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-slate-600 rounded-full"
            />
          </div>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-400 bg-white/[0.02] p-4 rounded-2xl border border-white/5" id="progreso-insight">
        Te queda el <span className="text-white font-bold">{100 - percentage}%</span> de tu presupuesto para los próximos días.
      </p>
    </div>
  );
}
