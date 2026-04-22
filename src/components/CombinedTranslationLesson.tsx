import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Navigation, Move, BookOpen, PenTool } from 'lucide-react';

interface Props {
  onBack: () => void;
}

type Phase = 'MENU' | 'CONCEPT' | 'PRACTICE' | 'TEXTBOOK_1' | 'TEXTBOOK_2' | 'DONE';

interface Exercise {
  id: number;
  baseFormula: string;
  translatedFormula: string;
  h: number;
  k: number;
  fn: (x: number) => number;
  point: [number, number];
}

const practiceExercises: Exercise[] = [
  { id: 1, baseFormula: 'y = x²', translatedFormula: 'y = (x - 2)² + 1', h: 2, k: 1, fn: (x) => x*x, point: [2, 4] },
  { id: 2, baseFormula: 'y = |x|', translatedFormula: 'y = |x + 3| - 2', h: -3, k: -2, fn: (x) => Math.abs(x), point: [1, 1] },
  { id: 3, baseFormula: 'y = x³', translatedFormula: 'y = (x - 1)³ - 1', h: 1, k: -1, fn: (x) => x*x*x, point: [0, 0] },
  { id: 4, baseFormula: 'y = √x', translatedFormula: 'y = √(x + 1) + 2', h: -1, k: 2, fn: (x) => x >= 0 ? Math.sqrt(x) : NaN, point: [4, 2] },
  { id: 5, baseFormula: 'y = 1/x', translatedFormula: 'y = 1/(x - 3) + 1', h: 3, k: 1, fn: (x) => x !== 0 ? 1/x : NaN, point: [1, 1] },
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
        
        // Don't draw lines outside bounding box safely
        if (mx >= 0 && mx <= size) {
           elements.push(<line key={`v${i}`} x1={mx} y1={0} x2={mx} y2={size} stroke={i === 0 ? "#94a3b8" : "#f1f5f9"} strokeWidth={i === 0 ? 3 : 1.5} />);
        }
        if (my >= 0 && my <= size) {
           elements.push(<line key={`h${i}`} x1={0} y1={my} x2={size} y2={my} stroke={i === 0 ? "#94a3b8" : "#f1f5f9"} strokeWidth={i === 0 ? 3 : 1.5} />);
        }

        // Add numerical labels every 2 units
        if (!skipText && i !== 0) {
            elements.push(<text key={`tx${i}`} x={mx} y={cy + (i % 2 === 0 ? 16 : 10)} fontSize={i % 2 === 0 ? "11" : "9"} fill={i % 2 === 0 ? "#64748b" : "#94a3b8"} textAnchor="middle" fontWeight={i % 2 === 0 ? "bold" : "normal"}>{i}</text>);
            elements.push(<text key={`ty${i}`} x={cx - (i % 2 === 0 ? 8 : 4)} y={my + 4} fontSize={i % 2 === 0 ? "11" : "9"} fill={i % 2 === 0 ? "#64748b" : "#94a3b8"} textAnchor="end" fontWeight={i % 2 === 0 ? "bold" : "normal"}>{i}</text>);
        }
    }
    return <>{elements}</>;
};

// --- Subcomponent: Textbook Challenge ---
const TextbookChallenge = ({ 
  funcText, 
  baseFuncText,
  h, k, 
  title, 
  onComplete 
}: { 
  funcText: string, 
  baseFuncText: string,
  h: number, 
  k: number, 
  title: string, 
  onComplete: () => void 
}) => {
  const [step, setStep] = useState(0); 
  // 0: input points, 1: plot base, 2: draw base, 3: plot new, 4: draw new

  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const [rows, setRows] = useState([
      { bx: '', by: '', tx: '', ty: '', status: 'IDLE' as 'IDLE'|'CORRECT'|'ERROR', errorMsg: '' },
      { bx: '', by: '', tx: '', ty: '', status: 'IDLE' as 'IDLE'|'CORRECT'|'ERROR', errorMsg: '' },
      { bx: '', by: '', tx: '', ty: '', status: 'IDLE' as 'IDLE'|'CORRECT'|'ERROR', errorMsg: '' }
  ]);

  const [plottedBasePoints, setPlottedBasePoints] = useState<[number,number][]>([]);
  const [plottedNewPoints, setPlottedNewPoints] = useState<[number,number][]>([]);
  
  const [activeDrawPath, setActiveDrawPath] = useState<[number,number][]>([]);
  const [baseDrawPath, setBaseDrawPath] = useState<[number,number][]>([]);
  const [newDrawPath, setNewDrawPath] = useState<[number,number][]>([]);

  const [isDrawing, setIsDrawing] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const fullSvgRef = useRef<SVGSVGElement>(null);

  const basePointsArray = rows.filter(r => r.status === 'CORRECT').map(r => [parseFloat(r.bx), parseFloat(r.by)]);
  const targetPointsArray = rows.filter(r => r.status === 'CORRECT').map(r => [parseFloat(r.tx), parseFloat(r.ty)]);

  const handlePointCheck = (index: number) => {
    const row = rows[index];
    const bx = parseFloat(row.bx);
    const by = parseFloat(row.by);
    const tx = parseFloat(row.tx);
    const ty = parseFloat(row.ty);

    const newRows = [...rows];
    let status: 'CORRECT'|'ERROR' = 'ERROR';
    let errorMsg = '';

    if (isNaN(bx) || isNaN(by)) {
        errorMsg = 'Base Point ကို အရင်အပြည့်အစုံထည့်ပါ။';
    } else if (bx < 0 || Math.abs(Math.sqrt(bx) - by) > 0.01) {
        errorMsg = `Base Point အမှတ်မှားနေပါတယ်။ √${bx} က ${by} မဟုတ်ပါဘူး။ (ဥပမာ √4 = 2 မို့ 4 နဲ့ 2 လို့ထည့်ရပါမယ်)`;
    } else if (isNaN(tx) || isNaN(ty)) {
        errorMsg = `Base Point မှန်ပါတယ်။ ဆက်ပြီး New Point (x', y') နေရာမှာ Translation ကို တွက်ထည့်ပါ။`;
    } else if (tx !== bx + h || ty !== by + k) {
        errorMsg = `New Point အမှတ်ရှာတာ မှားနေပါတယ်။ ${h > 0 ? `x တန်ဖိုးကို ${h} ပေါင်းပြီး ` : h < 0 ? `x ထဲက ${Math.abs(h)} နှုတ်ပြီး ` : ''}${k > 0 ? `y တန်ဖိုးကို ${k} ပေါင်းပါ။` : k < 0 ? `y ထဲက ${Math.abs(k)} နှုတ်ပါ။` : ''}`;
    } else {
        status = 'CORRECT';
    }

    newRows[index].status = status;
    newRows[index].errorMsg = errorMsg;
    setRows(newRows);

    if (newRows.filter(r => r.status === 'CORRECT').length === 3) {
        setStep(1); 
    }
  };

  const handleMapClick = (x: number, y: number) => {
    if (step === 1 && plottedBasePoints.length < 3) {
      const matched = basePointsArray.find(tp => Math.abs(x - tp[0]) <= 0.5 && Math.abs(y - tp[1]) <= 0.5);
      if (matched && !plottedBasePoints.some(pp => pp[0] === matched[0] && pp[1] === matched[1])) {
         const newPlotted = [...plottedBasePoints, matched as [number,number]];
         setPlottedBasePoints(newPlotted);
         if (newPlotted.length === 3) setStep(2); 
      }
    } else if (step === 3 && plottedNewPoints.length < 3) {
      const matched = targetPointsArray.find(tp => Math.abs(x - tp[0]) <= 0.5 && Math.abs(y - tp[1]) <= 0.5);
      if (matched && !plottedNewPoints.some(pp => pp[0] === matched[0] && pp[1] === matched[1])) {
         const newPlotted = [...plottedNewPoints, matched as [number,number]];
         setPlottedNewPoints(newPlotted);
         if (newPlotted.length === 3) setStep(4); 
      }
    }
  };

  const handlePointerDown = () => {
    if (step === 2 || step === 4) {
      setIsDrawing(true);
      setActiveDrawPath([]);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
     if (isDrawing) {
        const refToUse = isFullscreen ? fullSvgRef : svgRef;
        if (refToUse.current) {
            const pt = refToUse.current.createSVGPoint();
            pt.x = e.clientX;
            pt.y = e.clientY;
            const loc = pt.matrixTransform(refToUse.current.getScreenCTM()?.inverse());
            const mathX = (loc.x - 100) / 16;
            const mathY = (300 - loc.y) / 16;
            setActiveDrawPath(prev => [...prev, [mathX, mathY]]);
        }
     }
  };

  const handlePointerUp = () => {
    if (isDrawing) {
       setIsDrawing(false);
       if (activeDrawPath.length > 20) {
           if (step === 2) {
               setBaseDrawPath(activeDrawPath);
               setStep(3);
           } else if (step === 4) {
               setNewDrawPath(activeDrawPath);
               setTimeout(() => {
                   setIsFullscreen(false);
                   onComplete();
               }, 1000);
           }
       }
       setActiveDrawPath([]);
    }
  };

  const mapX = (x: number) => 100 + x * 16;
  const mapY = (y: number) => 300 - y * 16;

  const renderInstructionBox = (currentStep: number) => {
     switch(currentStep) {
        case 1:
            return (
                <div className="p-4 bg-amber-50 border-amber-200 border rounded-xl text-amber-800">
                   <h4 className="font-bold flex items-center gap-2"><Navigation size={18}/> Step 2: Plot Base Points</h4>
                   <p className="text-sm mt-1">သင်ရှာထားတဲ့ {baseFuncText} ရဲ့ Base Point အမှတ် (၃) ခုကို Graph ပေါ်မှာ ထောက်ချပါ။</p>
                   <div className="mt-3 flex gap-2">
                      {basePointsArray.map((tp, idx) => {
                         const isPlotted = plottedBasePoints.some(pp => pp[0] === tp[0] && pp[1] === tp[1]);
                         return (
                             <div key={idx} className={`px-3 py-1 rounded text-sm font-mono font-bold ${isPlotted ? 'bg-amber-500 text-white' : 'bg-white border border-amber-300'}`}>
                                ({tp[0]}, {tp[1]})
                             </div>
                         )
                      })}
                   </div>
               </div>
            );
        case 2:
            return (
                <div className="p-4 bg-blue-50 border-blue-200 border rounded-xl text-blue-800">
                   <h4 className="font-bold flex items-center gap-2"><PenTool size={18} /> Step 3: Draw Base Curve</h4>
                   <p className="text-sm mt-1">Base point (၃) ခုကို ဖြတ်သွားမယ့် {baseFuncText} မူလမျဉ်းကွေးလေးကို ဆွဲပေးပါ။</p>
               </div>
            );
        case 3:
            return (
               <div className="p-4 bg-emerald-50 border-emerald-200 border rounded-xl text-emerald-800">
                   <h4 className="font-bold flex items-center gap-2"><Navigation size={18}/> Step 4: Plot New Points</h4>
                   <p className="text-sm mt-1">Translated function အတွက် ပြောင်းလဲသွားတဲ့ အသစ် New Points (၃) ခုကို Graph ပေါ် ထပ်ချပါ။</p>
                   <div className="mt-3 flex gap-2">
                      {targetPointsArray.map((tp, idx) => {
                         const isPlotted = plottedNewPoints.some(pp => pp[0] === tp[0] && pp[1] === tp[1]);
                         return (
                             <div key={idx} className={`px-3 py-1 rounded text-sm font-mono font-bold ${isPlotted ? 'bg-emerald-600 text-white' : 'bg-white border border-emerald-300'}`}>
                                ({tp[0]}, {tp[1]})
                             </div>
                         )
                      })}
                   </div>
               </div>
            );
        case 4:
            return (
                <div className="p-4 bg-emerald-100 border-emerald-300 border rounded-xl text-emerald-900">
                   <h4 className="font-bold flex items-center gap-2"><PenTool size={18} /> Step 5: Draw Translated Curve</h4>
                   <p className="text-sm mt-1">အမှတ်သစ် (၃) ခုကို ဖြတ်သွားမယ့် {funcText} မျဉ်းကွေးအသစ်ကို ဆွဲပေးပါရှင်။</p>
               </div>
            );
        default:
            return null;
     }
  };

  const renderSVGGraph = (isFull: boolean) => {
      const currentRef = isFull ? fullSvgRef : svgRef;
      return (
          <svg 
              ref={currentRef}
              width="100%" height="100%" viewBox="0 0 400 400" 
              className={`bg-white rounded-xl shadow-sm border-2 ${step >= 1 ? 'border-emerald-400' : 'border-gray-200'} cursor-crosshair touch-none ${isFull ? 'h-full w-full max-h-[75vh]' : 'aspect-square max-w-[400px]'}`}
              onClick={(e) => {
                  if (!currentRef.current) return;
                  const pt = currentRef.current.createSVGPoint();
                  pt.x = e.clientX; pt.y = e.clientY;
                  const loc = pt.matrixTransform(currentRef.current.getScreenCTM()?.inverse());
                  const x = Math.round((loc.x - 100) / 16);
                  const y = Math.round((300 - loc.y) / 16);
                  handleMapClick(x, y);
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              <GridWithAxes scale={16} cx={100} cy={300} size={400} maxUnits={18} />

              <text x={80 + 4*16} y={300 - 2*16 + 15} fill="#94a3b8" fontSize="14" className="select-none font-bold">y = √x</text>

              {/* Plotting Base Points */}
              {plottedBasePoints.map((p, i) => (
                  <g key={`b${i}`} className="animate-in zoom-in">
                     <circle cx={mapX(p[0])} cy={mapY(p[1])} r={9} fill="#f59e0b" stroke="white" strokeWidth="2" />
                     <text x={mapX(p[0])+10} y={mapY(p[1])-10} fontSize="18" fill="#f59e0b" fontWeight="bold">({p[0]}, {p[1]})</text>
                  </g>
              ))}

              {/* Drawn Base Path */}
              {baseDrawPath.length > 0 && (
                  <path 
                      d={`M ${baseDrawPath.map(p => `${mapX(p[0])},${mapY(p[1])}`).join(' L ')}`}
                      fill="none" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
                  />
              )}

              {/* Plotting New Points */}
              {plottedNewPoints.map((p, i) => (
                  <g key={`n${i}`} className="animate-in zoom-in">
                     <circle cx={mapX(p[0])} cy={mapY(p[1])} r={9} fill="#059669" stroke="white" strokeWidth="2" />
                     <text x={mapX(p[0])+10} y={mapY(p[1])-10} fontSize="18" fill="#059669" fontWeight="bold">({p[0]}, {p[1]})</text>
                  </g>
              ))}

              {/* Drawn New Path */}
              {newDrawPath.length > 0 && (
                  <path 
                      d={`M ${newDrawPath.map(p => `${mapX(p[0])},${mapY(p[1])}`).join(' L ')}`}
                      fill="none" stroke="#10b981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
                  />
              )}

              {/* Active Drawing Path */}
              {activeDrawPath.length > 0 && (
                  <path 
                      d={`M ${activeDrawPath.map(p => `${mapX(p[0])},${mapY(p[1])}`).join(' L ')}`}
                      fill="none" stroke={step === 2 || step === 1 ? "#fcd34d" : step === 4 || step === 3 ? "#34d399" : "#94a3b8"} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
                  />
              )}
           </svg>
      );
  };

  return (
      <>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-200">
         <div className="flex items-center gap-3 mb-4 border-b pb-4">
            <BookOpen className="text-emerald-600" size={28} />
            <h3 className="text-2xl font-bold text-gray-900">{title}</h3>
         </div>
         
         <p className="text-gray-700 mb-6 bg-emerald-50 p-4 rounded-xl border border-emerald-100">
            <strong>Target Function:</strong> <span className="font-mono text-emerald-700 text-xl font-bold ml-2">{funcText}</span><br/>
            (Base function: <span className="font-mono">{baseFuncText}</span>)
         </p>

         <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
               <div>
                   <h4 className="font-bold text-gray-800 text-lg mb-1">Step 1: Compute 3 Points</h4>
                   <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                       ၁။ အရင်ဆုံး {baseFuncText} ပေါ်မှာရှိတဲ့ မူလအမှတ် (Base Points) ၃ ခုကို ကိုယ်တိုင်ရွေးထုတ်ပါ။<br/>
                       (ဥပမာ - Root ထဲက ကိန်း အတိအကျထွက်မယ့် x=0, 1, 4 အစရှိသဖြင့်) <br/>
                       ၂။ ပြီးရင် {funcText} အတွက် ရွေ့သွားမယ့် Translated points တွေကို တွက်ထည့်ပါ။
                   </p>
                   
                   <div className="space-y-3">
                       <div className="grid grid-cols-[1fr_auto_1fr] gap-4 text-sm font-bold text-gray-500 mb-1 px-2">
                           <div>Base Point (x, y)</div>
                           <div></div>
                           <div>New Point (x', y')</div>
                       </div>
                       
                       {rows.map((row, i) => (
                           <div key={i} className={`p-3 rounded-xl border flex flex-col gap-2 relative transition-colors ${row.status === 'CORRECT' ? 'border-emerald-500 bg-emerald-50/30' : 'border-gray-200 bg-gray-50'}`}>
                               <div className="flex items-center gap-3">
                                   <div className="flex items-center font-mono text-lg text-gray-600">
                                       (
                                       <input type="number" className="w-10 text-center border-b-2 border-gray-300 bg-transparent outline-none focus:border-emerald-500" value={row.bx} onChange={e => {let nr = [...rows]; nr[i].bx = e.target.value; nr[i].status='IDLE'; setRows(nr);}} onKeyDown={e => { if (e.key === 'Enter') handlePointCheck(i); }} disabled={row.status === 'CORRECT'} />
                                       ,
                                       <input type="number" className="w-10 text-center border-b-2 border-gray-300 bg-transparent outline-none focus:border-emerald-500" value={row.by} onChange={e => {let nr = [...rows]; nr[i].by = e.target.value; nr[i].status='IDLE'; setRows(nr);}} onKeyDown={e => { if (e.key === 'Enter') handlePointCheck(i); }} disabled={row.status === 'CORRECT'} />
                                       )
                                   </div>
                                   <ArrowRight className="text-gray-400" size={16} />
                                   <div className="flex items-center font-mono text-lg text-gray-600">
                                       (
                                       <input type="number" className="w-12 text-center border-b-2 border-gray-300 bg-transparent outline-none focus:border-emerald-500" value={row.tx} onChange={e => {let nr = [...rows]; nr[i].tx = e.target.value; nr[i].status='IDLE'; setRows(nr);}} onKeyDown={e => { if (e.key === 'Enter') handlePointCheck(i); }} disabled={row.status === 'CORRECT'} />
                                       ,
                                       <input type="number" className="w-12 text-center border-b-2 border-gray-300 bg-transparent outline-none focus:border-emerald-500" value={row.ty} onChange={e => {let nr = [...rows]; nr[i].ty = e.target.value; nr[i].status='IDLE'; setRows(nr);}} onKeyDown={e => { if (e.key === 'Enter') handlePointCheck(i); }} disabled={row.status === 'CORRECT'} />
                                       )
                                   </div>
                               </div>
                               
                               {row.status !== 'CORRECT' ? (
                                   <button onClick={() => handlePointCheck(i)} className="align-self-start bg-emerald-100 text-emerald-700 hover:bg-emerald-200 px-4 py-1.5 rounded-lg text-sm font-bold w-fit mt-1 border border-emerald-200 transition-colors">
                                       Validate
                                   </button>
                               ) : (
                                   <div className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-600">
                                       <CheckCircle2 size={24} />
                                   </div>
                               )}
                               
                               {row.status === 'ERROR' && <p className="text-red-500 text-xs">{row.errorMsg}</p>}
                           </div>
                       ))}
                   </div>
               </div>

               {step >= 1 && renderInstructionBox(step)}

            </div>

            <div className="flex flex-col items-center select-none relative group">
               {step >= 1 && !isFullscreen && (
                   <button 
                     onClick={() => setIsFullscreen(true)}
                     className="absolute top-2 right-2 bg-white/90 shadow-sm border border-gray-200 px-3 py-2 rounded-lg text-sm font-bold text-[#1a73e8] z-10 hover:bg-blue-50 flex items-center gap-2"
                   >
                     <Move size={16}/> View Fullscreen Graph
                   </button>
               )}
               <div className="w-full relative">
                  {renderSVGGraph(false)}
               </div>
            </div>
         </div>
      </div>

      {isFullscreen && (
         <div className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm p-4 md:p-8 flex items-center justify-center animate-in fade-in">
            <div className="bg-white rounded-3xl shadow-2xl w-full h-full max-w-5xl flex flex-col overflow-hidden relative">
               <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50 border-gray-200">
                  <div className="flex flex-col gap-2 w-full md:w-3/4">
                     <h3 className="font-bold text-xl text-gray-800">Advanced Plotting & Drawing</h3>
                     {renderInstructionBox(step)}
                  </div>
                  <button 
                     onClick={() => setIsFullscreen(false)}
                     className="px-6 py-3 bg-gray-800 hover:bg-gray-900 text-white rounded-xl font-bold shadow-sm"
                  >
                     Close Fullscreen
                  </button>
               </div>
               <div className="flex-1 p-6 flex justify-center items-center bg-slate-50 overflow-hidden relative select-none touch-none">
                   {renderSVGGraph(true)}
               </div>
            </div>
         </div>
      )}
      </>
  );
};

export const CombinedTranslationLesson: React.FC<Props> = ({ onBack }) => {
  const [phase, setPhase] = useState<Phase>('MENU');
  
  // Practice State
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
    if (px === ex.point[0] + ex.h && py === ex.point[1] + ex.k) {
      setFeedback('CORRECT');
    } else {
      setFeedback('INCORRECT');
    }
  };

  const handleNextPractice = () => {
    if (currentEx === practiceExercises.length - 1) {
        setPhase('MENU'); // go back to menu to choose textbook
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
    
    // Add grid with numbers!
    const basePath = generatePath(ex.fn);
    const shiftedPath = generatePath((x) => ex.fn(x - ex.h) + ex.k);

    return (
      <svg width="100%" viewBox="0 0 300 300" className="bg-white rounded-xl shadow-sm border border-emerald-200">
        <GridWithAxes scale={15} cx={150} cy={150} size={300} maxUnits={10} skipText={false} />

        <path d={basePath} fill="none" stroke="#cbd5e1" strokeWidth="4" />
        <g>
          <circle cx={mapX(ex.point[0])} cy={mapY(ex.point[1])} r={8} fill="#64748b" stroke="white" strokeWidth="2" />
          <text x={mapX(ex.point[0])+10} y={mapY(ex.point[1])-10} fontSize="14" fill="#64748b" fontWeight="bold">({ex.point[0]}, {ex.point[1]})</text>
        </g>

        {feedback === 'CORRECT' && (
          <>
            <path d={shiftedPath} fill="none" stroke="#10b981" strokeWidth="4" className="animate-in fade-in duration-700" />
            <line 
              x1={mapX(ex.point[0])} y1={mapY(ex.point[1])} 
              x2={mapX(ex.point[0]+ex.h)} y2={mapY(ex.point[1]+ex.k)} 
              stroke="#10b981" strokeWidth="3" strokeDasharray="4"
              markerEnd="url(#arrow-comb)"
              className="animate-in slide-in-from-bottom duration-500"
            />
            <g className="animate-in zoom-in duration-500 delay-300">
              <circle cx={mapX(ex.point[0]+ex.h)} cy={mapY(ex.point[1]+ex.k)} r={9} fill="#059669" stroke="white" strokeWidth="2" />
              <text x={mapX(ex.point[0]+ex.h)+10} y={mapY(ex.point[1]+ex.k)-10} fontSize="16" fill="#059669" fontWeight="bold">({ex.point[0]+ex.h}, {ex.point[1]+ex.k})</text>
            </g>
          </>
        )}
        <defs>
          <marker id="arrow-comb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
             <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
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
          <span>{phase === 'MENU' ? 'Back to Translations' : 'Back to Combined Menu'}</span>
        </button>
        <div className="w-[1px] h-6 bg-gray-300 mx-4" />
        <h1 className="text-[1.25rem] font-semibold text-emerald-600">
          Combined Translation <span className="font-mono bg-emerald-50 text-emerald-800 px-2 py-1 rounded ml-2 text-[1.1rem]">y = f(x-h) + k</span>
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
                        className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl border-2 border-transparent hover:border-emerald-500 transition-all text-left group"
                     >
                         <div className="bg-emerald-100 text-emerald-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                             <Move size={32} />
                         </div>
                         <h3 className="text-2xl font-bold text-gray-900 mb-3">1. Learn & Practice</h3>
                         <p className="text-gray-600 text-lg">
                             သဘောတရားများကို လေ့လာပြီး အခြေခံလေ့ကျင့်ခန်း (၅) ပုဒ်ကို ဖြေဆိုပါ။
                         </p>
                     </button>

                     <button 
                        onClick={() => setPhase('TEXTBOOK_1')} 
                        className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl border-2 border-transparent hover:border-emerald-500 transition-all text-left group"
                     >
                         <div className="bg-blue-100 text-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                             <BookOpen size={32} />
                         </div>
                         <h3 className="text-2xl font-bold text-gray-900 mb-3">2. Textbook Challenge</h3>
                         <p className="text-gray-600 text-lg">
                             ဖတ်စာအုပ်ပါ လေ့ကျင့်ခန်းများအတိုင်း အမှတ်များကို ကိုယ်တိုင်ရှာပြီး၊ Graph ဆွဲပါ။
                         </p>
                     </button>

                 </div>
             </div>
          )}

          {phase === 'CONCEPT' && (
             <div className="bg-white p-8 rounded-2xl shadow-sm border border-emerald-200 animate-in fade-in slide-in-from-bottom-4">
                <h2 className="text-3xl font-bold text-gray-900 mb-6 border-b pb-3 text-center">Combined Translation</h2>
                <div className="max-w-3xl mx-auto space-y-8 text-lg text-gray-700">
                    <p>
                        Horizontal နဲ့ Vertical translation နှစ်ခုလုံးကို တပြိုင်နက်တည်း အသုံးပြုတာကို <strong>Combined Translation</strong> လို့ခေါ်ပါတယ်။
                    </p>
                    
                    <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-100 flex flex-col md:flex-row items-center gap-8">
                       <span className="text-4xl font-mono text-emerald-700 font-bold whitespace-nowrap">y = f(x <span className="text-yellow-600">- h</span>) <span className="text-[#1a73e8]">+ k</span></span>
                       <div className="text-left space-y-2">
                           <p>၁။ ကွင်းအထဲက <strong className="text-yellow-600 font-mono">h</strong> ဟာ <strong className="text-yellow-600">x-axis (ဘယ်၊ ညာ)</strong> ကို ရွှေ့ပါတယ်။ (ဆိုးတယ် - ပြောင်းပြန်လုပ်)</p>
                           <p>၂။ အပြင်က <strong className="text-[#1a73e8] font-mono">k</strong> ဟာ <strong className="text-[#1a73e8]">y-axis (အပေါ်၊ အောက်)</strong> ကို ရွှေ့ပါတယ်။ (ရိုးတယ် - အတိုင်းလုပ်)</p>
                       </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border-2 border-emerald-500 shadow-sm">
                        <h4 className="font-bold text-emerald-700 mb-2">💡 လွယ်ကူစွာ မှတ်မိရန်</h4>
                        <p className="text-gray-800 font-medium">အမှတ်ရှာရန်နည်းလမ်း - <strong className="font-mono text-xl text-emerald-600">(x + h, y + k)</strong></p>
                        <ul className="mt-2 text-sm text-gray-600 list-disc ml-5 space-y-1">
                            <li>x တန်ဖိုးကိုရှာရန်: ကွင်းထဲကကိန်းကို လက္ခဏာပြောင်းပြီးပေါင်းပါ။</li>
                            <li>y တန်ဖိုးကိုရှာရန်: အပြင်ကကိန်းကို လက္ခဏာမပြောင်းဘဲပေါင်းပါ။</li>
                        </ul>
                    </div>

                    <div className="flex justify-center mt-10">
                        <button onClick={() => setPhase('PRACTICE')} className="bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold text-xl hover:bg-emerald-700 transition flex items-center gap-3">
                            Start Practice <ArrowRight />
                        </button>
                    </div>
                </div>
             </div>
          )}

          {phase === 'PRACTICE' && (
             <section className="bg-emerald-50 border-2 border-emerald-400/30 p-6 md:p-8 rounded-2xl shadow-sm relative overflow-hidden animate-in fade-in">
                <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500" />
                <div className="flex justify-between items-end mb-6 border-b border-emerald-400/20 pb-4">
                  <div>
                      <h2 className="text-2xl font-bold text-emerald-700 mb-1">Practice Problems</h2>
                      <p className="text-gray-600">Apply both horizontal and vertical shifts to find the new point.</p>
                  </div>
                  <div className="text-sm font-bold bg-white text-emerald-700 px-4 py-2 rounded-full shadow-sm border border-emerald-200">
                      Exercise {currentEx + 1} of {practiceExercises.length}
                  </div>
                </div>

                <div className="grid md:grid-cols-[1fr_minmax(0,350px)] gap-8 items-start">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100">
                      <p className="text-lg text-gray-700 mb-4">
                        Given <strong className="font-mono text-emerald-600">{ex.baseFormula}</strong>, a point is <strong className="font-mono px-1 border rounded bg-gray-50">{`(${ex.point[0]}, ${ex.point[1]})`}</strong>.
                      </p>
                      <p className="text-lg text-gray-700 mb-6 bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
                        Translated function: <br/>
                        <strong className="font-mono text-emerald-700 text-2xl mt-2 block">{ex.translatedFormula}</strong>
                      </p>
                      
                      <div className="flex flex-col gap-4 mb-6">
                        <label className="font-bold text-gray-700">New Point (အမှတ်အသစ်):</label>
                        <div className="flex items-center text-3xl font-mono text-gray-500">
                            (
                            <input type="number" value={answerX} onChange={e => {setAnswerX(e.target.value); setFeedback('IDLE');}}
                              placeholder="x" className="w-24 h-16 text-center mx-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:text-emerald-600 outline-none" disabled={feedback === 'CORRECT'} />
                            , 
                            <input type="number" value={answerY} onChange={e => {setAnswerY(e.target.value); setFeedback('IDLE');}}
                              placeholder="y" className="w-24 h-16 text-center mx-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:text-emerald-600 outline-none" disabled={feedback === 'CORRECT'} />
                            )
                        </div>
                      </div>
                      
                      {feedback !== 'CORRECT' ? (
                        <button onClick={handleCheckPractice} disabled={answerX === '' || answerY === ''}
                            className="w-full bg-emerald-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-emerald-700 transition shadow-sm active:scale-[0.98]">
                            Check Answer
                        </button>
                      ) : (
                        <div className="animate-in fade-in slide-in-from-bottom-4">
                            <div className="p-4 bg-green-50 text-green-800 rounded-xl border border-green-200 mb-4 font-medium flex items-center gap-3">
                              <CheckCircle2 className="text-green-600" />
                              <span>မှန်ပါတယ်! x နဲ့ y နှစ်ခုလုံး ပြောင်းလဲသွားတာကို Graph မှာ လေ့လာကြည့်ပါ။</span>
                            </div>
                            <button onClick={handleNextPractice}
                              className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition shadow-sm active:scale-[0.98]">
                              {currentEx === practiceExercises.length - 1 ? 'Go to Menu' : 'Next Exercise'} <ArrowRight size={20} />
                            </button>
                        </div>
                      )}
                      {feedback === 'INCORRECT' && (
                        <div className="mt-4 p-4 text-red-600 bg-red-50 rounded-xl border border-red-100 text-sm">
                           💡 <b>Tip:</b> x ကို ကွင်းထဲကကိန်းရဲ့ ပြောင်းပြန်ပေါင်းပြီး၊ y ကို အပြင်ကကိန်း အတိုင်းပေါင်းပါ။
                        </div>
                      )}
                  </div>
                  <div className="flex flex-col items-center">
                      <div className="w-full max-w-[350px] aspect-square">{renderPracticeGraph()}</div>
                  </div>
                </div>
             </section>
          )}

          {phase === 'TEXTBOOK_1' && (
             <div className="animate-in slide-in-from-right duration-500">
                <TextbookChallenge 
                   title="Textbook Exercise 1 (Graph 1)"
                   funcText="y = √(x - 2) + 3"
                   baseFuncText="y = √x"
                   h={2} k={3}
                   onComplete={() => setPhase('TEXTBOOK_2')}
                />
             </div>
          )}

          {phase === 'TEXTBOOK_2' && (
             <div className="animate-in slide-in-from-right duration-500">
                <TextbookChallenge 
                   title="Textbook Exercise 2 (Graph 2)"
                   funcText="y = √(x + 3) + 3"
                   baseFuncText="y = √x"
                   h={-3} k={3}
                   onComplete={() => setPhase('DONE')}
                />
             </div>
          )}

          {phase === 'DONE' && (
             <div className="bg-white p-10 rounded-2xl text-center border border-green-200 shadow-sm animate-in zoom-in">
                  <div className="w-24 h-24 bg-gradient-to-tr from-blue-400 to-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                     <CheckCircle2 size={48} />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-4">Textbook Challenge Completed!</h3>
                  <p className="text-gray-600 text-lg mb-8 max-w-lg mx-auto">
                     အခြေခံကျတဲ့ Base function ပေါ်က အမှတ်တွေကိုလည်း ကိုယ်တိုင်ရှာနိုင်သလို၊ ပုံဆွဲတာပါ အပြည့်အစုံ နားလည်သွားပါပြီ။ ဂုဏ်ယူပါတယ်!
                  </p>
                  <button 
                     onClick={() => setPhase('MENU')}
                     className="bg-blue-600 text-white px-10 py-4 rounded-xl font-bold text-xl hover:bg-blue-700 transition shadow-sm hover:shadow-md"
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
