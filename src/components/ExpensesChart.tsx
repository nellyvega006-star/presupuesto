/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { DailyExpense } from '../types';
import { formatCurrency } from '../lib/utils';

interface ExpensesChartProps {
  data: DailyExpense[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1c222d] p-3 border border-white/10 shadow-xl rounded-xl" id="chart-tooltip">
        <p className="text-[10px] font-semibold text-slate-500 mb-1">Día {payload[0].payload.day}</p>
        <p className="text-sm font-bold text-indigo-400">
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export function ExpensesChart({ data }: ExpensesChartProps) {
  return (
    <div className="glass p-8 rounded-[2rem] flex flex-col h-[500px]" id="chart-container">
      <div className="flex justify-between items-center mb-8" id="chart-header">
        <div>
          <h3 className="text-xl font-bold text-white mb-1" id="chart-title">Comportamiento de Gastos Diarios</h3>
          <div className="flex items-center gap-6 text-[10px] font-bold text-slate-500">
            <span id="chart-subtitle">Resumen Mensual</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">GASTO DIARIO</span>
        </div>
      </div>
      
      <div className="flex-1 w-full" id="chart-wrapper">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }}
              interval={6}
              tickFormatter={(val) => `${val} Jun`}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }}
              tickFormatter={(value) => `$${value/1000}k`}
              domain={[0, 'auto']}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#6366f1', strokeWidth: 1 }} />
            <Area 
              type="monotone" 
              dataKey="amount" 
              stroke="#6366f1" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorAmount)" 
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex justify-between mt-6 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
        <span>INICIO DEL MES</span>
        <span>HOY</span>
      </div>
    </div>
  );
}
