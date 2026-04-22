import React from 'react';
import {
  ComposedChart,
  Line,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { MathFunctionDef, Point } from '../data/functionsData';

interface MathChartProps {
  funcDef: MathFunctionDef;
  plottedPoints: Point[];
  showCurve: boolean;
}

export function MathChart({ funcDef, plottedPoints, showCurve }: MathChartProps) {
  const curveData = showCurve ? funcDef.generateCurveData().map(d => ({ x: d.cx, y: d.cy })) : [];

  return (
    <div className="w-full h-full min-h-[400px] bg-[#fafafa] border border-[#e0e0e0] flex items-center justify-center p-8 relative">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        >
          <CartesianGrid stroke="#eeeeee" strokeDasharray="3 3" />
          
          <XAxis 
            dataKey="x"
            type="number" 
            domain={funcDef.domain} 
            ticks={funcDef.ticksX}
            allowDataOverflow
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#70757a', fontSize: 12 }}
          />
          <YAxis 
            dataKey="y"
            type="number" 
            domain={funcDef.range} 
            ticks={funcDef.ticksY}
            allowDataOverflow
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#70757a', fontSize: 12 }}
          />

          <ReferenceLine x={0} stroke="#333333" strokeWidth={2} />
          <ReferenceLine y={0} stroke="#333333" strokeWidth={2} />

          {/* Render Curve */}
          {showCurve && (
            <Line 
              data={curveData} 
              type="monotone" 
              dataKey="y" 
              stroke="#1a73e8" 
              strokeWidth={3} 
              dot={false}
              isAnimationActive={true}
              animationDuration={1500}
              connectNulls={false}
            />
          )}

          {/* Render scattered user points */}
          <Scatter 
            data={plottedPoints} 
            fill="#d93025" 
            shape="circle"
            line={false}
            isAnimationActive={false}
            stroke="white"
            strokeWidth={2}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
