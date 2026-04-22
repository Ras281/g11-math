import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

interface Props {
  onBack: () => void;
}

type Exercise = {
  id: number;
  baseFormula: string;
  translatedFormula: string;
  fn: (x: number) => number;
  point: [number, number];
};

const exercises: Exercise[] = [
  {
    id: 1,
    baseFormula: 'y = √x',
    translatedFormula: 'y = √(-x)',
    fn: (x) => (x >= 0 ? Math.sqrt(x) : NaN),
    point: [4, 2],
  },
  {
    id: 2,
    baseFormula: 'y = x³',
    translatedFormula: 'y = (-x)³',
    fn: (x) => x * x * x,
    point: [2, 8],
  },
  {
    id: 3,
    baseFormula: 'y = (x-2)²',
    translatedFormula: 'y = (-x-2)²',
    fn: (x) => Math.pow(x - 2, 2),
    point: [4, 4],
  },
  {
    id: 4,
    baseFormula: 'y = 2x+1',
    translatedFormula: 'y = 2(-x)+1',
    fn: (x) => 2 * x + 1,
    point: [2, 5],
  },
  {
    id: 5,
    baseFormula: 'y = |x-3|',
    translatedFormula: 'y = |-x-3|',
    fn: (x) => Math.abs(x - 3),
    point: [5, 2],
  },
];

const generatePath = (f: (x: number) => number) => {
  let d = "";
  let first = true;
  for (let i = 0; i <= 200; i++) {
    let x = -10 + (i * 0.1);
    let y = f(x);
    if (isNaN(y) || y < -100 || y > 100) {
      first = true;
      continue;
    }
    const px = 150 + x * 15;
    const py = 150 - y * 15;
    if (first) {
      d += `M ${px},${py} `;
      first = false;
    } else {
       d += `L ${px},${py} `;
    }
  }
  return d;
};

export const ReflectionYLesson: React.FC<Props> = ({ onBack }) => {
  const [currentEx, setCurrentEx] = useState(0);
  const [answerX, setAnswerX] = useState('');
  const [answerY, setAnswerY] = useState('');
  const [feedback, setFeedback] = useState<'IDLE' | 'CORRECT' | 'INCORRECT'>('IDLE');

  const ex = exercises[currentEx];
  const isComplete = currentEx >= exercises.length;

  const handleCheck = () => {
    if (isComplete) return;
    const parsedX = parseFloat(answerX);
    const parsedY = parseFloat(answerY);
    
    // For y-axis reflection, x becomes -x
    if (parsedX === -ex.point[0] && parsedY === ex.point[1]) {
      setFeedback('CORRECT');
    } else {
      setFeedback('INCORRECT');
    }
  };

  const handleNext = () => {
    setCurrentEx(c => c + 1);
    setAnswerX('');
    setAnswerY('');
    setFeedback('IDLE');
  };

  const renderMiniGraph = () => {
    if (isComplete) return null;
    const mapX = (x: number) => 150 + x * 15;
    const mapY = (y: number) => 150 - y * 15;
    
    const basePath = generatePath(ex.fn);
    const shiftedPath = generatePath((x) => ex.fn(-x));

    const gridLines = [];
    for(let i = -10; i <= 10; i++) {
       gridLines.push(<line key={`h${i}`} x1={0} y1={mapY(i)} x2={300} y2={mapY(i)} stroke="#f0f0f0" />);
       gridLines.push(<line key={`v${i}`} x1={mapX(i)} y1={0} x2={mapX(i)} y2={300} stroke="#f0f0f0" />);
    }

    return (
      <svg width="100%" viewBox="0 0 300 300" className="bg-white rounded-xl shadow-sm border border-gray-200">
        {gridLines}
        {/* Axes */}
        <line x1={0} y1={150} x2={300} y2={150} stroke="#94a3b8" strokeWidth={2} />
        <line x1={150} y1={0} x2={150} y2={300} stroke="#94a3b8" strokeWidth={2} />

        {/* Base Graph */}
        <path d={basePath} fill="none" stroke="#cbd5e1" strokeWidth="3" />
        
        {/* Original Point */}
        <circle cx={mapX(ex.point[0])} cy={mapY(ex.point[1])} r={5} fill="#64748b" />
        <text 
            x={mapX(ex.point[0]) + (ex.point[0] > 0 ? -10 : 10)} 
            y={mapY(ex.point[1]) - 10} 
            fontSize="14" fill="#475569" fontWeight="bold"
            textAnchor={ex.point[0] > 0 ? "end" : "start"}
        >
          ({ex.point[0]}, {ex.point[1]})
        </text>

        {/* Translated Graph (Only show when correct) */}
        {feedback === 'CORRECT' && (
          <>
            <path d={shiftedPath} fill="none" stroke="#9333ea" strokeWidth="3" className="animate-in fade-in duration-700" />
            
            {/* Arrow indicating translation */}
            <line 
              x1={mapX(ex.point[0])} y1={mapY(ex.point[1])} 
              x2={mapX(-ex.point[0])} y2={mapY(ex.point[1])} 
              stroke="#9333ea" strokeWidth="2" strokeDasharray="4"
              markerEnd="url(#arrow-y)"
              className="animate-in slide-in-from-right duration-500"
            />
            
            {/* New Translated Point */}
            <circle cx={mapX(-ex.point[0])} cy={mapY(ex.point[1])} r={6} fill="#7e22ce" className="animate-in zoom-in duration-500 delay-300" />
            <text 
                x={mapX(-ex.point[0]) + (ex.point[0] > 0 ? 10 : -10)} 
                y={mapY(ex.point[1]) - 10} 
                fontSize="14" fill="#7e22ce" fontWeight="bold" className="animate-in fade-in duration-500 delay-300"
                textAnchor={ex.point[0] > 0 ? "start" : "end"}
            >
              ({-ex.point[0]}, {ex.point[1]})
            </text>
          </>
        )}

        <defs>
          <marker id="arrow-y" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#9333ea" />
          </marker>
        </defs>
      </svg>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      <header className="flex-none h-[64px] bg-white border-b border-[#e0e0e0] px-6 flex items-center shrink-0">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors">
          <ArrowLeft size={20} />
          <span>Back to Reflections</span>
        </button>
        <div className="w-[1px] h-6 bg-gray-300 mx-4" />
        <h1 className="text-[1.25rem] font-semibold text-purple-600">
          Reflection on the y-axis <span className="font-mono bg-purple-50 text-purple-800 px-2 py-1 rounded ml-2 text-[1.1rem]">y = f(-x)</span>
        </h1>
      </header>
      
      <main className="flex-1 overflow-y-auto p-6 md:p-10 flex justify-center">
        <div className="max-w-6xl w-full space-y-8 pb-12">
          
          <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-6 border-b pb-3">1. Concept (သဘောတရား)</h2>
            <div className="flex flex-col md:flex-row gap-8 text-gray-700 leading-relaxed tracking-wide">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-purple-600 mb-2">English:</h3>
                <p>A reflection on the y-axis flips the graph horizontally across the y-axis. The negative sign is applied inside the function <code className="font-mono font-bold text-purple-600">f(-x)</code>, changing the x-values.</p>
                <p className="mt-3 bg-purple-50/50 p-3 rounded-lg border border-purple-100">The y-coordinate stays exactly the same, and the x-coordinate changes its sign: <br/><strong className="text-purple-700">(x, y) &rarr; (-x, y)</strong></p>
              </div>
              <div className="hidden md:block w-px bg-gray-200" />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-purple-600 mb-2">Burmese (မြန်မာ):</h3>
                <p>Y-ဝင်ရိုးပေါ်မူတည်ပြီး ဘယ်ညာလှန်လိုက်တာကို Reflection on the y-axis လို့ခေါ်ပါတယ်။ ညီမျှခြင်းအရ <code className="font-mono font-bold text-purple-600">y = f(-x)</code> လို့ရေးပါတယ်။</p>
                <p className="mt-3 bg-purple-50/50 p-3 rounded-lg border border-purple-100">y-တန်ဖိုး လုံးဝမပြောင်းလဲဘဲ၊ x-တန်ဖိုး ရဲ့ လက္ခဏာ (sign) သာ ပြောင်းသွားပါမယ်။<br/><strong className="text-purple-700">(x, y) &rarr; (-x, y)</strong></p>
              </div>
            </div>

            <div className="mt-8 p-5 bg-purple-50/80 border-l-4 border-purple-500 rounded-r-xl shadow-sm">
              <h4 className="flex items-center gap-2 text-lg font-bold text-purple-700 mb-2">
                💡 လွယ်ကူစွာ မှတ်မိရန် (Short Hook)
              </h4>
              <p className="text-[1.1rem] text-gray-800 font-bold mb-3">
                "အထဲမှာ အနှုတ်ဆိုရင် x ကိုပြောင်း"
              </p>
              <div className="bg-white p-4 rounded-lg border border-purple-200">
                <p className="text-gray-700 leading-relaxed">
                  ဒီနေရာမှာ အနှုတ်လက္ခဏာက <code className="font-mono text-purple-600 mx-1">f(-x)</code> ဆိုပြီး <b>ကွင်းအထဲမှာ</b> ရှိနေပါတယ်။<br/>
                  ဒါကြောင့် အမှတ်တွေတွက်တဲ့အခါ y တန်ဖိုးကို နဂိုအတိုင်းထားပြီး <b>x-တန်ဖိုးကိုသာ</b> လက္ခဏာပြောင်း (အပေါင်းဆို အနှုတ်၊ အနှုတ်ဆို အပေါင်း) ပေးလိုက်ပါ။
                </p>
              </div>
            </div>
          </section>

          <section className="bg-purple-50 border-2 border-purple-400/30 p-6 md:p-8 rounded-2xl shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-2 h-full bg-purple-500" />
            <div className="flex justify-between items-end mb-6 border-b border-purple-400/20 pb-4">
               <div>
                  <h2 className="text-2xl font-bold text-purple-700 mb-1">
                    2. Practice Problems (လေ့ကျင့်ခန်းများ)
                  </h2>
                  <p className="text-gray-600">Apply y-axis reflection to find the new point and see the graph update.</p>
               </div>
               {!isComplete && (
                  <div className="text-sm font-bold bg-white text-purple-700 px-4 py-2 rounded-full shadow-sm border border-purple-200">
                    Exercise {currentEx + 1} of {exercises.length}
                  </div>
               )}
            </div>
            
            {isComplete ? (
               <div className="bg-white p-10 rounded-2xl text-center border border-green-200 shadow-sm">
                  <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                     <CheckCircle2 size={48} />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-2">Lesson Completed!</h3>
                  <p className="text-gray-600 text-lg mb-6">You have successfully mastered Reflection on the y-axis!</p>
                  <button 
                     onClick={onBack}
                     className="bg-purple-600 text-white px-8 py-3 rounded-xl font-bold text-lg hover:bg-purple-700 transition"
                  >
                     Return to Menu
                  </button>
               </div>
            ) : (
               <div className="grid md:grid-cols-[1fr_minmax(0,350px)] gap-8 items-start">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-purple-100">
                     <p className="text-lg text-gray-700 mb-4">
                        Given the base function <strong className="font-mono text-purple-600">{ex.baseFormula}</strong>, a point on the graph is <strong className="font-mono px-1 border rounded bg-gray-50">{`(${ex.point[0]}, ${ex.point[1]})`}</strong>.
                     </p>
                     <p className="text-lg text-gray-700 mb-2 bg-purple-50/50 p-4 rounded-xl border border-purple-100">
                        The function is reflected on the y-axis: <br/>
                        <strong className="font-mono text-purple-700 text-2xl mt-2 block">{ex.translatedFormula}</strong>
                     </p>
                     <p className="text-gray-500 text-sm mb-6 px-1">
                        (Hint: The minus is inside, so it affects <strong>x</strong>. Change the sign of x.)
                     </p>
                     
                     <div className="flex flex-col gap-4 mb-6">
                        <label className="font-bold text-gray-700">New Point (အမှတ်အသစ်):</label>
                        <div className="flex items-center text-3xl font-mono text-gray-500">
                           (
                           <input 
                             type="number" 
                             value={answerX}
                             onChange={e => {setAnswerX(e.target.value); setFeedback('IDLE');}}
                             placeholder="x" 
                             className="w-24 h-16 text-center mx-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:text-purple-600 outline-none transition-colors"
                             disabled={feedback === 'CORRECT'}
                           />
                           , 
                           <input 
                             type="number" 
                             value={answerY}
                             onChange={e => {setAnswerY(e.target.value); setFeedback('IDLE');}}
                             placeholder="y" 
                             className="w-24 h-16 text-center mx-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:text-purple-600 outline-none transition-colors"
                             disabled={feedback === 'CORRECT'}
                           />
                           )
                        </div>
                     </div>
                     
                     {feedback !== 'CORRECT' ? (
                        <button 
                           onClick={handleCheck}
                           disabled={answerX === '' || answerY === ''}
                           className="w-full bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-purple-700 transition shadow-sm active:scale-[0.98]"
                        >
                           Check Answer
                        </button>
                     ) : (
                        <div className="animate-in fade-in slide-in-from-bottom-4">
                           <div className="p-4 bg-green-50 text-green-800 rounded-xl border border-green-200 mb-4 font-medium flex items-center gap-3">
                              <CheckCircle2 className="text-green-600" />
                              <span>မှန်ပါတယ်! y-ဝင်ရိုးကိုကျော်ပြီး ဘယ်ညာပြောင်းပြန်လှန်သွားတာကို လေ့လာကြည့်ပါ။</span>
                           </div>
                           <button 
                              onClick={handleNext}
                              className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition shadow-sm active:scale-[0.98]"
                           >
                              Next Exercise <ArrowRight size={20} />
                           </button>
                        </div>
                     )}

                     {feedback === 'INCORRECT' && (
                        <div className="mt-4 p-4 text-red-600 bg-red-50 rounded-xl border border-red-100 flex items-start gap-2 animate-in fade-in">
                           <span className="text-xl">💡</span>
                           <span className="text-sm font-medium">မှားနေပါတယ်။ Reflection on y-axis မှာ y-တန်ဖိုး လုံးဝ မပြောင်းပါဘူး။ x-တန်ဖိုးကိုသာ လက္ခဏာ (sign) ပြောင်းပေးရပါမယ်။</span>
                        </div>
                     )}
                  </div>

                  <div className="flex flex-col items-center">
                     <div className="w-full max-w-[350px] aspect-square">
                        {renderMiniGraph()}
                     </div>
                     <p className="mt-4 font-mono text-gray-500 text-sm">Graph Visualization</p>
                  </div>
               </div>
            )}
          </section>

        </div>
      </main>
    </div>
  );
}
