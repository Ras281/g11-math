import React, { useState, useEffect } from 'react';
import { MathFunctionDef } from '../data/functionsData';
import { Check, ChevronRight, PenTool, MousePointer2 } from 'lucide-react';

interface Props {
  funcDef: MathFunctionDef;
  phase: 'TABLE' | 'PLOT' | 'DRAW' | 'DONE';
  tableMode: 'FIND_Y' | 'FIND_XY';
  solvedTableCount: number;
  onSolveRow: (x: number) => void;
  onEditRow: (idx: number) => void;
  plottedCount: number;
  onNextFunction: () => void;
  hasNextFunction: boolean;
}

export function TutorPanel({
  funcDef, phase, tableMode, solvedTableCount, onSolveRow, onEditRow, plottedCount, onNextFunction, hasNextFunction
}: Props) {
  const [yInputs, setYInputs] = useState<string[]>(funcDef.pointsToSolve.map(() => ""));
  const [xInputs, setXInputs] = useState<string[]>(funcDef.pointsToSolve.map(x => tableMode === 'FIND_Y' ? x.toString() : ""));
  const [errorMsg, setErrorMsg] = useState("");

  // Focus management effect
  useEffect(() => {
    if (phase === 'TABLE') {
        const targetId = tableMode === 'FIND_XY' ? `x-input-${solvedTableCount}` : `y-input-${solvedTableCount}`;
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            targetElement.focus();
        }
    }
  }, [solvedTableCount, phase, tableMode]);

  const handleYChange = (idx: number, val: string) => {
    const newInputs = [...yInputs];
    newInputs[idx] = val;
    setYInputs(newInputs);
    setErrorMsg("");
  };

  const handleXChange = (idx: number, val: string) => {
    const newInputs = [...xInputs];
    newInputs[idx] = val;
    setXInputs(newInputs);
    setErrorMsg("");
  };

  const checkTable = () => {
    let allCorrect = true;
    let resolvedX = 0;

    for (let i = 0; i <= solvedTableCount; i++) {
        if (i === solvedTableCount) {
             const rawX = xInputs[i]?.trim() || "";
             const rawY = yInputs[i]?.trim() || "";
             
             // Function to safely parse fraction strings
             const parseVal = (val: string) => {
                 if (val.includes('/')) {
                     const parts = val.split('/');
                     if (parts.length === 2) {
                         const num = parseFloat(parts[0]);
                         const den = parseFloat(parts[1]);
                         if (!isNaN(num) && !isNaN(den) && den !== 0) {
                             return num / den;
                         }
                     }
                 }
                 return parseFloat(val);
             };

             const parsedX = parseVal(rawX);
             resolvedX = parsedX;

             if (tableMode === 'FIND_XY') {
                 if (rawX === "" || isNaN(parsedX)) {
                     allCorrect = false;
                     setErrorMsg("x တန်ဖိုးကို ထည့်သွင်းပါ။");
                     break;
                 }
                 const [min, max] = funcDef.domain;
                 if (parsedX < min || parsedX > max) {
                     allCorrect = false;
                     setErrorMsg(`x တန်ဖိုးသည် ${min} နှင့် ${max} အကြားတွင်သာ ရှိရပါမည်။`);
                     break;
                 }
                 
                 // Check uniqueness
                 const prevUsed = xInputs.slice(0, i).map(parseVal);
                 if (prevUsed.includes(parsedX)) {
                     allCorrect = false;
                     setErrorMsg("ဤ x တန်ဖိုးကို အသုံးပြုပြီးပါပြီ။ အခြားတန်ဖိုးတစ်ခု ရွေးချယ်ပါ။");
                     break;
                 }
             }

             const expectedY = funcDef.calcY(parsedX);

             if (isNaN(expectedY)) {
                 if (rawY === '-' || rawY.toLowerCase() === 'undefined') {
                     // correct
                 } else {
                     allCorrect = false;
                     setErrorMsg(`x = ${parsedX} ဖြစ်သောအခါ စားလို့မရပါ (Undefined)။ '-' ဟုသာ ရေးပါ။`);
                     break;
                 }
             } else {
                 const parsedY = parseVal(rawY);
                 if (isNaN(parsedY) || Math.abs(parsedY - expectedY) > 0.05) {
                     allCorrect = false;
                     setErrorMsg(`x = ${parsedX} ဖြစ်သောအခါ... ${funcDef.hint(parsedX)}`);
                     break;
                 }
             }
        }
    }
    
    if (allCorrect) {
       setErrorMsg("");
       onSolveRow(resolvedX);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative p-6 overflow-y-auto custom-scrollbar">
        <div className="bg-[#e8f0fe] p-4 rounded-lg border-l-4 border-[#1a73e8] mb-6">
            <p className="text-[#185abc] text-[0.95rem] font-medium leading-relaxed">
                {phase === 'TABLE' && tableMode === 'FIND_Y' && `ညွှန်ကြားချက်- Function ${funcDef.equation} အတွက် ပေးထားသော x တန်ဖိုးများမှ y တန်ဖိုးများကို ရှာ၍ ဇယားဖြည့်ပါ။`}
                {phase === 'TABLE' && tableMode === 'FIND_XY' && `ညွှန်ကြားချက်- Function ${funcDef.equation} အတွက် သင်စိတ်ကြိုက် x တန်ဖိုးများကို ထည့်သွင်း၍ y တန်ဖိုးများကို ရှာပါ။ (x တန်ဖိုး မတူညီပါစေနှင့်)`}
                {phase === 'PLOT' && plottedCount === 0 && `အဖြေမှန်ကန်ပါသည်။\n\nပထမဆုံးအမှတ်ကို ညာဘက် Graph ပေါ်တွင် ပြာရောင်အဝိုင်းဖြင့် ပြသထားပါသည်။ သင်၏ Mouse/လက်ချောင်း ဖြင့် Graph ပေါ်တွင် ထောက်ပြီး ထိုနေရာကို တိတိကျကျ ကလစ်နှိပ်ပါ။`}
                {phase === 'PLOT' && plottedCount > 0 && `ကောင်းပါတယ်။ နောက်ထပ် ဇယားထဲက အမှတ်ကို Graph ပေါ်မှာ ကိုယ်တိုင်ရှာပြီး အမှတ်ချပါ။\n(အရိပ်အမြွက် - ဇယားထဲပါရှိသော x တန်ဖိုးနှင့် y တန်ဖိုး ဆုံရာ မျဉ်းကျစီကို ရှာနှိပ်ပါ)`}
                {phase === 'DRAW' && `ဂွတ်ဂျော့ဘ်! 👏 \nယခု Graph ပေါ်ရှိ မီးခိုးရောင် မျဉ်းအထူလေးပေါ်တွင် မောက်စ် (သို့) လက်ချောင်းကို ဖိကျိတ်၍ လမ်းကြောင်းအတိုင်း ပုံဆွဲကြည့်ပါ။ \n(ညွှန်ပြထားသော အနီရောင်မြှားခေါင်းလေးမှ စတင်ဆွဲပါ)`}
                {phase === 'DONE' && `ပြီးပြည့်စုံပါသည်။ Function ၏ မျဉ်းကြောင်းအမှန် ပြာရောင်ကို Graph တွင် မြင်ရပါပြီ။ နောက်တစ်ခုကို ဆက်သွားနိုင်ပါပြီ။`}
            </p>
        </div>

        <table className="w-full border-collapse mb-6">
            <thead>
                <tr>
                    <th className="bg-[#f1f3f4] text-center p-3 border border-[#e0e0e0] font-semibold text-[0.85rem] uppercase text-[#1a1a1a]">x တန်ဖိုး</th>
                    <th className="bg-[#f1f3f4] text-center p-3 border border-[#e0e0e0] font-semibold text-[0.85rem] uppercase text-[#1a1a1a]">y = {funcDef.equation.replace('y = ', '')}</th>
                </tr>
            </thead>
            <tbody>
                {funcDef.pointsToSolve.map((_, idx) => {
                    const isSolved = idx < solvedTableCount || phase !== 'TABLE';
                    const isCurrent = idx === solvedTableCount && phase === 'TABLE';
                    
                    // Value parse helper
                    const parseVal = (val: string | undefined) => {
                        if (!val) return NaN;
                        if (val.includes('/')) {
                            const parts = val.split('/');
                            if (parts.length === 2 && parseFloat(parts[1]) !== 0) {
                                return parseFloat(parts[0]) / parseFloat(parts[1]);
                            }
                        }
                        return parseFloat(val);
                    };

                    const xValStr = xInputs[idx];
                    const yValStr = yInputs[idx];
                    const xVal = parseVal(xValStr);
                    const yVal = funcDef.calcY(xVal);
                    
                    return (
                        <tr key={idx}>
                            <td className="p-2 border border-[#e0e0e0] text-center flex justify-center">
                               {tableMode === 'FIND_Y' || isSolved ? (
                                   <input 
                                        type="text" 
                                        className={`w-[80px] p-2 border border-[#e0e0e0] rounded text-center font-mono font-medium outline-none cursor-pointer hover:border-[#1a73e8] transition-colors ${tableMode === 'FIND_XY' && isSolved ? 'bg-[#e6f4ea] text-[#188038] border-[#188038]' : 'bg-gray-50 text-gray-600'}`} 
                                        value={xValStr || ''} 
                                        readOnly 
                                        onClick={() => isSolved && onEditRow(idx)}
                                        title={isSolved ? "ကလစ်နှိပ်၍ ပြန်လည်ပြင်ဆင်ပါ" : ""}
                                   />
                               ) : (
                                   <input 
                                        id={`x-input-${idx}`}
                                        type="text" 
                                        className="w-[80px] p-2 border border-[#1a73e8] rounded text-center font-mono font-bold focus:ring-2 ring-[#1a73e8] outline-none transition-shadow" 
                                        value={xValStr || ''} 
                                        onChange={(e) => handleXChange(idx, e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                const yInput = document.getElementById(`y-input-${idx}`);
                                                if (yInput) yInput.focus();
                                            }
                                        }}
                                        placeholder="x"
                                   />
                               )}
                            </td>
                            <td className="p-2 border border-[#e0e0e0] text-center">
                                {isSolved && (!isNaN(yVal) || isNaN(yVal)) ? (
                                    <div className="flex justify-center">
                                        <input 
                                            type="text" 
                                            className="w-[80px] p-2 border border-[#188038] bg-[#e6f4ea] text-[#188038] rounded text-center font-mono font-bold outline-none cursor-pointer hover:border-[#1a73e8] transition-colors" 
                                            value={yValStr || ''} 
                                            readOnly 
                                            onClick={() => onEditRow(idx)}
                                            title="ကလစ်နှိပ်၍ ပြန်လည်ပြင်ဆင်ပါ"
                                        />
                                    </div>
                                ) : isCurrent ? (
                                    <div className="flex justify-center">
                                        <input 
                                            id={`y-input-${idx}`}
                                            type="text" 
                                            className="w-[80px] p-2 border border-[#1a73e8] rounded text-center font-mono font-bold focus:ring-2 ring-[#1a73e8] outline-none transition-shadow" 
                                            value={yValStr || ''} 
                                            onChange={(e) => handleYChange(idx, e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && checkTable()}
                                            placeholder="y"
                                        />
                                    </div>
                                ) : (
                                    <div className="flex justify-center">
                                        <input 
                                            type="text" 
                                            className="w-[80px] p-2 border border-[#e0e0e0] rounded text-center font-mono outline-none bg-gray-50 text-gray-400" 
                                            value={yValStr || ''} 
                                            readOnly={true}
                                        />
                                    </div>
                                )}
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>

        {errorMsg && (
            <div className="p-3 mb-6 bg-red-50 text-red-700 text-sm rounded border border-red-200 shadow-sm leading-relaxed">
                <strong>အရိပ်အမြွက် - </strong> {errorMsg}
            </div>
        )}

        <div className="flex gap-3 mt-auto">
            {phase === 'TABLE' && (
                <button 
                  onClick={checkTable}
                  className="flex-1 bg-[#1a73e8] hover:bg-blue-700 text-white py-3 rounded-[6px] font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <Check size={18} /> အဖြေစစ်ဆေးမည်
                </button>
            )}
            
            {phase === 'PLOT' && (
                <div className="flex-1 bg-[#f8f9fa] text-[#1a73e8] py-3 rounded-[6px] font-semibold flex items-center justify-center gap-2 border-2 border-[#1a73e8] shadow-sm animate-pulse">
                  <MousePointer2 size={18} /> Graph ပေါ်တွင် အမှတ်ချပါ ({plottedCount}/{funcDef.pointsToSolve.length})
                </div>
            )}

            {phase === 'DRAW' && (
                <div className="flex-1 bg-[#f8f9fa] text-[#1a73e8] py-3 rounded-[6px] font-semibold flex items-center justify-center gap-2 border-2 border-[#1a73e8] shadow-sm animate-pulse">
                  <PenTool size={18} /> Graph ပေါ်တွင် မျဉ်းဆက်ဆွဲပါ
                </div>
            )}

            {phase === 'DONE' && hasNextFunction && (
                <button 
                  onClick={onNextFunction}
                  className="flex-1 bg-[#1a73e8] hover:bg-blue-700 text-white py-3 rounded-[6px] font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  နောက်တစ်ခု <ChevronRight size={18} />
                </button>
            )}
        </div>
    </div>
  );
}
