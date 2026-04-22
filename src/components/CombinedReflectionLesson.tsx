import React, { useState, useRef } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Navigation, FlipHorizontal, BookOpen, PenTool, RefreshCcw, FlipVertical } from 'lucide-react';

interface Props {
  onBack: () => void;
}

type Phase = 'MENU' | 'CONCEPT' | 'PRACTICE' | 'TEXTBOOK' | 'EXTRA' | 'DONE';

interface Exercise {
  id: number;
  baseFormula: string;
  type: 'X' | 'Y' | 'ORIGIN';
  translatedFormula: string;
  fn: (x: number) => number;
  point: [number, number];
}

const practiceExercises: Exercise[] = [
  { id: 1, baseFormula: 'y = x² + 2', type: 'X', translatedFormula: 'y = -(x² + 2)', fn: (x) => x*x+2, point: [2, 6] },
  { id: 2, baseFormula: 'y = |x - 1|', type: 'Y', translatedFormula: 'y = |-x - 1|', fn: (x) => Math.abs(x-1), point: [3, 2] },
  { id: 3, baseFormula: 'y = √x + 1', type: 'ORIGIN', translatedFormula: 'y = -((-x) + 1)', fn: (x) => x>=0 ? Math.sqrt(x)+1 : NaN, point: [4, 3] },
  { id: 4, baseFormula: 'y = 2x + 1', type: 'X', translatedFormula: 'y = -(2x + 1)', fn: (x) => 2*x+1, point: [1, 3] },
  { id: 5, baseFormula: 'y = 1/x', type: 'ORIGIN', translatedFormula: 'y = -1/(-x) = 1/x', fn: (x) => x!==0 ? 1/x : NaN, point: [2, 0.5] },
];

const generatePath = (f: (x: number) => number, scaleX = 15, scaleY = 15, cx = 150, cy = 150) => {
  let d = "";
  let first = true;
  for (let i = 0; i <= 200; i++) {
    let x = -15 + (i * 0.15);
    let y = f(x);
    if (isNaN(y) || !isFinite(y) || y < -100 || y > 100) {
      first = true;
      continue;
    }
    const px = cx + x * scaleX;
    const py = cy - y * scaleY;
    if (first) {
      d += `M ${px},${py} `;
      first = false;
    } else {
       d += `L ${px},${py} `;
    }
  }
  return d;
};

// Extracted reusable grid rendering with numbered axes
const GridWithAxes = ({ scale = 15, cx = 150, cy = 150, size = 300, maxUnits = 10, skipText = false }) => {
    let elements = [];
    for(let i = -maxUnits; i <= maxUnits; i++) {
        const mx = cx + i * scale;
        const my = cy - i * scale;
        
        if (mx >= 0 && mx <= size) {
           elements.push(<line key={`v${i}`} x1={mx} y1={0} x2={mx} y2={size} stroke={i === 0 ? "#94a3b8" : "#f1f5f9"} strokeWidth={i === 0 ? 3 : 1.5} />);
        }
        if (my >= 0 && my <= size) {
           elements.push(<line key={`h${i}`} x1={0} y1={my} x2={size} y2={my} stroke={i === 0 ? "#94a3b8" : "#f1f5f9"} strokeWidth={i === 0 ? 3 : 1.5} />);
        }

        if (!skipText && i !== 0) {
            elements.push(<text key={`tx${i}`} x={mx} y={cy + (i % 2 === 0 ? 16 : 10)} fontSize={i % 2 === 0 ? "11" : "9"} fill={i % 2 === 0 ? "#64748b" : "#94a3b8"} textAnchor="middle" fontWeight={i % 2 === 0 ? "bold" : "normal"}>{i}</text>);
            elements.push(<text key={`ty${i}`} x={cx - (i % 2 === 0 ? 8 : 4)} y={my + 4} fontSize={i % 2 === 0 ? "11" : "9"} fill={i % 2 === 0 ? "#64748b" : "#94a3b8"} textAnchor="end" fontWeight={i % 2 === 0 ? "bold" : "normal"}>{i}</text>);
        }
    }
    return <>{elements}</>;
};

const ReflectionsExtraChallenge = ({ onComplete }: { onComplete: () => void }) => {
    const [step, setStep] = useState(0); 
    // 0: input Orig, 1: plot Orig, 2: draw Orig
    // 3: input X, 4: plot X, 5: draw X
    // 6: input Y, 7: plot Y, 8: draw Y
    // 9: input OrigRef, 10: plot OrigRef, 11: draw OrigRef
    const [isFullscreen, setIsFullscreen] = useState(false);
    
    // Rows to hold inputs
    const [origRows, setOrigRows] = useState([{bx:'', by:'', tx:'', ty:'', status:'IDLE', errorMsg: ''}, {bx:'', by:'', tx:'', ty:'', status:'IDLE', errorMsg: ''}, {bx:'', by:'', tx:'', ty:'', status:'IDLE', errorMsg: ''}]);
    const [xRows, setXRows] = useState([{x:'', y:'', status:'IDLE'}, {x:'', y:'', status:'IDLE'}, {x:'', y:'', status:'IDLE'}]);
    const [yRows, setYRows] = useState([{x:'', y:'', status:'IDLE'}, {x:'', y:'', status:'IDLE'}, {x:'', y:'', status:'IDLE'}]);
    const [originRows, setOriginRows] = useState([{x:'', y:'', status:'IDLE'}, {x:'', y:'', status:'IDLE'}, {x:'', y:'', status:'IDLE'}]);
    
    const [plottedPoints, setPlottedPoints] = useState<{[key:string]: [number,number][]}>({
        base: [], orig: [], x: [], y: [], origin: []
    });
    const [paths, setPaths] = useState<{[key:string]: [number,number][]}>({
        base: [], orig: [], x: [], y: [], origin: []
    });

    const [activeDrawPath, setActiveDrawPath] = useState<[number,number][]>([]);
    const [isDrawing, setIsDrawing] = useState(false);
    
    const svgRef = useRef<SVGSVGElement>(null);
    const fullSvgRef = useRef<SVGSVGElement>(null);

    const checkPoint = (bx: number, by: number, tgtX: number, tgtY: number, setRowsState: any, rows: any, index: number, advanceStep: number, expectXFn: (x:number)=>number, expectYFn: (y:number)=>number) => {
        const nr = [...rows];
        if (isNaN(bx) || isNaN(by)) {
            nr[index].status = 'ERROR';
        } else if (tgtX !== expectXFn(bx) || tgtY !== expectYFn(by)) {
            nr[index].status = 'ERROR';
        } else {
            nr[index].status = 'CORRECT';
        }
        setRowsState(nr);
        if (nr.filter(r => r.status === 'CORRECT').length === 3) setStep(advanceStep);
    }

    const handleOrigCheck = (idx: number) => {
        const row = origRows[idx];
        const bx = parseFloat(row.bx); const by = parseFloat(row.by);
        const tx = parseFloat(row.tx); const ty = parseFloat(row.ty);
        const nr = [...origRows];
        
        let errorMsg = '';
        if (isNaN(bx) || isNaN(by) || isNaN(tx) || isNaN(ty)) {
            errorMsg = 'ဂဏန်းအားလုံးပြည့်စုံအောင်ထည့်ပါ။';
        } else if (bx < 0 || Math.abs(Math.sqrt(bx) - by) > 0.01) {
            errorMsg = 'Base Point အမှတ်မှားနေပါတယ်။ (ဥပမာ x=4, y=2)';
        } else if (tx !== bx + 3 || ty !== by + 2) {
            errorMsg = 'New Point အမှတ်မှားနေပါတယ်။ (x+3, y+2) ဖြစ်ရပါမယ်။';
        }

        if (errorMsg) {
            nr[idx].status = 'ERROR';
            nr[idx].errorMsg = errorMsg;
        } else {
            nr[idx].status = 'CORRECT';
            nr[idx].errorMsg = '';
        }
        setOrigRows(nr);
        if (nr.filter(r => r.status === 'CORRECT').length === 3) setStep(1);
    }

    const getBasePoints = () => origRows.filter(r => r.status === 'CORRECT').map(r => [parseFloat(r.bx), parseFloat(r.by)]);
    const getOrigPoints = () => origRows.filter(r => r.status === 'CORRECT').map(r => [parseFloat(r.tx), parseFloat(r.ty)]);

    const handleMapClick = (x: number, y: number) => {
        const plotType = step === 1 ? 'base' : step === 3 ? 'orig' : step === 6 ? 'x' : step === 9 ? 'y' : step === 12 ? 'origin' : null;
        if (!plotType) return;
        
        let targets: [number,number][] = [];
        if (plotType === 'base') targets = getBasePoints() as [number,number][];
        if (plotType === 'orig') targets = getOrigPoints() as [number,number][];
        if (plotType === 'x') targets = getOrigPoints().map(p => [p[0], -p[1]]) as [number,number][];
        if (plotType === 'y') targets = getOrigPoints().map(p => [-p[0], p[1]]) as [number,number][];
        if (plotType === 'origin') targets = getOrigPoints().map(p => [-p[0], -p[1]]) as [number,number][];

        const matched = targets.find(tp => Math.abs(x - tp[0]) <= 0.5 && Math.abs(y - tp[1]) <= 0.5);
        if (matched && !plottedPoints[plotType].some(pp => pp[0] === matched[0] && pp[1] === matched[1])) {
            const newArray = [...plottedPoints[plotType], matched as [number,number]];
            setPlottedPoints(prev => ({ ...prev, [plotType]: newArray}));
            if (newArray.length === 3) setStep(step + 1);
        }
    };

    const handlePointerDown = () => {
        if ([2, 4, 7, 10, 13].includes(step)) {
            setIsDrawing(true);
            setActiveDrawPath([]);
        }
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (isDrawing) {
            const refToUse = isFullscreen ? fullSvgRef : svgRef;
            if (refToUse.current) {
                const pt = refToUse.current.createSVGPoint();
                pt.x = e.clientX; pt.y = e.clientY;
                const loc = pt.matrixTransform(refToUse.current.getScreenCTM()?.inverse());
                const mx = (loc.x - 200) / 16;
                const my = (200 - loc.y) / 16;
                setActiveDrawPath(prev => [...prev, [mx, my]]);
            }
        }
    };

    const handlePointerUp = () => {
        if (isDrawing) {
           setIsDrawing(false);
           if (activeDrawPath.length > 10) {
               const plotType = step === 2 ? 'base' : step === 4 ? 'orig' : step === 7 ? 'x' : step === 10 ? 'y' : step === 13 ? 'origin' : null;
               if (plotType) {
                   setPaths(prev => ({...prev, [plotType]: activeDrawPath}));
                   if (step === 13) {
                       setTimeout(() => { setIsFullscreen(false); onComplete(); }, 1000);
                   } else {
                       setStep(step + 1);
                   }
               }
           }
           setActiveDrawPath([]);
        }
    };

    const mapX = (x: number) => 200 + x * 16;
    const mapY = (y: number) => 200 - y * 16;

    const renderSVGGraph = (isFull: boolean) => {
        const currentRef = isFull ? fullSvgRef : svgRef;
        return (
            <svg 
                ref={currentRef} width="100%" height="100%" viewBox="0 0 400 400" 
                className={`bg-white rounded-xl shadow-sm border-2 ${[1,4,7,10].includes(step) ? 'border-emerald-400' : 'border-gray-200'} cursor-crosshair touch-none ${isFull ? 'h-full w-full max-h-[75vh]' : 'aspect-square max-w-[400px]'}`}
                onClick={(e) => {
                    if (!currentRef.current) return;
                    const pt = currentRef.current.createSVGPoint();
                    pt.x = e.clientX; pt.y = e.clientY;
                    const loc = pt.matrixTransform(currentRef.current.getScreenCTM()?.inverse());
                    handleMapClick(Math.round((loc.x - 200) / 16), Math.round((200 - loc.y) / 16));
                }}
                onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp}
            >
                <GridWithAxes scale={16} cx={200} cy={200} size={400} maxUnits={12} />

                {/* Plotting and Paths */}
                {['base', 'orig', 'x', 'y', 'origin'].map(type => {
                    const color = type==='base'?'#a8a29e' : type==='orig'?'#f59e0b' : type==='x'?'#3b82f6' : type==='y'?'#ec4899' : '#10b981';
                    return (
                        <g key={type}>
                            {paths[type].length > 0 && (
                                <path d={`M ${paths[type].map(p => `${mapX(p[0])},${mapY(p[1])}`).join(' L ')}`}
                                      fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                            )}
                            {plottedPoints[type].map((p, i) => (
                                <g key={`${type}-${i}`} className="animate-in zoom-in">
                                   <circle cx={mapX(p[0])} cy={mapY(p[1])} r={9} fill={color} stroke="white" strokeWidth="2" />
                                   <text x={mapX(p[0])+10} y={mapY(p[1])-10} fontSize="18" fill={color} fontWeight="bold">({p[0]}, {p[1]})</text>
                                </g>
                            ))}
                        </g>
                    )
                })}

                {/* Active Drawing Path */}
                {activeDrawPath.length > 0 && (
                    <path d={`M ${activeDrawPath.map(p => `${mapX(p[0])},${mapY(p[1])}`).join(' L ')}`}
                        fill="none" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                )}
            </svg>
        );
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-200">
           <div className="flex items-center gap-3 mb-4 border-b pb-4">
              <BookOpen className="text-blue-600" size={28} />
              <h3 className="text-2xl font-bold text-gray-900">Extra Exercise: Combined Reflection</h3>
           </div>
           
           <p className="text-gray-700 mb-6 bg-blue-50 p-4 rounded-xl border border-blue-100">
              For the graph of <strong className="font-mono text-blue-700 text-xl font-bold ml-2">y = √(x - 3) + 2</strong>, draw its reflections on the x-axis, y-axis, and origin.
           </p>

           <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                 {/* Step 1: Base */}
                 <div className={`p-4 rounded-xl border-2 transition-colors ${step < 5 ? 'border-amber-400 bg-amber-50/50' : 'border-gray-200 opacity-60'}`}>
                    <h4 className="font-bold text-amber-600 text-lg mb-2">1. Original: y = √(x-3) + 2</h4>
                    <p className="text-sm text-amber-700 mb-3">Base points (y = √x) ကိုရှာပြီး Original Equation (x+3, y+2) အတွက် ပြောင်းလဲသွားတဲ့ အမှတ်တွေကို တွက်ပါ။</p>
                    {origRows.map((r, i) => (
                        <div key={i} className="flex flex-col mb-3 relative">
                           <div className="flex gap-2 items-center">
                               <input type="number" placeholder="Base x" className={`w-16 h-10 border rounded text-center ${r.status === 'ERROR' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300'}`} value={r.bx} onChange={e=>{let nr=[...origRows]; nr[i].bx=e.target.value; nr[i].status='IDLE'; setOrigRows(nr)}} onKeyDown={e => { if (e.key === 'Enter') handleOrigCheck(i); }} disabled={r.status==='CORRECT'|| step>=5}/>
                               <input type="number" placeholder="Base y" className={`w-16 h-10 border rounded text-center ${r.status === 'ERROR' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300'}`} value={r.by} onChange={e=>{let nr=[...origRows]; nr[i].by=e.target.value; nr[i].status='IDLE'; setOrigRows(nr)}} onKeyDown={e => { if (e.key === 'Enter') handleOrigCheck(i); }} disabled={r.status==='CORRECT'|| step>=5}/>
                               <span className="font-bold mx-2">→</span>
                               <input type="number" placeholder="New x" className={`w-16 h-10 border rounded text-center ${r.status === 'ERROR' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300'}`} value={r.tx} onChange={e=>{let nr=[...origRows]; nr[i].tx=e.target.value; nr[i].status='IDLE'; setOrigRows(nr)}} onKeyDown={e => { if (e.key === 'Enter') handleOrigCheck(i); }} disabled={r.status==='CORRECT'|| step>=5}/>
                               <input type="number" placeholder="New y" className={`w-16 h-10 border rounded text-center ${r.status === 'ERROR' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300'}`} value={r.ty} onChange={e=>{let nr=[...origRows]; nr[i].ty=e.target.value; nr[i].status='IDLE'; setOrigRows(nr)}} onKeyDown={e => { if (e.key === 'Enter') handleOrigCheck(i); }} disabled={r.status==='CORRECT'|| step>=5}/>
                               {r.status!=='CORRECT' ? <button onClick={()=>handleOrigCheck(i)} className="bg-amber-100 text-amber-700 px-3 py-1 rounded">Check</button> : <CheckCircle2 className="text-amber-500"/>}
                           </div>
                           {r.status === 'ERROR' && <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded mt-1">{r.errorMsg}</span>}
                        </div>
                    ))}
                    {step===1 && <p className="text-sm font-bold text-amber-600 mt-2">Plot the 3 Base points (y = √x) on graph!</p>}
                    {step===2 && <p className="text-sm font-bold text-amber-600 mt-2">Draw the curve connecting Base points!</p>}
                    {step===3 && <p className="text-sm font-bold text-amber-600 mt-2">Plot the 3 Original points (y = √(x-3)+2) on graph!</p>}
                    {step===4 && <p className="text-sm font-bold text-amber-600 mt-2">Draw the curve connecting Original points!</p>}
                 </div>

                 {/* Step 2: X-axis */}
                 {step >= 5 && (
                    <div className={`p-4 rounded-xl border-2 transition-colors ${step >= 5 && step < 8 ? 'border-blue-400 bg-blue-50/50' : 'border-gray-200 opacity-60'}`}>
                       <h4 className="font-bold text-blue-600 text-lg mb-2">2. Reflect on x-axis: (x, -y)</h4>
                       {xRows.map((r, i) => (
                           <div key={i} className="flex flex-col mb-2 relative">
                               <div className="flex gap-2 items-center">
                                  <input type="number" placeholder="x" className={`w-16 h-10 border rounded text-center ${r.status === 'ERROR' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300'}`} value={r.x} onChange={e=>{let nr=[...xRows]; nr[i].x=e.target.value; nr[i].status='IDLE'; setXRows(nr)}} onKeyDown={e => { if (e.key === 'Enter' && r.x && r.y && r.status !== 'CORRECT') checkPoint(parseFloat(origRows[i].tx), parseFloat(origRows[i].ty), parseFloat(r.x), parseFloat(r.y), setXRows, xRows, i, 6, (x)=>x, (y)=>-y); }} disabled={r.status==='CORRECT'|| step>=8}/>,
                                  <input type="number" placeholder="y" className={`w-16 h-10 border rounded text-center ${r.status === 'ERROR' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300'}`} value={r.y} onChange={e=>{let nr=[...xRows]; nr[i].y=e.target.value; nr[i].status='IDLE'; setXRows(nr)}} onKeyDown={e => { if (e.key === 'Enter' && r.x && r.y && r.status !== 'CORRECT') checkPoint(parseFloat(origRows[i].tx), parseFloat(origRows[i].ty), parseFloat(r.x), parseFloat(r.y), setXRows, xRows, i, 6, (x)=>x, (y)=>-y); }} disabled={r.status==='CORRECT'|| step>=8}/>
                                  {r.status!=='CORRECT' ? <button onClick={()=>checkPoint(parseFloat(origRows[i].tx), parseFloat(origRows[i].ty), parseFloat(r.x), parseFloat(r.y), setXRows, xRows, i, 6, (x)=>x, (y)=>-y)} className="bg-blue-100 text-blue-700 px-3 py-1 rounded">Check</button> : <CheckCircle2 className="text-blue-500"/>}
                                  {r.status === 'ERROR' && <span className="absolute left-[200px] text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded">အဖြေမှားနေပါတယ်!</span>}
                               </div>
                           </div>
                       ))}
                       {step===6 && <p className="text-sm font-bold text-blue-600 mt-2">Plot the 3 points on graph!</p>}
                       {step===7 && <p className="text-sm font-bold text-blue-600 mt-2">Draw the curve connecting them!</p>}
                    </div>
                 )}

                 {/* Step 3: Y-axis */}
                 {step >= 8 && (
                    <div className={`p-4 rounded-xl border-2 transition-colors ${step >= 8 && step < 11 ? 'border-pink-400 bg-pink-50/50' : 'border-gray-200 opacity-60'}`}>
                       <h4 className="font-bold text-pink-600 text-lg mb-2">3. Reflect on y-axis: (-x, y)</h4>
                       {yRows.map((r, i) => (
                           <div key={i} className="flex flex-col mb-2 relative">
                               <div className="flex gap-2 items-center">
                                  <input type="number" placeholder="x" className={`w-16 h-10 border rounded text-center ${r.status === 'ERROR' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300'}`} value={r.x} onChange={e=>{let nr=[...yRows]; nr[i].x=e.target.value; nr[i].status='IDLE'; setYRows(nr)}} onKeyDown={e => { if (e.key === 'Enter' && r.x && r.y && r.status !== 'CORRECT') checkPoint(parseFloat(origRows[i].tx), parseFloat(origRows[i].ty), parseFloat(r.x), parseFloat(r.y), setYRows, yRows, i, 9, (x)=>-x, (y)=>y); }} disabled={r.status==='CORRECT'|| step>=11}/>,
                                  <input type="number" placeholder="y" className={`w-16 h-10 border rounded text-center ${r.status === 'ERROR' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300'}`} value={r.y} onChange={e=>{let nr=[...yRows]; nr[i].y=e.target.value; nr[i].status='IDLE'; setYRows(nr)}} onKeyDown={e => { if (e.key === 'Enter' && r.x && r.y && r.status !== 'CORRECT') checkPoint(parseFloat(origRows[i].tx), parseFloat(origRows[i].ty), parseFloat(r.x), parseFloat(r.y), setYRows, yRows, i, 9, (x)=>-x, (y)=>y); }} disabled={r.status==='CORRECT'|| step>=11}/>
                                  {r.status!=='CORRECT' ? <button onClick={()=>checkPoint(parseFloat(origRows[i].tx), parseFloat(origRows[i].ty), parseFloat(r.x), parseFloat(r.y), setYRows, yRows, i, 9, (x)=>-x, (y)=>y)} className="bg-pink-100 text-pink-700 px-3 py-1 rounded">Check</button> : <CheckCircle2 className="text-pink-500"/>}
                                  {r.status === 'ERROR' && <span className="absolute left-[200px] text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded">အဖြေမှားနေပါတယ်!</span>}
                               </div>
                           </div>
                       ))}
                       {step===9 && <p className="text-sm font-bold text-pink-600 mt-2">Plot the 3 points on graph!</p>}
                       {step===10 && <p className="text-sm font-bold text-pink-600 mt-2">Draw the curve connecting them!</p>}
                    </div>
                 )}

                 {/* Step 4: Origin */}
                 {step >= 11 && (
                    <div className={`p-4 rounded-xl border-2 transition-colors ${step >= 11 ? 'border-emerald-400 bg-emerald-50/50' : 'border-gray-200 opacity-60'}`}>
                       <h4 className="font-bold text-emerald-600 text-lg mb-2">4. Reflect on origin: (-x, -y)</h4>
                       {originRows.map((r, i) => (
                           <div key={i} className="flex flex-col mb-2 relative">
                               <div className="flex gap-2 items-center">
                                  <input type="number" placeholder="x" className={`w-16 h-10 border rounded text-center ${r.status === 'ERROR' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300'}`} value={r.x} onChange={e=>{let nr=[...originRows]; nr[i].x=e.target.value; nr[i].status='IDLE'; setOriginRows(nr)}} onKeyDown={e => { if (e.key === 'Enter' && r.x && r.y && r.status !== 'CORRECT') checkPoint(parseFloat(origRows[i].tx), parseFloat(origRows[i].ty), parseFloat(r.x), parseFloat(r.y), setOriginRows, originRows, i, 12, (x)=>-x, (y)=>-y); }} disabled={r.status==='CORRECT'}/>,
                                  <input type="number" placeholder="y" className={`w-16 h-10 border rounded text-center ${r.status === 'ERROR' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300'}`} value={r.y} onChange={e=>{let nr=[...originRows]; nr[i].y=e.target.value; nr[i].status='IDLE'; setOriginRows(nr)}} onKeyDown={e => { if (e.key === 'Enter' && r.x && r.y && r.status !== 'CORRECT') checkPoint(parseFloat(origRows[i].tx), parseFloat(origRows[i].ty), parseFloat(r.x), parseFloat(r.y), setOriginRows, originRows, i, 12, (x)=>-x, (y)=>-y); }} disabled={r.status==='CORRECT'}/>
                                  {r.status!=='CORRECT' ? <button onClick={()=>checkPoint(parseFloat(origRows[i].tx), parseFloat(origRows[i].ty), parseFloat(r.x), parseFloat(r.y), setOriginRows, originRows, i, 12, (x)=>-x, (y)=>-y)} className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded">Check</button> : <CheckCircle2 className="text-emerald-500"/>}
                                  {r.status === 'ERROR' && <span className="absolute left-[200px] text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded">အဖြေမှားနေပါတယ်!</span>}
                               </div>
                           </div>
                       ))}
                       {step===12 && <p className="text-sm font-bold text-emerald-600 mt-2">Plot the 3 points on graph!</p>}
                       {step===13 && <p className="text-sm font-bold text-emerald-600 mt-2">Draw the curve connecting them!</p>}
                    </div>
                 )}
              </div>

              <div className="flex flex-col items-center select-none relative group">
                 {!isFullscreen && (
                     <button onClick={() => setIsFullscreen(true)} className="absolute top-2 right-2 bg-white/90 shadow-sm border border-gray-200 px-3 py-2 rounded-lg text-sm font-bold text-[#1a73e8] z-10 hover:bg-blue-50">
                       Fullscreen
                     </button>
                 )}
                 <div className="w-full relative">{renderSVGGraph(false)}</div>
              </div>
           </div>

           {isFullscreen && (
              <div className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm p-4 md:p-8 flex items-center justify-center animate-in fade-in">
                 <div className="bg-white rounded-3xl shadow-2xl w-full h-full max-w-5xl flex flex-col overflow-hidden relative">
                    <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50 border-gray-200">
                       <h3 className="font-bold text-xl text-gray-800">Advanced Plotting & Drawing</h3>
                       <button onClick={() => setIsFullscreen(false)} className="px-6 py-3 bg-gray-800 hover:bg-gray-900 text-white rounded-xl font-bold shadow-sm">Close Fullscreen</button>
                    </div>
                    <div className="flex-1 p-6 flex justify-center items-center bg-slate-50 overflow-hidden relative select-none touch-none">
                        {renderSVGGraph(true)}
                    </div>
                 </div>
              </div>
           )}
        </div>
    );
};


const ReflectionsTextbookChallenge = ({ onComplete }: { onComplete: () => void }) => {
    // We break the process \sqrt{x} -> \sqrt{x-3}+2 -> -\sqrt{x-3}-2
    const [step, setStep] = useState(1);
    
    const [t1Eq, setT1Eq] = useState('');
    const [t1Px, setT1Px] = useState('');
    const [t1Py, setT1Py] = useState('');
    const [t1Rows, setT1Rows] = useState([{x:'', y:'', status:'IDLE'}, {x:'', y:'', status:'IDLE'}, {x:'', y:'', status:'IDLE'}]);
    const [t1Status, setT1Status] = useState('IDLE');

    const [t2Eq, setT2Eq] = useState('');
    const [t2Px, setT2Px] = useState('');
    const [t2Py, setT2Py] = useState('');
    const [t2Rows, setT2Rows] = useState([{x:'', y:'', status:'IDLE'}, {x:'', y:'', status:'IDLE'}, {x:'', y:'', status:'IDLE'}]);
    const [t2Status, setT2Status] = useState('IDLE');

    const basePts = [[0,0], [1,1], [4,2]];
    const transPts = [[3,2], [4,3], [7,4]];
    const reflPts = [[3,-2], [4,-3], [7,-4]];

    const checkT1 = () => {
        let isCorrect = true;
        const eqStr = t1Eq.replace(/\s+/g, '').toLowerCase();
        const validT1 = ['√(x-3)+2', '\\sqrt(x-3)+2', '\\sqrt{x-3}+2', 'sqrt(x-3)+2', 'sqrt{x-3}+2'];
        if (!validT1.includes(eqStr)) isCorrect = false;
        
        if (t1Px.replace(/\s+/g,'').toLowerCase() !== 'x+3') isCorrect = false;
        if (t1Py.replace(/\s+/g,'').toLowerCase() !== 'y+2') isCorrect = false;

        const nr = [...t1Rows];
        for(let i=0; i<3; i++) {
           const px = parseFloat(nr[i].x);
           const py = parseFloat(nr[i].y);
           if (px !== transPts[i][0] || py !== transPts[i][1]) {
               nr[i].status = 'ERROR';
               isCorrect = false;
           } else {
               nr[i].status = 'CORRECT';
           }
        }
        setT1Rows(nr);

        if (isCorrect) {
            setT1Status('CORRECT');
            setStep(2);
        } else {
            setT1Status('ERROR');
        }
    };

    const checkT2 = () => {
        let isCorrect = true;
        const eqStr = t2Eq.replace(/\s+/g, '').toLowerCase();
        const validT2 = [
            '-√(x-3)-2', '-\\sqrt(x-3)-2', '-\\sqrt{x-3}-2', '-sqrt(x-3)-2', '-sqrt{x-3}-2',
            '-(√(x-3)+2)', '-(\\sqrt(x-3)+2)', '-(\\sqrt{x-3}+2)', '-(sqrt(x-3)+2)', '-(sqrt{x-3}+2)'
        ];
        if (!validT2.includes(eqStr)) isCorrect = false;
        
        if (t2Px.replace(/\s+/g,'').toLowerCase() !== 'x') isCorrect = false;
        // x can also be written as x+3 if starting from base, but here starting from translated point (x,y), reflection on x-axis is just (x,-y).
        // Wait, what does the user expect? 
        // If "Points: (x, y) -> (x+3, y+2)", then for reflection on x-axis: "(x, y) -> (x, -y)"
        if (t2Py.replace(/\s+/g,'').toLowerCase() !== '-y') isCorrect = false;

        const nr = [...t2Rows];
        for(let i=0; i<3; i++) {
           const px = parseFloat(nr[i].x);
           const py = parseFloat(nr[i].y);
           if (px !== reflPts[i][0] || py !== reflPts[i][1]) {
               nr[i].status = 'ERROR';
               isCorrect = false;
           } else {
               nr[i].status = 'CORRECT';
           }
        }
        setT2Rows(nr);

        if (isCorrect) {
            setT2Status('CORRECT');
            setTimeout(() => onComplete(), 1500);
        } else {
            setT2Status('ERROR');
        }
    }

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-200">
           <div className="flex items-center gap-3 mb-4 border-b pb-4">
              <BookOpen className="text-blue-600" size={28} />
              <h3 className="text-2xl font-bold text-gray-900">Textbook Exercise: Step-by-Step Transformations</h3>
           </div>
           
           <p className="text-gray-700 mb-6 bg-blue-50 p-4 rounded-xl border border-blue-100">
              အောက်ပါလွတ်နေသောနေရာများတွင် Graph ပြောင်းလဲသွားပုံ အဆင့်ဆင့် (Transformation equations) နှင့် အမှတ်များ ပြောင်းလဲသွားပုံတို့ကို ဖြည့်သွင်းပါ။<br/>
              မိုရင်း Base function ကို <strong className="font-mono text-blue-700 font-bold ml-1">y = √(x)</strong> ဟုသတ်မှတ်ထားသည်။<br/>
              <span className="text-sm mt-2 block">(မှတ်ချက်။ Square root အတွက် <code>sqrt(x-3)+2</code> ဟု ရိုက်ထည့်နိုင်ပါသည်၊ သို့မဟုတ် ဘေးမှ <b>√</b> ခလုတ်ကို နှိပ်ပါ။)</span>
           </p>

           <div className="space-y-8">
              {/* Step 1 */}
              <div className={`p-5 rounded-xl border-2 ${t1Status === 'CORRECT' ? 'border-green-400 bg-green-50' : 'border-blue-400 bg-blue-50/30'}`}>
                 <h4 className="font-bold text-blue-800 text-lg mb-4">အဆင့် ၁: Translation ရွှေ့ခြင်း (h=3, k=2)</h4>
                 
                 <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">ညီမျှခြင်း (Equation): <span className="font-normal text-gray-500">f(x-3)+2</span></label>
                            <div className="flex items-center gap-2">
                                <span className="text-lg">y = </span>
                                <div className="flex w-full gap-1">
                                  <input type="text" className="border border-gray-300 rounded px-3 py-2 w-full font-mono" placeholder="√(x-3)+2" value={t1Eq} onChange={e => setT1Eq(e.target.value)} disabled={t1Status==='CORRECT'} />
                                  <button onClick={() => setT1Eq(p => p + '√')} disabled={t1Status==='CORRECT'} className="px-3 py-2 bg-blue-100 text-blue-800 font-bold rounded border border-blue-200 hover:bg-blue-200 disabled:opacity-50">√</button>
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">အမှတ်ပြောင်းလဲပုံ (Point Mapping): <span className="font-normal text-gray-500">(x, y) &rarr; (x+h, y+k)</span></label>
                            <div className="flex items-center gap-2">
                                <span className="text-lg">(x, y) &rarr; ( </span>
                                <input type="text" className="border border-gray-300 rounded px-2 py-2 w-20 text-center font-mono" placeholder="x+3" value={t1Px} onChange={e => setT1Px(e.target.value)} disabled={t1Status==='CORRECT'} />
                                <span className="text-lg">,</span>
                                <input type="text" className="border border-gray-300 rounded px-2 py-2 w-20 text-center font-mono" placeholder="y+2" value={t1Py} onChange={e => setT1Py(e.target.value)} disabled={t1Status==='CORRECT'} />
                                <span className="text-lg"> )</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">အမှတ်များရှာပါ (Evaluate Points):</label>
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-blue-100 text-blue-800">
                                    <th className="py-2 px-2 rounded-tl">Base (x)</th>
                                    <th className="py-2 px-2">Base (y)</th>
                                    <th className="py-2 px-2">New (x)</th>
                                    <th className="py-2 px-2 rounded-tr">New (y)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {basePts.map((pt, i) => (
                                    <tr key={i} className="border-b border-blue-100">
                                        <td className="text-center py-2">{pt[0]}</td>
                                        <td className="text-center py-2">{pt[1]}</td>
                                        <td className="text-center py-1"><input type="number" className={`w-16 border rounded text-center py-1 ${t1Rows[i].status === 'ERROR' ? 'border-red-500 bg-red-50' : 'border-gray-300'}`} value={t1Rows[i].x} onChange={e=>{let nr=[...t1Rows]; nr[i].x=e.target.value; setT1Rows(nr)}} disabled={t1Status==='CORRECT'} /></td>
                                        <td className="text-center py-1"><input type="number" className={`w-16 border rounded text-center py-1 ${t1Rows[i].status === 'ERROR' ? 'border-red-500 bg-red-50' : 'border-gray-300'}`} value={t1Rows[i].y} onChange={e=>{let nr=[...t1Rows]; nr[i].y=e.target.value; setT1Rows(nr)}} disabled={t1Status==='CORRECT'} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                 </div>
                 {t1Status !== 'CORRECT' && (
                     <div className="mt-4 flex justify-end">
                         <button onClick={checkT1} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700">Check Step 1</button>
                     </div>
                 )}
                 {t1Status === 'ERROR' && <p className="text-red-500 text-sm mt-2 text-right font-bold">Please check your equations and points!</p>}
              </div>

              {/* Step 2 */}
              {step >= 2 && (
                 <div className={`p-5 rounded-xl border-2 animate-in fade-in slide-in-from-top-4 ${t2Status === 'CORRECT' ? 'border-green-400 bg-green-50' : 'border-pink-400 bg-pink-50/30'}`}>
                    <h4 className="font-bold text-pink-800 text-lg mb-4">အဆင့် ၂: x-axis ပေါ်တွင် Reflection လုပ်ခြင်း</h4>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">ညီမျှခြင်း (Equation): <span className="font-normal text-gray-500">-f(x-3)-2</span></label>
                                <div className="flex items-center gap-2">
                                    <span className="text-lg">y = </span>
                                    <div className="flex w-full gap-1">
                                      <input type="text" className="border border-gray-300 rounded px-3 py-2 w-full font-mono" placeholder="-√(x-3)-2" value={t2Eq} onChange={e => setT2Eq(e.target.value)} disabled={t2Status==='CORRECT'} />
                                      <button onClick={() => setT2Eq(p => p + '√')} disabled={t2Status==='CORRECT'} className="px-3 py-2 bg-pink-100 text-pink-800 font-bold rounded border border-pink-200 hover:bg-pink-200 disabled:opacity-50">√</button>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">အမှတ်ပြောင်းလဲပုံ (Point Mapping): <span className="font-normal text-gray-500">(x, y) &rarr; (x, -y)</span></label>
                                <div className="flex items-center gap-2">
                                    <span className="text-lg">(x, y) &rarr; ( </span>
                                    <input type="text" className="border border-gray-300 rounded px-2 py-2 w-20 text-center font-mono" placeholder="x" value={t2Px} onChange={e => setT2Px(e.target.value)} disabled={t2Status==='CORRECT'} />
                                    <span className="text-lg">,</span>
                                    <input type="text" className="border border-gray-300 rounded px-2 py-2 w-20 text-center font-mono" placeholder="-y" value={t2Py} onChange={e => setT2Py(e.target.value)} disabled={t2Status==='CORRECT'} />
                                    <span className="text-lg"> )</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">အဆင့် ၁ မှ ရလာသော အမှတ်များဖြင့် ဆက်ရှာပါ:</label>
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-pink-100 text-pink-800">
                                        <th className="py-2 px-2 rounded-tl">Prev (x)</th>
                                        <th className="py-2 px-2">Prev (y)</th>
                                        <th className="py-2 px-2">New (x)</th>
                                        <th className="py-2 px-2 rounded-tr">New (y)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transPts.map((pt, i) => (
                                        <tr key={i} className="border-b border-pink-100">
                                            <td className="text-center py-2">{pt[0]}</td>
                                            <td className="text-center py-2">{pt[1]}</td>
                                            <td className="text-center py-1"><input type="number" className={`w-16 border rounded text-center py-1 ${t2Rows[i].status === 'ERROR' ? 'border-red-500 bg-red-50' : 'border-gray-300'}`} value={t2Rows[i].x} onChange={e=>{let nr=[...t2Rows]; nr[i].x=e.target.value; setT2Rows(nr)}} disabled={t2Status==='CORRECT'} /></td>
                                            <td className="text-center py-1"><input type="number" className={`w-16 border rounded text-center py-1 ${t2Rows[i].status === 'ERROR' ? 'border-red-500 bg-red-50' : 'border-gray-300'}`} value={t2Rows[i].y} onChange={e=>{let nr=[...t2Rows]; nr[i].y=e.target.value; setT2Rows(nr)}} disabled={t2Status==='CORRECT'} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    {t2Status !== 'CORRECT' && (
                        <div className="mt-4 flex justify-end">
                            <button onClick={checkT2} className="bg-pink-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-pink-700">Check Step 2</button>
                        </div>
                    )}
                    {t2Status === 'ERROR' && <p className="text-red-500 text-sm mt-2 text-right font-bold">Please check your equations and points!</p>}
                 </div>
              )}
           </div>
        </div>
    );
};

export const CombinedReflectionLesson: React.FC<Props> = ({ onBack }) => {
  const [phase, setPhase] = useState<Phase>('MENU');
  
  const [currentEx, setCurrentEx] = useState(0);
  const [answerX, setAnswerX] = useState('');
  const [answerY, setAnswerY] = useState('');
  const [feedback, setFeedback] = useState<'IDLE' | 'CORRECT' | 'INCORRECT'>('IDLE');

  const ex = practiceExercises[currentEx];
  const isPracticeComplete = currentEx >= practiceExercises.length;

  const handleCheckPractice = () => {
    if (isPracticeComplete) return;
    const px = parseFloat(answerX);
    const py = parseFloat(answerY);
    
    let isCorrect = false;
    if (ex.type === 'X' && px === ex.point[0] && py === -ex.point[1]) isCorrect = true;
    if (ex.type === 'Y' && px === -ex.point[0] && py === ex.point[1]) isCorrect = true;
    if (ex.type === 'ORIGIN' && px === -ex.point[0] && py === -ex.point[1]) isCorrect = true;

    if (isCorrect) setFeedback('CORRECT');
    else setFeedback('INCORRECT');
  };

  const handleNextPractice = () => {
    if (currentEx === practiceExercises.length - 1) {
        setPhase('MENU'); 
    } else {
        setCurrentEx(c => c + 1);
        setAnswerX('');
        setAnswerY('');
        setFeedback('IDLE');
    }
  };

  const renderPracticeGraph = () => {
    if (isPracticeComplete) return null;
    const mapX = (x: number) => 150 + x * 15;
    const mapY = (y: number) => 150 - y * 15;
    
    const basePath = generatePath(ex.fn);
    const getReflectedFn = (type: string) => {
        if (type === 'X') return (x: number) => -ex.fn(x);
        if (type === 'Y') return (x: number) => ex.fn(-x);
        return (x: number) => -ex.fn(-x);
    }
    const shiftedPath = generatePath(getReflectedFn(ex.type));
    
    const targetX = ex.type === 'Y' || ex.type === 'ORIGIN' ? -ex.point[0] : ex.point[0];
    const targetY = ex.type === 'X' || ex.type === 'ORIGIN' ? -ex.point[1] : ex.point[1];

    return (
      <svg width="100%" viewBox="0 0 300 300" className="bg-white rounded-xl shadow-sm border border-blue-200">
        <GridWithAxes scale={15} cx={150} cy={150} size={300} maxUnits={10} skipText={false} />

        <path d={basePath} fill="none" stroke="#cbd5e1" strokeWidth="4" />
        <g>
          <circle cx={mapX(ex.point[0])} cy={mapY(ex.point[1])} r={8} fill="#64748b" stroke="white" strokeWidth="2" />
          <text x={mapX(ex.point[0])+10} y={mapY(ex.point[1])-10} fontSize="14" fill="#64748b" fontWeight="bold">({ex.point[0]}, {ex.point[1]})</text>
        </g>

        {feedback === 'CORRECT' && (
          <>
            <path d={shiftedPath} fill="none" stroke="#3b82f6" strokeWidth="4" className="animate-in fade-in duration-700" />
            <line 
              x1={mapX(ex.point[0])} y1={mapY(ex.point[1])} 
              x2={mapX(targetX)} y2={mapY(targetY)} 
              stroke="#3b82f6" strokeWidth="3" strokeDasharray="4"
              markerEnd="url(#arrow-comb)"
              className="animate-in slide-in-from-bottom duration-500"
            />
            <g className="animate-in zoom-in duration-500 delay-300">
              <circle cx={mapX(targetX)} cy={mapY(targetY)} r={9} fill="#2563eb" stroke="white" strokeWidth="2" />
              <text x={mapX(targetX)+10} y={mapY(targetY)-10} fontSize="16" fill="#2563eb" fontWeight="bold">({targetX}, {targetY})</text>
            </g>
          </>
        )}
        <defs>
          <marker id="arrow-comb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
             <path d="M 0 0 L 10 5 L 0 10 z" fill="#3b82f6" />
          </marker>
        </defs>
      </svg>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      <header className="flex-none h-[64px] bg-white border-b border-[#e0e0e0] px-6 flex items-center shrink-0">
        <button onClick={phase === 'MENU' ? onBack : () => setPhase('MENU')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors">
          <ArrowLeft size={20} />
          <span>{phase === 'MENU' ? 'Back to Reflections' : 'Back to Reflection Menu'}</span>
        </button>
        <div className="w-[1px] h-6 bg-gray-300 mx-4" />
        <h1 className="text-[1.25rem] font-semibold text-blue-600">
          Combined Reflection Unit
        </h1>
      </header>
      
      <main className="flex-1 overflow-y-auto p-6 md:p-10 flex justify-center">
        <div className="max-w-6xl w-full space-y-8 pb-12">
          
          {phase === 'MENU' && (
             <div className="animate-in fade-in slide-in-from-bottom-4">
                 <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Select an Activity</h2>
                 <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                     
                     <button 
                        onClick={() => { setPhase('CONCEPT'); setCurrentEx(0); setFeedback('IDLE'); }} 
                        className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl border-2 border-transparent hover:border-blue-500 transition-all text-left group"
                     >
                         <div className="bg-blue-100 text-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                             <FlipHorizontal size={32} />
                         </div>
                         <h3 className="text-2xl font-bold text-gray-900 mb-3">1. Learn & Practice</h3>
                         <p className="text-gray-600 text-lg">
                             Reflection သဘောတရားများအားလုံးကို လေ့လာပြီး လေ့ကျင့်ခန်း (၅) ပုဒ်ကို ဖြေဆိုပါ။
                         </p>
                     </button>

                     <button 
                        onClick={() => setPhase('TEXTBOOK')} 
                        className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl border-2 border-transparent hover:border-blue-500 transition-all text-left group"
                     >
                         <div className="bg-indigo-100 text-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                             <BookOpen size={32} />
                         </div>
                         <h3 className="text-2xl font-bold text-gray-900 mb-3">2. Textbook Challenge</h3>
                         <p className="text-gray-600 text-lg">
                             ဖတ်စာအုပ်ပါ Exercise ကိုဆင့်ကဲဖြတ်သန်းကာ အမှတ်ချပြီး Graph များရေးဆွဲပါ။
                         </p>
                     </button>
                 </div>
             </div>
          )}

          {phase === 'CONCEPT' && (
             <div className="bg-white p-8 rounded-2xl shadow-sm border border-blue-200 animate-in fade-in slide-in-from-bottom-4">
                <h2 className="text-3xl font-bold text-gray-900 mb-6 border-b pb-3 text-center">Reflection on Axes and Origin</h2>
                <div className="max-w-4xl mx-auto space-y-8 text-lg text-gray-700">
                    <p>
                        Reflection (ရောင်ပြန်ဟပ်ခြင်း) အမျိုးအစား (၃) မျိုးလုံးကို တစုတစည်းတည်းမှတ်သားကြရအောင်။
                    </p>
                    
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 flex flex-col items-center text-center">
                            <FlipVertical className="text-blue-600 mb-2" size={32} />
                            <h4 className="font-bold text-blue-800 mb-2">x-axis Reflection</h4>
                            <span className="font-mono text-blue-700 font-bold mb-2">y = -f(x)</span>
                            <span className="font-mono bg-white px-2 py-1 rounded">(x, y) ➔ (x, -y)</span>
                            <p className="text-sm mt-3">y လက္ခဏာပြောင်း</p>
                        </div>
                        <div className="bg-pink-50 p-6 rounded-xl border border-pink-100 flex flex-col items-center text-center">
                            <FlipHorizontal className="text-pink-600 mb-2" size={32} />
                            <h4 className="font-bold text-pink-800 mb-2">y-axis Reflection</h4>
                            <span className="font-mono text-pink-700 font-bold mb-2">y = f(-x)</span>
                            <span className="font-mono bg-white px-2 py-1 rounded">(x, y) ➔ (-x, y)</span>
                            <p className="text-sm mt-3">x လက္ခဏာပြောင်း</p>
                        </div>
                        <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-100 flex flex-col items-center text-center">
                            <RefreshCcw className="text-emerald-600 mb-2" size={32} />
                            <h4 className="font-bold text-emerald-800 mb-2">Origin Reflection</h4>
                            <span className="font-mono text-emerald-700 font-bold mb-2">y = -f(-x)</span>
                            <span className="font-mono bg-white px-2 py-1 rounded">(x, y) ➔ (-x, -y)</span>
                            <p className="text-sm mt-3">နှစ်ခုလုံး လက္ခဏာပြောင်း</p>
                        </div>
                    </div>

                    <div className="flex justify-center mt-10">
                        <button onClick={() => setPhase('PRACTICE')} className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-xl hover:bg-blue-700 transition flex items-center gap-3">
                            Start Practice <ArrowRight />
                        </button>
                    </div>
                </div>
             </div>
          )}

          {phase === 'PRACTICE' && (
             <section className="bg-blue-50 border-2 border-blue-400/30 p-6 md:p-8 rounded-2xl shadow-sm relative overflow-hidden animate-in fade-in">
                <div className="flex justify-between items-end mb-6 border-b border-blue-400/20 pb-4">
                  <div>
                      <h2 className="text-2xl font-bold text-blue-700 mb-1">Practice Problems</h2>
                      <p className="text-gray-600">Apply the required reflection.</p>
                  </div>
                  <div className="text-sm font-bold bg-white text-blue-700 px-4 py-2 rounded-full shadow-sm border border-blue-200">
                      Exercise {currentEx + 1} of {practiceExercises.length}
                  </div>
                </div>

                <div className="grid md:grid-cols-[1fr_minmax(0,350px)] gap-8 items-start">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100">
                      <p className="text-lg text-gray-700 mb-4">
                        Given <strong className="font-mono text-blue-600">{ex.baseFormula}</strong>, a point is <strong className="font-mono px-1 border rounded bg-gray-50">{`(${ex.point[0]}, ${ex.point[1]})`}</strong>.
                      </p>
                      
                      <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 mb-6">
                         <span className="font-bold text-blue-800">Operation: </span> 
                         Reflect on <span className="font-bold underline uppercase">{ex.type === 'X' ? 'x-axis' : ex.type === 'Y' ? 'y-axis' : 'origin'}</span>
                      </div>
                      
                      <div className="flex flex-col gap-4 mb-6">
                        <label className="font-bold text-gray-700">New Point (အမှတ်အသစ်):</label>
                        <div className="flex items-center text-3xl font-mono text-gray-500">
                            (
                            <input type="number" value={answerX} 
                              onChange={e => {setAnswerX(e.target.value); setFeedback('IDLE');}}
                              onKeyDown={e => { if (e.key === 'Enter' && answerX !== '' && answerY !== '') handleCheckPractice(); }}
                              placeholder="x" className="w-24 h-16 text-center mx-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 outline-none" disabled={feedback === 'CORRECT'} />
                            , 
                            <input type="number" value={answerY} 
                              onChange={e => {setAnswerY(e.target.value); setFeedback('IDLE');}}
                              onKeyDown={e => { if (e.key === 'Enter' && answerX !== '' && answerY !== '') handleCheckPractice(); }}
                              placeholder="y" className="w-24 h-16 text-center mx-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 outline-none" disabled={feedback === 'CORRECT'} />
                            )
                        </div>
                      </div>
                      
                      {feedback !== 'CORRECT' ? (
                        <button onClick={handleCheckPractice} disabled={answerX === '' || answerY === ''}
                            className="w-full bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition">
                            Check Answer
                        </button>
                      ) : (
                        <div className="animate-in fade-in slide-in-from-bottom-4">
                            <div className="p-4 bg-green-50 text-green-800 rounded-xl border border-green-200 mb-4 font-medium flex items-center gap-3">
                              <CheckCircle2 className="text-green-600" />
                              <span>မှန်ပါတယ်! အမှတ်ပြောင်းလဲသွားပုံကို Graph မှာ လေ့လာကြည့်ပါ။</span>
                            </div>
                            <button onClick={handleNextPractice}
                              className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition">
                              {currentEx === practiceExercises.length - 1 ? 'Go to Menu' : 'Next Exercise'} <ArrowRight size={20} />
                            </button>
                        </div>
                      )}
                      {feedback === 'INCORRECT' && (
                        <div className="mt-4 p-4 text-red-600 bg-red-50 rounded-xl border border-red-100 text-sm">
                           💡 <b>Tip:</b> 
                           {ex.type==='X' && ' x-axis ဆိုရင် y လက္ခဏာကို ပြောင်းပါ။ x က အတိုင်းထားပါ။'}
                           {ex.type==='Y' && ' y-axis ဆိုရင် x လက္ခဏာကို ပြောင်းပါ။ y က အတိုင်းထားပါ။'}
                           {ex.type==='ORIGIN' && ' origin ဆိုရင် x ရော y ရော လက္ခဏာပြောင်းပါ။'}
                        </div>
                      )}
                  </div>
                  <div className="flex flex-col items-center">
                      <div className="w-full max-w-[350px] aspect-square">{renderPracticeGraph()}</div>
                  </div>
                </div>
             </section>
          )}

          {phase === 'TEXTBOOK' && (
             <div className="animate-in slide-in-from-right duration-500">
                <ReflectionsTextbookChallenge onComplete={() => setPhase('EXTRA')} />
             </div>
          )}

          {phase === 'EXTRA' && (
             <div className="animate-in slide-in-from-right duration-500">
                <ReflectionsExtraChallenge onComplete={() => setPhase('DONE')} />
             </div>
          )}

          {phase === 'DONE' && (
             <div className="bg-white p-10 rounded-2xl text-center border border-green-200 shadow-sm animate-in zoom-in">
                  <div className="w-24 h-24 bg-gradient-to-tr from-blue-400 to-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                     <CheckCircle2 size={48} />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-4">Textbook Challenge Completed!</h3>
                  <p className="text-gray-600 text-lg mb-8 max-w-lg mx-auto">
                     Reflection (၃) မျိုးလုံးကို တစ်ခုတည်းမှာ ပေါင်းပြီး အမှတ်ရှာ၊ ပုံဆွဲတာကို အောင်မြင်စွာ လုပ်ဆောင်နိုင်ခဲ့ပါပြီ။ ဂုဏ်ယူပါတယ်!
                  </p>
                  <button 
                     onClick={() => setPhase('MENU')}
                     className="bg-blue-600 text-white px-10 py-4 rounded-xl font-bold text-xl hover:bg-blue-700 transition"
                  >
                     Return to Menu
                  </button>
             </div>
          )}

        </div>
      </main>
    </div>
  );
}
