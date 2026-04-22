import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Scaling, Maximize2, Minimize2, ArrowRight, CheckCircle2, PenTool } from 'lucide-react';

interface Props {
  onBack: () => void;
}

type Phase = 'MENU' | 'VERTICAL' | 'HORIZONTAL' | 'COMBINED' | 'PRACTICE';

export const ScalingLesson: React.FC<Props> = ({ onBack }) => {
  const [phase, setPhase] = useState<Phase>('MENU');

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => phase === 'MENU' ? onBack() : setPhase('MENU')} className="text-gray-500 hover:text-gray-900 transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Scaling className="text-blue-600" />
            3.2.3 Scaling (Compression & Stretching)
          </h2>
        </div>
      </div>

      <div className="p-6 max-w-5xl mx-auto w-full">
        {phase === 'MENU' && (
          <div className="grid md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4">
            <button onClick={() => setPhase('VERTICAL')} className="bg-white p-8 rounded-2xl border-2 border-transparent hover:border-blue-500 shadow-sm hover:shadow-xl transition-all text-left group">
              <div className="mb-4 bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                <Maximize2 size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">1. Vertical Scaling</h3>
              <p className="text-gray-600">The "Outer & Honest" logic. Stretch or compress vertically.</p>
              <div className="mt-4 text-sm text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded inline-block">
                Start Lesson &rarr;
              </div>
            </button>

            <button onClick={() => setPhase('HORIZONTAL')} className="bg-white p-8 rounded-2xl border-2 border-transparent hover:border-emerald-500 shadow-sm hover:shadow-xl transition-all text-left group">
              <div className="mb-4 bg-emerald-50 w-16 h-16 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                <Minimize2 size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">2. Horizontal Scaling</h3>
              <p className="text-gray-600">The "Inner & Liar" logic. Stretch or compress horizontally.</p>
              <div className="mt-4 text-sm text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded inline-block">
                Start Lesson &rarr;
              </div>
            </button>

            <button onClick={() => setPhase('COMBINED')} className="bg-white p-8 rounded-2xl border-2 border-transparent hover:border-purple-500 shadow-sm hover:shadow-xl transition-all text-left group">
              <div className="mb-4 bg-purple-50 w-16 h-16 rounded-2xl flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                <Scaling size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">3. Combined Exercise</h3>
              <p className="text-gray-600">Apply both scalings at once. Point mappings & graphs.</p>
              <div className="mt-4 text-sm text-purple-600 font-bold bg-purple-50 px-3 py-1 rounded inline-block">
                Start Lesson &rarr;
              </div>
            </button>

            <button onClick={() => setPhase('PRACTICE')} className="bg-white p-8 rounded-2xl border-2 border-transparent hover:border-pink-500 shadow-sm hover:shadow-xl transition-all text-left group">
              <div className="mb-4 bg-pink-50 w-16 h-16 rounded-2xl flex items-center justify-center text-pink-600 group-hover:scale-110 transition-transform">
                <PenTool size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">4. Practice Problems</h3>
              <p className="text-gray-600">Test your knowledge with 5 extra exercises.</p>
              <div className="mt-4 text-sm text-pink-600 font-bold bg-pink-50 px-3 py-1 rounded inline-block">
                Start Practice &rarr;
              </div>
            </button>
          </div>
        )}

        {phase === 'VERTICAL' && <VerticalScalingSection onComplete={() => setPhase('MENU')} />}
        {phase === 'HORIZONTAL' && <HorizontalScalingSection onComplete={() => setPhase('MENU')} />}
        {phase === 'COMBINED' && <CombinedScalingSection onComplete={() => setPhase('MENU')} />}
        {phase === 'PRACTICE' && <ScalingPracticeSection onComplete={() => setPhase('MENU')} />}
      </div>
    </div>
  );
};

const GridWithAxes = ({ scale = 15, cx = 150, cy = 150, size = 300, maxUnits = 10 }) => {
  const ticks = [];
  for (let i = -maxUnits; i <= maxUnits; i++) {
    ticks.push(i);
  }
  return (
    <svg width={size} height={size} className="bg-gray-50 rounded-lg shadow-inner absolute inset-0">
      <defs>
        <pattern id="grid" width={scale} height={scale} patternUnits="userSpaceOnUse" x={cx % scale} y={cy % scale}>
          <path d={`M ${scale} 0 L 0 0 0 ${scale}`} fill="none" stroke="#e5e7eb" strokeWidth="1"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
      
      {/* Axes */}
      <line x1={0} y1={cy} x2={size} y2={cy} stroke="#9ca3af" strokeWidth="2" />
      <line x1={cx} y1={0} x2={cx} y2={size} stroke="#9ca3af" strokeWidth="2" />

      {/* Ticks and Labels */}
      {ticks.map(tick => {
        if (tick === 0) return null;
        return (
          <g key={`tick-${tick}`}>
            {/* X-axis tick */}
            <line x1={cx + tick * scale} y1={cy - 4} x2={cx + tick * scale} y2={cy + 4} stroke="#9ca3af" strokeWidth="2" />
            {(tick % 2 === 0) && <text x={cx + tick * scale} y={cy + 16} fontSize="10" fill="#6b7280" textAnchor="middle">{tick}</text>}
            {/* Y-axis tick */}
            <line x1={cx - 4} y1={cy - tick * scale} x2={cx + 4} y2={cy - tick * scale} stroke="#9ca3af" strokeWidth="2" />
            {(tick % 2 === 0) && <text x={cx - 12} y={cy - tick * scale + 4} fontSize="10" fill="#6b7280" textAnchor="middle">{tick}</text>}
          </g>
        )
      })}
    </svg>
  );
};

const generatePath = (f: (x: number) => number, scaleX = 15, scaleY = 15, cx = 150, cy = 150) => {
  let d = "";
  let first = true;
  for (let i = 0; i <= 200; i++) {
    let x = -10 + (i * 0.1);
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


// Vertical Scaling View
const VerticalScalingSection = ({ onComplete }: { onComplete: () => void }) => {
  const [step, setStep] = useState(1);
  const [r1x, setR1x] = useState(''); const [r1y, setR1y] = useState('');
  const [r2x, setR2x] = useState(''); const [r2y, setR2y] = useState('');
  const [r3x, setR3x] = useState(''); const [r3y, setR3y] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const checkMapping = () => {
     let isCorrect = true;
     // Exercise: y = 2 * f(x)
     // base points: (-2, -1), (0, 0), (2, 1) -> (x, 2y) -> (-2, -2), (0, 0), (2, 2)
     if (parseFloat(r1x) !== -2 || parseFloat(r1y) !== -2) isCorrect = false;
     if (parseFloat(r2x) !== 0 || parseFloat(r2y) !== 0) isCorrect = false;
     if (parseFloat(r3x) !== 2 || parseFloat(r3y) !== 2) isCorrect = false;

     if (isCorrect) {
        setStep(2);
        setErrorMsg('');
     } else {
        setErrorMsg('Please re-check your point mapping! (y ဝင်ရိုးကို 2 နဲ့ မြှောက်ပါ)');
     }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border animate-in slide-in-from-right">
       <div className="flex justify-between items-center mb-6">
         <h2 className="text-2xl font-bold flex items-center gap-2"><Maximize2 className="text-blue-600" /> Vertical Scaling</h2>
       </div>

       <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
             <div className="bg-blue-50 p-5 rounded-xl text-gray-800 leading-relaxed border border-blue-100">
                <h3 className="font-bold text-blue-900 text-lg mb-2">Outside logic = Honest logic (အရှိအတိုင်း)</h3>
                <p className="mb-2"><strong>Equation:</strong> <span className="font-mono bg-white px-2 py-1 rounded">y = p &middot; f(x)</span></p>
                <p className="mb-2">Multiplier <code className="bg-white px-1 font-bold">p</code> သည် Function ၏ <strong>အပြင်ဘက် (OUTSIDE)</strong> တွင်ရှိသောကြောင့် y-coordinate ကို တိုက်ရိုက်သက်ရောက်ပါသည်။</p>
                <p className="mb-4"><strong>Point Mapping:</strong> <span className="font-mono bg-white px-2 py-1 rounded">(x, y) &rarr; (x, p &middot; y)</span> <br/><span className="text-xs text-gray-500 mt-1 block">(Multiply y-coordinate by p)</span></p>
                
                <h4 className="font-bold text-blue-900 mt-4">Stretching vs Compression:</h4>
                <ul className="list-disc pl-5 mt-2 space-y-1 text-sm">
                   <li>If <strong>p &gt; 1</strong>: <strong>Stretching</strong> (ရော်ဘာကြိုးကို အပေါ်သို့ ဆွဲဆန့်လိုက်သကဲ့သို့ ယားသွားမည်)</li>
                   <li>If <strong>0 &lt; p &lt; 1</strong>: <strong>Compression</strong> (အောက်သို့ ဖိချလိုက်သကဲ့သို့ ပုသွားမည်)</li>
                </ul>
             </div>

             <div className="bg-gray-50 border p-5 rounded-xl">
                 <h4 className="font-bold mb-3 text-lg">Practice Problem (အလေ့အကျင့်)</h4>
                 <p className="mb-3">Base function <code className="bg-white px-1">f(x)</code> တွင် အောက်ပါအမှတ်များ ရှိသည်ဆိုပါစို့။</p>
                 <p className="mb-4"><strong>y = 2 &middot; f(x)</strong> အတွက် အမှတ်သစ်များကို ရှာပါ။</p>
                 
                 <table className="w-full text-center">
                    <thead>
                       <tr className="bg-gray-200">
                         <th className="py-2">Original (x, y)</th>
                         <th className="py-2">New (x, 2y)</th>
                       </tr>
                    </thead>
                    <tbody>
                       <tr className="border-b">
                         <td className="py-2">(-2, -1)</td>
                         <td className="py-2 inline-flex gap-1 items-center justify-center w-full">
                           ( <input type="number" className="w-12 border text-center p-1" value={r1x} onChange={e=>setR1x(e.target.value)} disabled={step===2} /> , 
                           <input type="number" className="w-12 border text-center p-1" value={r1y} onChange={e=>setR1y(e.target.value)} disabled={step===2}/> )
                         </td>
                       </tr>
                       <tr className="border-b">
                         <td className="py-2">(0, 0)</td>
                         <td className="py-2 inline-flex gap-1 items-center justify-center w-full">
                           ( <input type="number" className="w-12 border text-center p-1" value={r2x} onChange={e=>setR2x(e.target.value)} disabled={step===2}/> , 
                           <input type="number" className="w-12 border text-center p-1" value={r2y} onChange={e=>setR2y(e.target.value)} disabled={step===2}/> )
                         </td>
                       </tr>
                       <tr className="border-b">
                         <td className="py-2">(2, 1)</td>
                         <td className="py-2 inline-flex gap-1 items-center justify-center w-full">
                           ( <input type="number" className="w-12 border text-center p-1" value={r3x} onChange={e=>setR3x(e.target.value)} disabled={step===2}/> , 
                           <input type="number" className="w-12 border text-center p-1" value={r3y} onChange={e=>setR3y(e.target.value)} disabled={step===2}/> )
                         </td>
                       </tr>
                    </tbody>
                 </table>
                 
                 {errorMsg && <p className="text-red-500 font-bold text-sm mt-3">{errorMsg}</p>}

                 {step === 1 && (
                     <button onClick={checkMapping} className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded">
                        Check Points
                     </button>
                 )}
                 {step === 2 && (
                     <div className="mt-4 p-3 bg-green-100 text-green-800 rounded font-bold flex items-center justify-between">
                        <span>Excellent! It stretched vertically.</span>
                        <button onClick={onComplete} className="px-4 py-1 bg-green-600 hover:bg-green-700 text-white rounded">Done</button>
                     </div>
                 )}
             </div>
          </div>
          
          <div className="flex flex-col items-center">
             <div className="relative w-[300px] h-[300px] border shadow-sm rounded-lg overflow-hidden flex-shrink-0">
                 <GridWithAxes scale={15} cx={150} cy={150} size={300} maxUnits={10} />
                 
                 {/* Original function (just a line for example) */}
                 <path d={generatePath(x => 0.5 * x, 15, 15, 150, 150)} stroke="#9ca3af" strokeWidth="2" strokeDasharray="4 4" fill="none" />
                 <circle cx={150 + (-2)*15} cy={150 - (-1)*15} r={4} fill="#9ca3af" />
                 <circle cx={150 + (0)*15} cy={150 - (0)*15} r={4} fill="#9ca3af" />
                 <circle cx={150 + (2)*15} cy={150 - (1)*15} r={4} fill="#9ca3af" />

                 {/* Transformed func */}
                 {step === 2 && (
                    <>
                      <path d={generatePath(x => 1.0 * x, 15, 15, 150, 150)} stroke="#2563eb" strokeWidth="3" fill="none" className="animate-in fade-in duration-1000" />
                      <circle cx={150 + (-2)*15} cy={150 - (-2)*15} r={5} fill="#2563eb" className="animate-ping once" />
                      <circle cx={150 + (0)*15} cy={150 - (0)*15} r={5} fill="#2563eb" />
                      <circle cx={150 + (2)*15} cy={150 - (2)*15} r={5} fill="#2563eb" />
                    </>
                 )}
             </div>
             {step === 2 && (
                 <p className="mt-4 text-center text-sm text-gray-600">The blue line is <strong className="text-blue-600">y = x</strong>,<br/>which is 2 times <strong className="text-gray-500">y = 0.5x</strong>.</p>
             )}
          </div>
       </div>
    </div>
  );
}


// Horizontal Scaling View
const HorizontalScalingSection = ({ onComplete }: { onComplete: () => void }) => {
  const [step, setStep] = useState(1);
  const [r1x, setR1x] = useState(''); const [r1y, setR1y] = useState('');
  const [r2x, setR2x] = useState(''); const [r2y, setR2y] = useState('');
  const [r3x, setR3x] = useState(''); const [r3y, setR3y] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const checkMapping = () => {
     let isCorrect = true;
     // Exercise: y = f(2x) => Liar logic => x is multiplied by 1/2
     // base points: (-4, 2), (0, 0), (4, 2) -> (x/2, y) -> (-2, 2), (0, 0), (2, 2)
     if (parseFloat(r1x) !== -2 || parseFloat(r1y) !== 2) isCorrect = false;
     if (parseFloat(r2x) !== 0 || parseFloat(r2y) !== 0) isCorrect = false;
     if (parseFloat(r3x) !== 2 || parseFloat(r3y) !== 2) isCorrect = false;

     if (isCorrect) {
        setStep(2);
        setErrorMsg('');
     } else {
        setErrorMsg('Please re-check your point mapping! (x ဝင်ရိုးကို 1/2 နဲ့ မြှောက်ရပါမည် / 2 ဖြင့်စားပါ)');
     }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border animate-in slide-in-from-right">
       <div className="flex justify-between items-center mb-6">
         <h2 className="text-2xl font-bold flex items-center gap-2"><Minimize2 className="text-emerald-600" /> Horizontal Scaling</h2>
       </div>

       <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
             <div className="bg-emerald-50 p-5 rounded-xl text-gray-800 leading-relaxed border border-emerald-100">
                <h3 className="font-bold text-emerald-900 text-lg mb-2">Inside logic = Liar logic (အလိမ်အညာ)</h3>
                <p className="mb-2"><strong>Equation:</strong> <span className="font-mono bg-white px-2 py-1 rounded">y = f(q &middot; x)</span></p>
                <p className="mb-2">Multiplier <code className="bg-white px-1 font-bold">q</code> သည် ဂွင်း <strong>အတွင်း (INSIDE)</strong> တွင်ရှိသောကြောင့် ပြောင်းပြန် (Inverse) အလုပ်လုပ်ပါသည်။</p>
                <p className="mb-4"><strong>Point Mapping:</strong> <span className="font-mono bg-white px-2 py-1 rounded">(x, y) &rarr; (x/q, y)</span> <br/><span className="text-xs text-gray-500 mt-1 block">(Multiply x-coordinate by 1/q)</span></p>
                
                <h4 className="font-bold text-emerald-900 mt-4">Compression vs Stretching (Accordion):</h4>
                <ul className="list-disc pl-5 mt-2 space-y-1 text-sm">
                   <li>If <strong>q &gt; 1</strong>: <strong>Compression</strong> (ဘာဂျာကို အထဲသို့ တွန်းသွင်းလိုက်သကဲ့သို့ ပုသွားမည်) <br/><span className="text-gray-500">Ex: <code>f(2x)</code> ဆိုလျှင် x ကို 2 ဖြင့် စားရမည်။</span></li>
                   <li>If <strong>0 &lt; q &lt; 1</strong>: <strong>Stretching</strong> (ဘာဂျာကို အပြင်သို့ ဆွဲထုတ်လိုက်သကဲ့သို့ ယားသွားမည်) <br/><span className="text-gray-500">Ex: <code>f((1/2)x)</code> ဆိုလျှင် x ကို 2 ဖြင့် မြှောက်ရမည်။</span></li>
                </ul>
             </div>

             <div className="bg-gray-50 border p-5 rounded-xl">
                 <h4 className="font-bold mb-3 text-lg">Practice Problem (အလေ့အကျင့်)</h4>
                 <p className="mb-3">Base function <code className="bg-white px-1">f(x)</code> တွင် အောက်ပါအမှတ်များ ရှိသည်ဆိုပါစို့။</p>
                 <p className="mb-4"><strong>y = f(2x)</strong> အတွက် အမှတ်သစ်များကို ရှာပါ။</p>
                 
                 <table className="w-full text-center">
                    <thead>
                       <tr className="bg-gray-200">
                         <th className="py-2">Original (x, y)</th>
                         <th className="py-2">New (x/2, y)</th>
                       </tr>
                    </thead>
                    <tbody>
                       <tr className="border-b">
                         <td className="py-2">(-4, 2)</td>
                         <td className="py-2 inline-flex gap-1 items-center justify-center w-full">
                           ( <input type="number" className="w-12 border text-center p-1" value={r1x} onChange={e=>setR1x(e.target.value)} disabled={step===2} /> , 
                           <input type="number" className="w-12 border text-center p-1" value={r1y} onChange={e=>setR1y(e.target.value)} disabled={step===2}/> )
                         </td>
                       </tr>
                       <tr className="border-b">
                         <td className="py-2">(0, 0)</td>
                         <td className="py-2 inline-flex gap-1 items-center justify-center w-full">
                           ( <input type="number" className="w-12 border text-center p-1" value={r2x} onChange={e=>setR2x(e.target.value)} disabled={step===2}/> , 
                           <input type="number" className="w-12 border text-center p-1" value={r2y} onChange={e=>setR2y(e.target.value)} disabled={step===2}/> )
                         </td>
                       </tr>
                       <tr className="border-b">
                         <td className="py-2">(4, 2)</td>
                         <td className="py-2 inline-flex gap-1 items-center justify-center w-full">
                           ( <input type="number" className="w-12 border text-center p-1" value={r3x} onChange={e=>setR3x(e.target.value)} disabled={step===2}/> , 
                           <input type="number" className="w-12 border text-center p-1" value={r3y} onChange={e=>setR3y(e.target.value)} disabled={step===2}/> )
                         </td>
                       </tr>
                    </tbody>
                 </table>
                 
                 {errorMsg && <p className="text-red-500 font-bold text-sm mt-3">{errorMsg}</p>}

                 {step === 1 && (
                     <button onClick={checkMapping} className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded">
                        Check Points
                     </button>
                 )}
                 {step === 2 && (
                     <div className="mt-4 p-3 bg-green-100 text-green-800 rounded font-bold flex items-center justify-between">
                        <span>Correct! The graph is horizontally compressed.</span>
                        <button onClick={onComplete} className="px-4 py-1 bg-green-600 hover:bg-green-700 text-white rounded">Done</button>
                     </div>
                 )}
             </div>
          </div>
          
          <div className="flex flex-col items-center">
             <div className="relative w-[300px] h-[300px] border shadow-sm rounded-lg overflow-hidden flex-shrink-0">
                 <GridWithAxes scale={15} cx={150} cy={150} size={300} maxUnits={10} />
                 
                 {/* Original function (just absolute for example, |x|/2) */}
                 <path d={generatePath(x => Math.abs(x)/2, 15, 15, 150, 150)} stroke="#9ca3af" strokeWidth="2" strokeDasharray="4 4" fill="none" />
                 <circle cx={150 + (-4)*15} cy={150 - (2)*15} r={4} fill="#9ca3af" />
                 <circle cx={150 + (0)*15} cy={150 - (0)*15} r={4} fill="#9ca3af" />
                 <circle cx={150 + (4)*15} cy={150 - (2)*15} r={4} fill="#9ca3af" />

                 {/* Transformed func absolute ( |2x|/2 = |x| )*/}
                 {step === 2 && (
                    <>
                      <path d={generatePath(x => Math.abs(2*x)/2, 15, 15, 150, 150)} stroke="#059669" strokeWidth="3" fill="none" className="animate-in fade-in duration-1000" />
                      <circle cx={150 + (-2)*15} cy={150 - (2)*15} r={5} fill="#059669" />
                      <circle cx={150 + (0)*15} cy={150 - (0)*15} r={5} fill="#059669" />
                      <circle cx={150 + (2)*15} cy={150 - (2)*15} r={5} fill="#059669" />
                    </>
                 )}
             </div>
             {step === 2 && (
                 <p className="mt-4 text-center text-sm text-gray-600">The green line is <strong className="text-emerald-700">y = |2x|/2</strong>,<br/>which compressed horizontally by half.</p>
             )}
          </div>
       </div>
    </div>
  );
}


// Combined Scaling View
const CombinedScalingSection = ({ onComplete }: { onComplete: () => void }) => {
  const [step, setStep] = useState(1);
  const [r1x, setR1x] = useState(''); const [r1y, setR1y] = useState('');
  const [r2x, setR2x] = useState(''); const [r2y, setR2y] = useState('');
  const [r3x, setR3x] = useState(''); const [r3y, setR3y] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const checkMapping = () => {
     let isCorrect = true;
     // Exercise: y = 3 * f(0.5 * x)
     // Vertical stretching by 3 (y * 3)
     // Horizontal stretching by 2 (x / 0.5 = x * 2)
     // base points: (-2, 1), (0, 0), (2, 1) -> (2x, 3y) -> (-4, 3), (0, 0), (4, 3)
     if (parseFloat(r1x) !== -4 || parseFloat(r1y) !== 3) isCorrect = false;
     if (parseFloat(r2x) !== 0 || parseFloat(r2y) !== 0) isCorrect = false;
     if (parseFloat(r3x) !== 4 || parseFloat(r3y) !== 3) isCorrect = false;

     if (isCorrect) {
        setStep(2);
        setErrorMsg('');
     } else {
        setErrorMsg('Please re-check your point mapping! (Horizontal: အထဲက 1/2 ဆိုရင် 1/(1/2)=2 နဲ့မြှောက်၊ Vertical: အပြင်က 3 နဲ့မြှောက်)');
     }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border animate-in slide-in-from-right">
       <div className="flex justify-between items-center mb-6">
         <h2 className="text-2xl font-bold flex items-center gap-2"><Scaling className="text-purple-600" /> Combined Scaling</h2>
       </div>

       <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
             <div className="bg-purple-50 p-5 rounded-xl text-gray-800 leading-relaxed border border-purple-100">
                <h3 className="font-bold text-purple-900 text-lg mb-2">Honest logic နှင့် Liar logic နှစ်ခုပေါင်း</h3>
                <p className="mb-2"><strong>Equation:</strong> <span className="font-mono bg-white px-2 py-1 rounded">y = p &middot; f(q &middot; x)</span></p>
                <p className="mb-4"><strong>Point Mapping:</strong> <span className="font-mono bg-white px-2 py-1 rounded">(x, y) &rarr; (x/q, p &middot; y)</span></p>
                <p className="text-sm">Horizontal တွင် x ကို (1/q) ဖြင့်မြှောက်ပြီး၊ Vertical တွင် y ကို p ဖြင့် တစ်ပြိုင်နက်တည်း မြှောက်ရပါမည်။</p>
             </div>

             <div className="bg-gray-50 border p-5 rounded-xl">
                 <h4 className="font-bold mb-3 text-lg">Practice Problem (အလေ့အကျင့်)</h4>
                 <p className="mb-3">Base function <code className="bg-white px-1">f(x)</code> တွင် အောက်ပါအမှတ်များ ရှိသည်ဆိုပါစို့။</p>
                 <p className="mb-4"><strong>y = 3 &middot; f((1/2)x)</strong> အတွက် အမှတ်သစ်များကို ရှာပါ။</p>
                 
                 <table className="w-full text-center">
                    <thead>
                       <tr className="bg-gray-200">
                         <th className="py-2">Original (x, y)</th>
                         <th className="py-2">New (x/(1/2), 3y)</th>
                       </tr>
                    </thead>
                    <tbody>
                       <tr className="border-b">
                         <td className="py-2">(-2, 1)</td>
                         <td className="py-2 inline-flex gap-1 items-center justify-center w-full">
                           ( <input type="number" className="w-12 border text-center p-1" value={r1x} onChange={e=>setR1x(e.target.value)} disabled={step===2} /> , 
                           <input type="number" className="w-12 border text-center p-1" value={r1y} onChange={e=>setR1y(e.target.value)} disabled={step===2}/> )
                         </td>
                       </tr>
                       <tr className="border-b">
                         <td className="py-2">(0, 0)</td>
                         <td className="py-2 inline-flex gap-1 items-center justify-center w-full">
                           ( <input type="number" className="w-12 border text-center p-1" value={r2x} onChange={e=>setR2x(e.target.value)} disabled={step===2}/> , 
                           <input type="number" className="w-12 border text-center p-1" value={r2y} onChange={e=>setR2y(e.target.value)} disabled={step===2}/> )
                         </td>
                       </tr>
                       <tr className="border-b">
                         <td className="py-2">(2, 1)</td>
                         <td className="py-2 inline-flex gap-1 items-center justify-center w-full">
                           ( <input type="number" className="w-12 border text-center p-1" value={r3x} onChange={e=>setR3x(e.target.value)} disabled={step===2}/> , 
                           <input type="number" className="w-12 border text-center p-1" value={r3y} onChange={e=>setR3y(e.target.value)} disabled={step===2}/> )
                         </td>
                       </tr>
                    </tbody>
                 </table>
                 
                 {errorMsg && <p className="text-red-500 font-bold text-sm mt-3">{errorMsg}</p>}

                 {step === 1 && (
                     <button onClick={checkMapping} className="mt-4 w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded">
                        Check Points
                     </button>
                 )}
                 {step === 2 && (
                     <div className="mt-4 p-3 bg-green-100 text-green-800 rounded font-bold flex items-center justify-between">
                        <span>Awesome! Both horizontal stretched and vertical stretched!</span>
                        <button onClick={onComplete} className="px-4 py-1 bg-green-600 hover:bg-green-700 text-white rounded">Done</button>
                     </div>
                 )}
             </div>
          </div>
          
          <div className="flex flex-col items-center">
             <div className="relative w-[300px] h-[300px] border shadow-sm rounded-lg overflow-hidden flex-shrink-0">
                 <GridWithAxes scale={15} cx={150} cy={150} size={300} maxUnits={10} />
                 
                 {/* Original function (parabola x^2 / 4) -> points at -2 is 1, 0 is 0, 2 is 1 */}
                 <path d={generatePath(x => (x*x)/4, 15, 15, 150, 150)} stroke="#9ca3af" strokeWidth="2" strokeDasharray="4 4" fill="none" />
                 <circle cx={150 + (-2)*15} cy={150 - (1)*15} r={4} fill="#9ca3af" />
                 <circle cx={150 + (0)*15} cy={150 - (0)*15} r={4} fill="#9ca3af" />
                 <circle cx={150 + (2)*15} cy={150 - (1)*15} r={4} fill="#9ca3af" />

                 {/* Transformed func: 3 * ((0.5x)^2 / 4) = 3 * (x^2 / 16) = 3/16 x^2 */}
                 {step === 2 && (
                    <>
                      <path d={generatePath(x => 3 * ((0.5*x)*(0.5*x))/4, 15, 15, 150, 150)} stroke="#7c3aed" strokeWidth="3" fill="none" className="animate-in fade-in duration-1000" />
                      <circle cx={150 + (-4)*15} cy={150 - (3)*15} r={5} fill="#7c3aed" />
                      <circle cx={150 + (0)*15} cy={150 - (0)*15} r={5} fill="#7c3aed" />
                      <circle cx={150 + (4)*15} cy={150 - (3)*15} r={5} fill="#7c3aed" />
                    </>
                 )}
             </div>
             {step === 2 && (
                 <p className="mt-4 text-center text-sm text-gray-600">The purple line is horizontal stretch x2,<br/>and vertical stretch x3.</p>
             )}
          </div>
       </div>
    </div>
  );
}

interface Exercise {
  id: number;
  baseFormula: string;
  type: 'VERTICAL' | 'HORIZONTAL' | 'COMBINED';
  scaledFormula: string;
  fn: (x: number) => number;
  point: [number, number];
  newPoint: [number, number];
  desc: string;
}

const practiceExercises: Exercise[] = [
  { id: 1, baseFormula: 'y = x²', type: 'VERTICAL', scaledFormula: 'y = 2x²', fn: (x) => 2*x*x, point: [2, 4], newPoint: [2, 8], desc: 'Vertical Stretching: y ကို 2 နဲ့မြှောက်ပါ' },
  { id: 2, baseFormula: 'y = |x|', type: 'HORIZONTAL', scaledFormula: 'y = |3x|', fn: (x) => Math.abs(3*x), point: [6, 6], newPoint: [2, 6], desc: 'Horizontal Compression: x ကို 3 နဲ့စားပါ (x * 1/3)' },
  { id: 3, baseFormula: 'y = x³', type: 'VERTICAL', scaledFormula: 'y = (1/2)x³', fn: (x) => 0.5*x*x*x, point: [2, 8], newPoint: [2, 4], desc: 'Vertical Compression: y ကို 1/2 နဲ့မြှောက်ပါ (2 ဖြင့်စားပါ)' },
  { id: 4, baseFormula: 'y = √x', type: 'HORIZONTAL', scaledFormula: 'y = √(x/4)', fn: (x) => x>=0?Math.sqrt(x/4):NaN, point: [1, 1], newPoint: [4, 1], desc: 'Horizontal Stretching: x ကို 4 နဲ့မြှောက်ပါ (x / (1/4))' },
  { id: 5, baseFormula: 'y = -x', type: 'COMBINED', scaledFormula: 'y = 3(-(2x))', fn: (x) => 3*(-(2*x)), point: [2, -2], newPoint: [1, -6], desc: 'Combined: x ကို 2 နဲ့စားပါ၊ y ကို 3 နဲ့မြှောက်ပါ' }
];

const ScalingPracticeSection = ({ onComplete }: { onComplete: () => void }) => {
  const [currentEx, setCurrentEx] = useState(0);
  const [answerX, setAnswerX] = useState('');
  const [answerY, setAnswerY] = useState('');
  const [feedback, setFeedback] = useState<'IDLE' | 'CORRECT' | 'INCORRECT'>('IDLE');

  const ex = practiceExercises[currentEx];

  const handleCheckPractice = () => {
      const px = parseFloat(answerX);
      const py = parseFloat(answerY);
      if (px === ex.newPoint[0] && py === ex.newPoint[1]) {
          setFeedback('CORRECT');
      } else {
          setFeedback('INCORRECT');
      }
  };

  const handleNextPractice = () => {
      if (currentEx < practiceExercises.length - 1) {
          setCurrentEx(p => p + 1);
          setAnswerX('');
          setAnswerY('');
          setFeedback('IDLE');
      } else {
          onComplete();
      }
  };

  return (
    <section className="bg-pink-50 border-2 border-pink-400/30 p-6 md:p-8 rounded-2xl shadow-sm relative overflow-hidden animate-in fade-in">
       <div className="flex justify-between items-end mb-6 border-b border-pink-400/20 pb-4">
         <div>
             <h2 className="text-2xl font-bold text-pink-700 mb-1">Practice Problems</h2>
             <p className="text-gray-600">Find the new scaled points.</p>
         </div>
         <div className="text-sm font-bold bg-white text-pink-700 px-4 py-2 rounded-full shadow-sm border border-pink-200">
             Exercise {currentEx + 1} of {practiceExercises.length}
         </div>
       </div>

       <div className="grid md:grid-cols-[1fr_minmax(0,350px)] gap-8 items-start">
         <div className="bg-white p-6 rounded-2xl shadow-sm border border-pink-100">
             <p className="text-lg text-gray-700 mb-4">
               Base function <strong className="font-mono text-pink-600">{ex.baseFormula}</strong> ၏ အမှတ်သည် <strong className="font-mono px-1 border rounded bg-gray-50">{`(${ex.point[0]}, ${ex.point[1]})`}</strong> ဖြစ်သည်။
             </p>
             
             <div className="bg-pink-50/50 p-4 rounded-xl border border-pink-100 mb-6 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <span className="font-bold text-pink-800">Scaled Equation: </span> 
                    <span className="font-mono font-bold text-lg bg-white px-2 py-1 rounded shadow-sm">{ex.scaledFormula}</span>
                </div>
                <div className="text-sm text-gray-600">
                    <span className="font-bold text-gray-800">Type:</span> <span className="uppercase font-bold underline decoration-pink-300">{ex.type} SCALING</span>
                </div>
             </div>
             
             <div className="flex flex-col gap-4 mb-6">
               <label className="font-bold text-gray-700">New Point (အမှတ်အသစ်):</label>
               <div className="flex items-center text-3xl font-mono text-gray-500">
                   (
                   <input type="number" value={answerX} 
                     onChange={e => {setAnswerX(e.target.value); setFeedback('IDLE');}}
                     onKeyDown={e => { if (e.key === 'Enter' && answerX !== '' && answerY !== '') handleCheckPractice(); }}
                     placeholder="x" className="w-24 h-16 text-center mx-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 outline-none" disabled={feedback === 'CORRECT'} />
                   , 
                   <input type="number" value={answerY} 
                     onChange={e => {setAnswerY(e.target.value); setFeedback('IDLE');}}
                     onKeyDown={e => { if (e.key === 'Enter' && answerX !== '' && answerY !== '') handleCheckPractice(); }}
                     placeholder="y" className="w-24 h-16 text-center mx-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 outline-none" disabled={feedback === 'CORRECT'} />
                   )
               </div>
             </div>
             
             {feedback !== 'CORRECT' ? (
               <button onClick={handleCheckPractice} disabled={answerX === '' || answerY === ''}
                   className="w-full bg-pink-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-pink-700 transition">
                   Check Answer
               </button>
             ) : (
               <div className="animate-in fade-in slide-in-from-bottom-4">
                   <div className="p-4 bg-green-50 text-green-800 rounded-xl border border-green-200 mb-4 font-medium flex items-center gap-3">
                     <CheckCircle2 className="text-green-600" />
                     <span>မှန်ပါတယ်။ Graph ပြောင်းလဲသွားပုံကို ဘေးမှာ လေ့လာကြည့်ပါ။</span>
                   </div>
                   <button onClick={handleNextPractice}
                     className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition">
                     {currentEx === practiceExercises.length - 1 ? 'Go to Menu' : 'Next Exercise'} <ArrowRight size={20} />
                   </button>
               </div>
             )}
             {feedback === 'INCORRECT' && (
               <div className="mt-4 p-4 text-red-600 bg-red-50 rounded-xl border border-red-100 text-sm">
                  💡 <b>Tip:</b> {ex.desc}
               </div>
             )}
         </div>

         <div className="bg-white p-4 flex flex-col items-center justify-center rounded-2xl shadow-sm border border-pink-100">
             <div className="relative w-full max-w-[280px] aspect-square rounded-xl overflow-hidden border">
                 <GridWithAxes scale={14} cx={140} cy={140} size={280} maxUnits={10} />
                 
                 <path d={generatePath(x => {
                   if (ex.baseFormula.includes('x²')) return x*x;
                   if (ex.baseFormula.includes('|x|')) return Math.abs(x);
                   if (ex.baseFormula.includes('x³')) return x*x*x;
                   if (ex.baseFormula.includes('√x')) return x>=0?Math.sqrt(x):NaN;
                   if (ex.baseFormula.includes('-x')) return -x;
                   return x;
                 }, 14, 14, 140, 140)} stroke="#9ca3af" strokeWidth="2" strokeDasharray="4 4" fill="none" />
                 
                 <circle cx={140 + ex.point[0]*14} cy={140 - ex.point[1]*14} r={6} fill="#9ca3af" className="animate-in zoom-in" />
                 
                 {answerX !== '' && answerY !== '' && feedback === 'IDLE' && (
                     <circle cx={140 + parseFloat(answerX)*14} cy={140 - parseFloat(answerY)*14} r={6} fill="#f43f5e" className="animate-pulse" />
                 )}

                 {feedback === 'CORRECT' && (
                    <>
                      <path d={generatePath(ex.fn, 14, 14, 140, 140)} stroke="#db2777" strokeWidth="2" fill="none" className="animate-in fade-in duration-1000" />
                      <circle cx={140 + ex.newPoint[0]*14} cy={140 - ex.newPoint[1]*14} r={6} fill="#db2777" className="animate-ping once" />
                      <circle cx={140 + ex.newPoint[0]*14} cy={140 - ex.newPoint[1]*14} r={6} fill="#be185d" />
                      <line x1={140 + ex.point[0]*14} y1={140 - ex.point[1]*14} x2={140 + ex.newPoint[0]*14} y2={140 - ex.newPoint[1]*14} stroke="#db2777" strokeDasharray="4 4" opacity={0.5} />
                    </>
                 )}
             </div>
             {feedback === 'CORRECT' && (
                 <p className="text-xs text-center mt-4 text-pink-700 font-bold">
                     ({ex.point[0]}, {ex.point[1]}) &rarr; ({ex.newPoint[0]}, {ex.newPoint[1]})
                 </p>
             )}
         </div>
       </div>
    </section>
  );
};

