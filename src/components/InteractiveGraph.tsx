import React, { useRef, useState, useEffect, useMemo } from 'react';
import { MathFunctionDef, Point } from '../data/functionsData';

interface Props {
  funcDef: MathFunctionDef;
  phase: 'TABLE' | 'PLOT' | 'DRAW' | 'DONE';
  pointsToSolve: number[];
  solvedTableCount: number;
  plottedCount: number;
  onPlotSuccess: () => void;
  onCurveDrawn: () => void;
}

export function InteractiveGraph({ funcDef, phase, pointsToSolve, solvedTableCount, plottedCount, onPlotSuccess, onCurveDrawn }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const guidePathRef = useRef<SVGPathElement>(null);
  const [traceEndIndex, setTraceEndIndex] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnPoints, setDrawnPoints] = useState<Point[]>([]);
  const [misclick, setMisclick] = useState(false);
  const [hoverPos, setHoverPos] = useState<{x: number, y: number} | null>(null);
  const [plottedIndices, setPlottedIndices] = useState<Set<number>>(new Set());

  // Clean up path on function change or phase change
  useEffect(() => { 
    setTraceEndIndex(0); 
    setMisclick(false);
    setHoverPos(null);
    setIsDrawing(false);
    setDrawnPoints([]);
    if (phase === 'TABLE') {
        setPlottedIndices(new Set());
    }
  }, [funcDef.id, phase]);

  const w = 600, h = 600;
  const [xMin, xMax] = funcDef.domain;
  const [yMin, yMax] = funcDef.range;

  const toSvgX = (x: number) => ((x - xMin) / (xMax - xMin)) * w;
  const toSvgY = (y: number) => h - ((y - yMin) / (yMax - yMin)) * h;

  const expectedData = useMemo(() => funcDef.generateCurveData(), [funcDef]);

  // Handle auto-finishing trace when 85% complete
  useEffect(() => {
     if (phase === 'DRAW' && traceEndIndex > 0) {
         if (traceEndIndex >= expectedData.length * 0.85) {
            setIsDrawing(false);
            onCurveDrawn();
         }
     }
  }, [traceEndIndex, phase, expectedData.length, onCurveDrawn]);

  const updateTrace = (e: React.PointerEvent | React.MouseEvent, forceStart: boolean = false) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if(!rect) return;
    const x = (e.clientX - rect.left) * (w / rect.width);
    const mathX = xMin + (x / w) * (xMax - xMin);

    let closestIdx = 0;
    let minDiff = Infinity;
    for (let i = 0; i < expectedData.length; i++) {
        const diff = Math.abs(expectedData[i].cx - mathX);
        if (diff < minDiff) {
            minDiff = diff;
            closestIdx = i;
        }
    }

    setTraceEndIndex(prev => {
        if (prev === 0 || forceStart) {
            const startIdx = Math.max(0, expectedData.findIndex(d => d.cy >= yMin - 1 && d.cy <= yMax + 1));
            return Math.max(startIdx, closestIdx);
        }
        if (closestIdx > prev) {
            // Eliminated maximum jump limit so line perfectly traces cursor without stuttering
            return closestIdx;
        }
        return prev;
    });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if(!rect) return;

    if (phase === 'DRAW') {
      let isContinuing = false;
      let isStartingFresh = false;
      
      const { clientX, clientY } = e;
      const xLocal = (clientX - rect.left) * (w / rect.width);
      const yLocal = (clientY - rect.top) * (h / rect.height);

      let resumeVisibleIdx = Math.max(0, traceEndIndex);
      if (traceEndIndex > 0) resumeVisibleIdx += 1;
      while (resumeVisibleIdx < expectedData.length && (expectedData[resumeVisibleIdx].cy < yMin - 1 || expectedData[resumeVisibleIdx].cy > yMax + 1)) {
         resumeVisibleIdx++;
      }
      const resumePointLocal = resumeVisibleIdx < expectedData.length ? expectedData[resumeVisibleIdx] : null;

      if (resumePointLocal) {
          const distToResume = Math.sqrt((xLocal - toSvgX(resumePointLocal.cx))**2 + (yLocal - toSvgY(resumePointLocal.cy))**2);
          if (distToResume < 120) {
              if (traceEndIndex === 0) isStartingFresh = true;
              else isContinuing = true;
          }
      }

      if (!isContinuing && !isStartingFresh && traceEndIndex > 0 && traceEndIndex < expectedData.length - 1) {
          const lastExpected = expectedData[traceEndIndex];
          const distToLast = Math.sqrt((xLocal - toSvgX(lastExpected.cx))**2 + (yLocal - toSvgY(lastExpected.cy))**2);
          if (distToLast < 60) isContinuing = true;
      }

      if (isContinuing || isStartingFresh) {
          setIsDrawing(true);
          updateTrace(e, isStartingFresh);
      }
    } else if (phase === 'PLOT') {
      const x = (e.clientX - rect.left) * (w / rect.width);
      const y = (e.clientY - rect.top) * (h / rect.height);

      let hitIndex = -1;
      for (let i = 0; i < pointsToSolve.length; i++) {
        if (plottedIndices.has(i)) continue;
        const px = pointsToSolve[i];
        const py = funcDef.calcY(px);
        if (isNaN(py)) continue;
        
        const tx = toSvgX(px);
        const ty = toSvgY(py);
        const dist = Math.sqrt(Math.pow(x - tx, 2) + Math.pow(y - ty, 2));
           
        if (dist <= 40) {
            hitIndex = i;
            break;
        }
      }

      if (hitIndex !== -1) {
         setPlottedIndices(prev => new Set(prev).add(hitIndex));
         onPlotSuccess();
         setMisclick(false);
      } else {
         setMisclick(true);
         setTimeout(() => setMisclick(false), 2500);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if(!rect) return;
    const x = (e.clientX - rect.left) * (w / rect.width);
    const y = (e.clientY - rect.top) * (h / rect.height);

    if (phase === 'PLOT') {
       setHoverPos({ x, y });
    } else if (phase === 'DRAW' && isDrawing) {
       updateTrace(e);
    }
  };

  const handlePointerLeave = () => {
    setHoverPos(null);
    if (phase === 'DRAW' && isDrawing) {
       setIsDrawing(false);
    }
  };

  const handlePointerUp = () => {
    if (phase === 'DRAW' && isDrawing) {
       setIsDrawing(false);
    }
  };

  // Generate grid lines matching an alphabet notebook vibe
  const gridLines = [];
  const noteBookLineColor = "#b3cde0"; 
  const axisLineColor = "#2c3e50"; 

  for(let x = Math.floor(xMin); x <= Math.ceil(xMax); x++) {
      gridLines.push(
        <line 
          key={`gx_${x}`} x1={toSvgX(x)} y1={0} x2={toSvgX(x)} y2={h} 
          stroke={x === 0 ? axisLineColor : noteBookLineColor} 
          strokeWidth={x === 0 ? 2 : 1} 
          strokeDasharray={x === 0 ? "" : "6 6"} 
        />
      );
  }
  for(let y = Math.floor(yMin); y <= Math.ceil(yMax); y++) {
      gridLines.push(
        <line 
          key={`gy_${y}`} x1={0} y1={toSvgY(y)} x2={w} y2={toSvgY(y)} 
          stroke={y === 0 ? axisLineColor : noteBookLineColor} 
          strokeWidth={y === 0 ? 2 : 1} 
          strokeDasharray={y === 0 ? "" : "6 6"} 
        />
      );
  }

  const buildPathStr = (data: typeof expectedData) => {
    let str = "";
    data.forEach((d, i) => {
      const px = toSvgX(d.cx);
      const py = toSvgY(d.cy);
      if (i === 0) { 
        str += `M ${px},${py} `; 
      } else {
        const prev = data[i-1];
        const prevPy = toSvgY(prev.cy);
        // Detect asymptotes (giant vertical jump) to break the line
        if (Math.abs(prevPy - py) > h / 2) {
          str += `M ${px},${py} `;
        } else {
          str += `L ${px},${py} `;
        }
      }
    });
    return str;
  };

  const expectedPathStr = buildPathStr(expectedData);
  const tracedData = expectedData.slice(0, traceEndIndex + 1);
  const tracedPathStr = traceEndIndex > 0 ? buildPathStr(tracedData) : '';

  // Get start point for hint if none plotted
  const firstUnplottedIndex = pointsToSolve.findIndex((_, i) => !plottedIndices.has(i) && !isNaN(funcDef.calcY(pointsToSolve[i])));
  const currentPointX = phase === 'PLOT' && firstUnplottedIndex !== -1 ? pointsToSolve[firstUnplottedIndex] : null;
  const currentPointY = currentPointX !== null ? funcDef.calcY(currentPointX) : null;

  // Calculate robust resume point dynamically to jump asymptotes seamlessly
  const resumeVisibleIdx = useMemo(() => {
     let idx = Math.max(0, traceEndIndex);
     if (traceEndIndex > 0) idx += 1;
     while (idx < expectedData.length && (expectedData[idx].cy < yMin - 1 || expectedData[idx].cy > yMax + 1)) {
         idx++;
     }
     return idx < expectedData.length ? idx : -1;
  }, [traceEndIndex, expectedData, yMin, yMax]);

  const resumePoint = resumeVisibleIdx !== -1 ? expectedData[resumeVisibleIdx] : null;
  const resumeSecondPoint = resumeVisibleIdx !== -1 && resumeVisibleIdx + 1 < expectedData.length ? expectedData[resumeVisibleIdx + 1] : expectedData[resumeVisibleIdx];
  
  let traceAngle = 0;
  if (resumePoint && resumeSecondPoint) {
     traceAngle = Math.atan2(toSvgY(resumeSecondPoint.cy) - toSvgY(resumePoint.cy), toSvgX(resumeSecondPoint.cx) - toSvgX(resumePoint.cx)) * (180 / Math.PI);
  }

  return (
    <div className="relative w-full h-full max-w-[650px] aspect-square mx-auto">
      {misclick && phase === 'PLOT' && (
         <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-red-100 border border-red-300 text-red-700 px-4 py-2 rounded-lg shadow-lg text-sm font-semibold pointer-events-none z-10 whitespace-nowrap animate-in fade-in slide-in-from-top-4">
            {plottedCount === 0 ? "ပြာရောင်အစက်လေးနေရာကို တိတိကျကျ ကလစ်နှိပ်ပါ 🎯" : "မှားနေပါတယ်။ ဇယားထဲက အမှတ်ကို သေချာရှာပြီး နှိပ်ပါ 🎯"}
         </div>
      )}
      <svg 
        ref={svgRef}
        viewBox={`0 0 ${w} ${h}`} 
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        className={`select-none w-full h-full bg-[#fdfbf7] border-2 border-[#d0d0d0] rounded-xl shadow-inner ${phase === 'PLOT' ? 'cursor-none' : (phase === 'DRAW' ? 'cursor-crosshair' : '')}`}
        style={{ touchAction: phase === 'DRAW' || phase === 'PLOT' ? 'none' : 'auto' }}
      >
        {/* Grid */}
        {gridLines}
        
        {/* Axes labels */}
        {funcDef.ticksX.map(x => x !== 0 && <text key={`tx_${x}`} x={toSvgX(x)} y={toSvgY(0) + 20} fontSize="14" fontWeight="600" fill={axisLineColor} textAnchor="middle">{x}</text>)}
        {funcDef.ticksY.map(y => y !== 0 && <text key={`ty_${y}`} x={toSvgX(0) - 10} y={toSvgY(y) + 5} fontSize="14" fontWeight="600" fill={axisLineColor} textAnchor="end">{y}</text>)}
        <text x={toSvgX(0) - 10} y={toSvgY(0) + 20} fontSize="14" fontWeight="600" fill={axisLineColor} textAnchor="end">0</text>

        {/* Tracing Guide Line (Shown only during DRAW phase) */}
        {phase === 'DRAW' && (
          <path d={expectedPathStr} fill="none" stroke="#e0e0e0" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} />
        )}

        {/* Real curve (shown at end) */}
        {phase === 'DONE' && (
          <path d={expectedPathStr} fill="none" stroke="#1a73e8" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" className="animate-[dash_1.5s_ease-out_forwards]" />
        )}

        {/* User drawn line */}
        {tracedPathStr && phase !== 'DONE' && (
          <path d={tracedPathStr} fill="none" stroke="#ff5252" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        )}

        {/* Tracing Resume Indicator - Dynamically pops up if they paused drawing */}
        {phase === 'DRAW' && !isDrawing && resumePoint && (
           <g transform={`translate(${toSvgX(resumePoint.cx)}, ${toSvgY(resumePoint.cy)})`} pointerEvents="none">
               <circle r="16" fill="#ff5252" className="animate-pulse drop-shadow-md" />
               <polygon points="-5,-5 6,0 -5,5" fill="white" transform={`rotate(${traceAngle})`} />
           </g>
        )}

        {/* Plotted points */}
        {pointsToSolve.map((x, i) => {
          if (phase === 'PLOT' && !plottedIndices.has(i)) return null;
          if (phase === 'DONE') return null; // Hide in done phase

          const y = funcDef.calcY(x);
          if (isNaN(y)) return null;
          
          const isDrawPhase = phase === 'DRAW';
          return (
            <circle 
              key={`p_${i}`} 
              cx={toSvgX(x)} 
              cy={toSvgY(y)} 
              r={isDrawPhase ? "4" : "7"} 
              fill={isDrawPhase ? "#333333" : "#d93025"} 
              stroke={isDrawPhase ? "none" : "white"} 
              strokeWidth={isDrawPhase ? 0 : 2} 
              className={isDrawPhase ? "opacity-50" : "opacity-100 shadow-lg"} 
              pointerEvents="none" 
            />
          );
        })}

        {/* Target point indicator (pulse) during PLOT phase - ONLY FIRST UNPLOTTED POINT */}
        {phase === 'PLOT' && plottedIndices.size === 0 && currentPointX !== null && currentPointY !== null && (
           <g pointerEvents="none">
             <circle cx={toSvgX(currentPointX)} cy={toSvgY(currentPointY)} r="12" fill="transparent" stroke="#1a73e8" strokeWidth="2" strokeDasharray="4 4" className="animate-[spin_4s_linear_infinite]" />
             <circle cx={toSvgX(currentPointX)} cy={toSvgY(currentPointY)} r="3" fill="#1a73e8" />
           </g>
        )}

        {/* User's custom cursor for Plotting */}
        {phase === 'PLOT' && hoverPos && (
           <g pointerEvents="none">
             <circle cx={hoverPos.x} cy={hoverPos.y} r="20" fill="rgba(26, 115, 232, 0.1)" stroke="#1a73e8" strokeWidth="1.5" />
             <line x1={hoverPos.x - 20} y1={hoverPos.y} x2={hoverPos.x + 20} y2={hoverPos.y} stroke="#1a73e8" strokeWidth="1" opacity="0.5" />
             <line x1={hoverPos.x} y1={hoverPos.y - 20} x2={hoverPos.x} y2={hoverPos.y + 20} stroke="#1a73e8" strokeWidth="1" opacity="0.5" />
             <circle cx={hoverPos.x} cy={hoverPos.y} r="3" fill="#1a73e8" />
           </g>
        )}
      </svg>
    </div>
  )
}
