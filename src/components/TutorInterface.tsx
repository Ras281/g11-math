import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { MathFunctionDef, Point } from '../data/functionsData';
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

interface Message {
  id: string;
  role: 'tutor' | 'student';
  text: string;
}

interface TutorInterfaceProps {
  funcDef: MathFunctionDef;
  plottedPoints: Point[];
  setPlottedPoints: React.Dispatch<React.SetStateAction<Point[]>>;
  showCurve: boolean;
  setShowCurve: React.Dispatch<React.SetStateAction<boolean>>;
  onNextFunction: () => void;
  hasNextFunction: boolean;
}

export function TutorInterface({
  funcDef,
  plottedPoints,
  setPlottedPoints,
  showCurve,
  setShowCurve,
  onNextFunction,
  hasNextFunction
}: TutorInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [currentPointIndex, setCurrentPointIndex] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const generateTableMarkdown = (targetIndex: number) => {
    let md = `\n\n| x တန်ဖိုး | y = ${funcDef.equation.replace('y = ', '')} |\n| :--- | :--- |\n`;
    funcDef.pointsToSolve.forEach((x, idx) => {
      if (idx < targetIndex) {
        md += `| ${x} | \`<input readonly value="${funcDef.calcY(x)}">\` |\n`;
      } else if (idx === targetIndex) {
        md += `| ${x} | \`<input autofocus placeholder="?">\` |\n`;
      } else {
        md += `| ${x} | \`<input placeholder="?">\` |\n`;
      }
    });
    return md;
  };

  useEffect(() => {
    // Reset state when function changes
    setCurrentPointIndex(0);
    setPlottedPoints([]);
    setShowCurve(false);
    
    // Initial message
    const firstX = funcDef.pointsToSolve[0];
    const initialText = `**ညွှန်ကြားချက်-** ${funcDef.name} ${funcDef.equation} အတွက် Coordinate ဇယားကို ဖြည့်စွက်ပါ။ $x$ တန်ဖိုးများကို အသုံးပြု၍ $y$ တန်ဖိုးကို ရှာပါ။\n\nအောက်က coordinate table မှာ x တန်ဖိုး ${firstX} အတွက် y တန်ဖိုး ဘယ်လောက်ရမလဲ တွက်ကြည့်ပါဦး။${generateTableMarkdown(0)}`;
    
    setMessages([{
      id: Date.now().toString(),
      role: 'tutor',
      text: initialText
    }]);
  }, [funcDef]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, showCurve]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = inputValue.trim();
    setInputValue("");
    
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'student',
      text: userMessage
    }]);

    if (showCurve) {
       // Already done
       return;
    }

    const num = parseFloat(userMessage);
    const expectedX = funcDef.pointsToSolve[currentPointIndex];
    const expectedY = funcDef.calcY(expectedX);

    setTimeout(() => {
      if (isNaN(num)) {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'tutor',
          text: `ဂဏန်းတစ်ခုကို ရိုက်ထည့်ပေးပါ။`
        }]);
      } else if (Math.abs(num - expectedY) > 0.01) {
        // Wrong answer
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'tutor',
          text: `### အရိပ်အမြွက် (Hints)\n\n_${funcDef.hint(expectedX)}_`
        }]);
      } else {
        // Correct answer
        const newPlotted = [...plottedPoints, { x: expectedX, y: expectedY }];
        setPlottedPoints(newPlotted);
        
        const nextIdx = currentPointIndex + 1;
        setCurrentPointIndex(nextIdx);

        if (nextIdx < funcDef.pointsToSolve.length) {
          const nextX = funcDef.pointsToSolve[nextIdx];
          setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: 'tutor',
            text: `မှန်ပါတယ်။ (${expectedX}, ${expectedY}) အမှတ်ကို Graph ပေါ်မှာ စပြီး မှတ်လိုက်ပါပြီ။\n\nအခု x = ${nextX} အတွက် y ဘယ်လောက်ရမလဲ ဆက်တွက်ကြည့်ရအောင်။${generateTableMarkdown(nextIdx)}`
          }]);
        } else {
          setShowCurve(true);
          setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: 'tutor',
            text: `ဂုဏ်ယူပါတယ်။ အမှတ်တွေအကုန်ရသွားပြီဆိုတော့ ဆက်ဆွဲလိုက်ရင် ${funcDef.equation} ရဲ့ လှပတဲ့ curve လေးကို ညာဘက်မှာ မြင်ရပါပြီ!\n\nသေချာလေ့လာပြီးပြီဆိုရင် နောက် Function ကို ဆက်သွားရအောင်။`
          }]);
        }
      }
    }, 400); // slight delay for realistic chat feel
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
        {messages.map((msg, i) => (
          <div
            key={msg.id}
            className={cn(
              "flex w-full",
              msg.role === "student" ? "justify-end" : "justify-start"
            )}
          >
            <div
              className={cn(
                "max-w-[90%] px-5 py-4",
                msg.role === "student"
                  ? "bg-[#1a73e8] text-white rounded-[8px]"
                  : "bg-[#e8f0fe] rounded-[8px] border-l-4 border-[#1a73e8]"
              )}
            >
              {msg.role === 'tutor' ? (
                <div className="prose prose-sm max-w-none text-[#185abc]">
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                       p: ({node, ...props}) => <p className="mb-2 last:mb-0 text-[0.9rem] leading-[1.5]" {...props} />,
                       h3: ({node, ...props}) => <h4 className="text-[0.8rem] uppercase text-[#5f6368] mb-2 font-bold" {...props} />,
                       em: ({node, ...props}) => <em className="text-[0.85rem] text-[#1a1a1a] italic" {...props} />,
                       code: ({node, className, children, ...props}) => {
                         const match = /input/.test(String(children));
                         if (match) {
                            const str = String(children);
                            const valMatch = str.match(/value="([^"]*)"/);
                            const val = valMatch ? valMatch[1] : '';
                            const isReadonly = /readonly/.test(str);
                            const isFocus = /autofocus/.test(str);
                            const isSuccess = isReadonly && !!val;

                            return (
                               <input 
                                 type="text" 
                                 className={cn(
                                    "w-[60px] p-2 border border-[#e0e0e0] rounded bg-white text-center font-mono font-bold text-[1rem] focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-transparent outline-none m-0",
                                    isSuccess ? "bg-[#e6f4ea] border-[#188038] text-[#188038]" : "text-[#1a1a1a]"
                                 )}
                                 value={val}
                                 placeholder={!val ? "?" : ""}
                                 readOnly 
                                 autoFocus={isFocus} 
                               />
                            );
                         }
                         return <code className={className} {...props}>{children}</code>
                       },
                       table: ({node, ...props}) => <table className="w-full border-collapse mt-2 text-[0.9rem]" {...props} />,
                       th: ({node, ...props}) => <th className="bg-[#f1f3f4] text-center p-3 border border-[#e0e0e0] font-semibold text-[0.85rem] uppercase text-[#1a1a1a]" {...props} />,
                       td: ({node, ...props}) => <td className="p-2 border border-[#e0e0e0] text-center bg-white" {...props} />
                    }}
                  >
                    {msg.text}
                  </ReactMarkdown>
                </div>
              ) : (
                <p className="text-[0.95rem] m-0">{msg.text}</p>
              )}
            </div>
          </div>
        ))}
        {showCurve && hasNextFunction && (
          <div className="flex justify-start pt-2 pb-4">
             <button
               onClick={onNextFunction}
               className="bg-transparent hover:bg-gray-50 border border-[#e0e0e0] text-[#1a1a1a] px-4 py-2 rounded-[6px] font-semibold text-[0.9rem] cursor-pointer transition-colors"
             >
               နောက်တစ်ခု
             </button>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-6 bg-white border-t border-[#e0e0e0] shrink-0 mt-auto">
        <form
          onSubmit={handleSubmit}
          className="flex space-x-3"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={showCurve}
            placeholder={showCurve ? "ပြီးပါပြီ" : "y တန်ဖိုးကို ဖြည့်ပါ..."}
            className="flex-1 p-2.5 border border-[#e0e0e0] rounded font-mono text-[1rem] focus:outline-none focus:ring-2 focus:ring-[#1a73e8] focus:border-transparent disabled:opacity-50 text-[#1a1a1a]"
          />
          <button
            type="submit"
            disabled={showCurve || !inputValue.trim()}
            className="px-6 py-2.5 bg-[#1a73e8] text-white rounded-[6px] font-semibold text-[0.9rem] hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-[#1a73e8] transition-colors cursor-pointer"
          >
            အဖြေစစ်ဆေးမည်
          </button>
        </form>
      </div>
    </div>
  );
}
