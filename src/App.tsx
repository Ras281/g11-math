import React, { useState } from 'react';
import { mathFunctions } from './data/functionsData';
import { TutorPanel } from './components/TutorPanel';
import { InteractiveGraph } from './components/InteractiveGraph';
import { ArrowLeft, FunctionSquare, Scaling, Move, FlipHorizontal, Maximize, ArrowUpDown, ArrowLeftRight, FlipVertical, RefreshCcw } from 'lucide-react';
import { VerticalTranslationLesson } from './components/VerticalTranslationLesson';
import { HorizontalTranslationLesson } from './components/HorizontalTranslationLesson';
import { CombinedTranslationLesson } from './components/CombinedTranslationLesson';
import { CombinedReflectionLesson } from './components/CombinedReflectionLesson';
import { ScalingLesson } from './components/ScalingLesson';

type Phase = 'TABLE' | 'PLOT' | 'DRAW' | 'DONE';
type TableMode = 'FIND_Y' | 'FIND_XY';
type ViewState = 'HOME' | 'ELEMENTARY' | 'TRANSFORM';
type TransformTopic = 'MENU' | 'TRANSLATION' | 'TRANSLATION_VERTICAL' | 'TRANSLATION_HORIZONTAL' | 'TRANSLATION_COMBINED' | 'REFLECTION' | 'REFLECTION_X' | 'REFLECTION_Y' | 'REFLECTION_ORIGIN' | 'SCALING';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('HOME');
  const [transformTopic, setTransformTopic] = useState<TransformTopic>('MENU');
  const [funcIndex, setFuncIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('TABLE');
  const [tableMode, setTableMode] = useState<TableMode>('FIND_Y');
  const [solvedTableCount, setSolvedTableCount] = useState(0);
  const [plottedCount, setPlottedCount] = useState(0);
  const [resolvedXValues, setResolvedXValues] = useState<number[]>([]);

  const funcDef = mathFunctions[funcIndex];
  const hasNext = funcIndex < mathFunctions.length - 1;

  const pointsToUse = tableMode === 'FIND_Y' ? funcDef.pointsToSolve : resolvedXValues;

  const handleNextFunction = () => {
     setFuncIndex(i => i + 1);
     setPhase('TABLE');
     setSolvedTableCount(0);
     setPlottedCount(0);
     setResolvedXValues([]);
  };

  const handlePlotSuccess = () => {
     if (plottedCount + 1 >= funcDef.pointsToSolve.length) {
         setPhase('DRAW');
     }
     setPlottedCount(prev => prev + 1);
  };

  const handleSelectFunction = (index: number) => {
     setFuncIndex(index);
     setPhase('TABLE');
     setSolvedTableCount(0);
     setPlottedCount(0);
     setResolvedXValues([]);
  };

  const handleModeChange = (mode: TableMode) => {
     setTableMode(mode);
     setPhase('TABLE');
     setSolvedTableCount(0);
     setPlottedCount(0);
     setResolvedXValues([]);
  };

  const handleEditRow = (idx: number) => {
      setPhase('TABLE');
      setSolvedTableCount(idx);
      setPlottedCount(0);
      setResolvedXValues(prev => prev.slice(0, idx));
  };

  const handleSolveRow = (x: number) => {
      setResolvedXValues(prev => {
         const newArr = [...prev];
         newArr[solvedTableCount] = x;
         return newArr;
      });
      if (solvedTableCount + 1 < funcDef.pointsToSolve.length) {
          setSolvedTableCount(solvedTableCount + 1);
      } else {
          setPhase('PLOT');
      }
  };

  if (currentView === 'HOME') {
    return (
      <div className="min-h-screen bg-[#f8f9fa] text-[#1a1a1a] font-sans flex flex-col items-center justify-center p-6">
        <div className="max-w-4xl w-full">
          <h1 className="text-4xl font-bold text-[#1a73e8] text-center mb-4">Grade 11 Math Tutor</h1>
          <p className="text-gray-600 text-center mb-12 text-lg">Chapter 3: Functions and Graphs</p>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Elementary Functions Card */}
            <button 
              onClick={() => setCurrentView('ELEMENTARY')}
              className="group bg-white rounded-2xl p-8 border-2 border-transparent hover:border-[#1a73e8] hover:shadow-xl transition-all duration-300 text-left flex flex-col items-start gap-4"
            >
              <div className="bg-blue-50 text-[#1a73e8] p-4 rounded-xl group-hover:scale-110 transition-transform">
                <FunctionSquare size={32} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">3.1 Elementary Functions</h2>
                <p className="text-gray-600 leading-relaxed">
                  Interactive tutorials covering 8 fundamental graphs including linear, quadratic, cubic, rational, exponential, and logarithmic functions.
                </p>
              </div>
            </button>

            {/* Transformation Card */}
            <button 
              onClick={() => {
                  setCurrentView('TRANSFORM');
                  setTransformTopic('MENU');
              }}
              className="group bg-white rounded-2xl p-8 border-2 border-transparent hover:border-[#1a73e8] hover:shadow-xl transition-all duration-300 text-left flex flex-col items-start gap-4"
            >
              <div className="bg-blue-50 text-[#1a73e8] p-4 rounded-xl group-hover:scale-110 transition-transform">
                <Scaling size={32} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">3.2 Transformations</h2>
                <p className="text-gray-600 leading-relaxed">
                  Learn how scaling, shifting, and reflecting affect the graphs of elementary functions.
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'TRANSFORM') {
    if (transformTopic === 'MENU') {
      return (
        <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
          <header className="flex-none h-[64px] bg-white border-b border-[#e0e0e0] px-6 flex items-center shrink-0">
            <button 
              onClick={() => setCurrentView('HOME')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              <ArrowLeft size={20} />
              <span>Back to Home</span>
            </button>
            <div className="w-[1px] h-6 bg-gray-300 mx-4" />
            <h1 className="text-[1.25rem] font-semibold text-[#1a73e8]">
              3.2 Transformations
            </h1>
          </header>
          <div className="flex-1 flex flex-col items-center justify-center p-6">
            <div className="max-w-5xl w-full">
              <h2 className="text-3xl font-bold text-gray-900 text-center mb-10">Select Transformation Type</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {/* Translations */}
                <button 
                  onClick={() => setTransformTopic('TRANSLATION')}
                  className="group bg-white rounded-2xl p-8 border-2 border-transparent hover:border-[#1a73e8] hover:shadow-xl transition-all duration-300 text-left flex flex-col items-center text-center gap-4"
                >
                  <div className="bg-blue-50 text-[#1a73e8] p-4 rounded-xl group-hover:scale-110 transition-transform">
                    <Move size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">1. Translations</h3>
                    <p className="text-gray-500 text-sm">Shifting graphs vertically and horizontally.</p>
                  </div>
                </button>
                
                {/* Reflection */}
                <button 
                  onClick={() => setTransformTopic('REFLECTION')}
                  className="group bg-white rounded-2xl p-8 border-2 border-transparent hover:border-[#1a73e8] hover:shadow-xl transition-all duration-300 text-left flex flex-col items-center text-center gap-4"
                >
                  <div className="bg-blue-50 text-[#1a73e8] p-4 rounded-xl group-hover:scale-110 transition-transform">
                    <FlipHorizontal size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">2. Reflection</h3>
                    <p className="text-gray-500 text-sm">Flipping graphs across the x or y axes.</p>
                  </div>
                </button>

                {/* Scaling */}
                <button 
                  onClick={() => setTransformTopic('SCALING')}
                  className="group bg-white rounded-2xl p-8 border-2 border-transparent hover:border-[#1a73e8] hover:shadow-xl transition-all duration-300 text-left flex flex-col items-center text-center gap-4"
                >
                  <div className="bg-blue-50 text-[#1a73e8] p-4 rounded-xl group-hover:scale-110 transition-transform">
                    <Maximize size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">3. Scaling</h3>
                    <p className="text-gray-500 text-sm">Stretching and compressing graphs.</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (transformTopic === 'TRANSLATION') {
      return (
        <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
          <header className="flex-none h-[64px] bg-white border-b border-[#e0e0e0] px-6 flex items-center shrink-0">
            <button 
              onClick={() => setTransformTopic('MENU')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              <ArrowLeft size={20} />
              <span>Back to Transformations</span>
            </button>
            <div className="w-[1px] h-6 bg-gray-300 mx-4" />
            <h1 className="text-[1.25rem] font-semibold text-[#1a73e8]">
              3.2.1 Translations
            </h1>
          </header>
          <div className="flex-1 flex flex-col items-center justify-center p-6">
            <div className="max-w-4xl w-full">
              <h2 className="text-3xl font-bold text-gray-900 text-center mb-10">Select Translation Direction</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Vertical Translation */}
                <button 
                  onClick={() => setTransformTopic('TRANSLATION_VERTICAL')}
                  className="group bg-white rounded-2xl p-8 border-2 border-transparent hover:border-[#1a73e8] hover:shadow-xl transition-all duration-300 text-left flex flex-col items-center text-center gap-4"
                >
                  <div className="bg-blue-50 text-[#1a73e8] p-4 rounded-xl group-hover:scale-110 transition-transform">
                    <ArrowUpDown size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Vertical Translation</h3>
                    <p className="text-gray-500 text-sm">Shifting the graph up or down. <br/><span className="text-[#1a73e8] font-mono mt-1 inline-block">y = f(x) + k</span></p>
                  </div>
                </button>
                
                {/* Horizontal Translation */}
                <button 
                  onClick={() => setTransformTopic('TRANSLATION_HORIZONTAL')}
                  className="group bg-white rounded-2xl p-8 border-2 border-transparent border-[#eab308] hover:shadow-xl transition-all duration-300 text-left flex flex-col items-center text-center gap-4"
                >
                  <div className="bg-yellow-50 text-yellow-600 p-4 rounded-xl group-hover:scale-110 transition-transform">
                    <ArrowLeftRight size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Horizontal Translation</h3>
                    <p className="text-gray-500 text-sm">Shifting the graph left or right. <br/><span className="text-yellow-600 font-mono mt-1 inline-block">y = f(x - h)</span></p>
                  </div>
                </button>

                {/* Combined Translation */}
                <button 
                  onClick={() => setTransformTopic('TRANSLATION_COMBINED')}
                  className="group bg-white rounded-2xl p-8 border-2 border-transparent hover:border-[#1a73e8] hover:shadow-xl transition-all duration-300 text-left flex flex-col items-center text-center gap-4"
                >
                  <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl group-hover:scale-110 transition-transform">
                    <Move size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Combined Translation</h3>
                    <p className="text-gray-500 text-sm">Shifting both ways. <br/><span className="text-emerald-600 font-mono mt-1 inline-block">y = f(x - h) + k</span></p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (transformTopic === 'TRANSLATION_VERTICAL') {
       return <VerticalTranslationLesson onBack={() => setTransformTopic('TRANSLATION')} />;
    }
    if (transformTopic === 'TRANSLATION_HORIZONTAL') {
       return <HorizontalTranslationLesson onBack={() => setTransformTopic('TRANSLATION')} />;
    }
    if (transformTopic === 'TRANSLATION_COMBINED') {
       return <CombinedTranslationLesson onBack={() => setTransformTopic('TRANSLATION')} />;
    }

    if (transformTopic === 'REFLECTION') {
       return <CombinedReflectionLesson onBack={() => setTransformTopic('MENU')} />;
    }

    if (transformTopic === 'SCALING') {
       return <ScalingLesson onBack={() => setTransformTopic('MENU')} />;
    }

    const titles = {
       'SCALING': '3.2.3 Scaling'
    };

    return (
      <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
        <header className="flex-none h-[64px] bg-white border-b border-[#e0e0e0] px-6 flex items-center shrink-0">
          <button 
            onClick={() => setTransformTopic('MENU')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Back to Transformations</span>
          </button>
          <div className="w-[1px] h-6 bg-gray-300 mx-4" />
          <h1 className="text-[1.25rem] font-semibold text-[#1a73e8]">
            {titles['SCALING']}
          </h1>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <Maximize size={64} className="text-gray-300 mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Coming Soon</h2>
          <p className="text-gray-500 max-w-md">
            The interactive lessons for {titles['SCALING']} are currently under development. Please check back later!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-[#f8f9fa] text-[#1a1a1a] font-sans overflow-hidden">
      {/* Header */}
      <header className="flex-none h-[64px] bg-white border-b border-[#e0e0e0] px-4 sm:px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center">
          {/* Back Button */}
          <button 
            onClick={() => setCurrentView('HOME')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors mr-4 sm:mr-6 shrink-0"
          >
            <ArrowLeft size={20} />
            <span className="hidden sm:inline">Back</span>
          </button>
          
          <div className="hidden sm:block w-[1px] h-6 bg-gray-300 mr-4 sm:mr-6" />

          <div className="flex flex-col justify-center min-w-0">
              <h1 className="text-[1.1rem] sm:text-[1.25rem] font-semibold text-[#1a73e8] leading-tight truncate">
                  3.1 Elementary Functions
              </h1>
              <div className="text-[#5f6368] text-[0.75rem] sm:text-[0.85rem] flex flex-wrap items-center gap-2 sm:gap-3 mt-1">
                  <span className="truncate">သင်ခန်းစာ {funcIndex + 1} - {funcDef.name}</span>
                  <div className="flex border border-gray-300 rounded overflow-hidden bg-gray-50 shrink-0">
                      <button 
                         onClick={() => handleModeChange('FIND_Y')} 
                         className={`px-2 sm:px-3 py-1 text-[10px] sm:text-xs font-medium ${tableMode === 'FIND_Y' ? 'bg-[#1a73e8] text-white' : 'text-gray-600 hover:bg-gray-200'}`}
                      >
                         Find 'y' value
                      </button>
                      <button 
                         onClick={() => handleModeChange('FIND_XY')} 
                         className={`px-2 sm:px-3 py-1 text-[10px] sm:text-xs font-medium border-l border-gray-300 ${tableMode === 'FIND_XY' ? 'bg-[#1a73e8] text-white' : 'text-gray-600 hover:bg-gray-200'}`}
                      >
                         Find 'x, y' value
                      </button>
                  </div>
              </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-3 ml-2 shrink-0">
            <span className="text-sm font-medium text-gray-600 hidden md:inline-block">Topics:</span>
            <select 
                value={funcIndex}
                onChange={(e) => handleSelectFunction(Number(e.target.value))}
                className="bg-white border text-xs sm:text-sm w-[120px] sm:w-auto max-w-[150px] sm:max-w-xs border-[#e0e0e0] text-[#1a1a1a] rounded px-2 sm:px-3 py-1.5 focus:outline-none focus:ring-2 ring-[#1a73e8] shadow-sm cursor-pointer"
            >
                {mathFunctions.map((func, i) => (
                    <option key={func.id} value={i}>
                        {i + 1}. {func.name} ({func.equation})
                    </option>
                ))}
            </select>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:grid lg:grid-cols-[380px_1fr] min-h-0 overflow-y-auto lg:overflow-hidden bg-[#f8f9fa]">
        {/* Chat Interface replaced by TutorPanel */}
        <div className="w-full shrink-0 min-h-[400px] lg:min-h-0 lg:h-full bg-white border-b lg:border-b-0 lg:border-r border-[#e0e0e0] flex flex-col">
          <TutorPanel
            key={`${funcDef.id}-${tableMode}`}
            funcDef={funcDef}
            phase={phase}
            tableMode={tableMode}
            solvedTableCount={solvedTableCount}
            onSolveRow={handleSolveRow}
            onEditRow={handleEditRow}
            plottedCount={plottedCount}
            onNextFunction={handleNextFunction}
            hasNextFunction={hasNext}
          />
        </div>

        {/* Graph Area */}
        <div className="w-full shrink-0 min-h-[450px] lg:min-h-0 lg:h-full p-4 lg:p-8 flex flex-col items-center justify-center relative bg-white lg:bg-[#f8f9fa] pb-12">
          <div className="absolute top-6 right-6 bg-white px-4 py-2 border border-[#e0e0e0] rounded-lg font-mono font-bold text-[1.2rem] text-[#1a1a1a] shadow-sm z-10 pointer-events-none">
            {funcDef.equation}
          </div>
          <div className="w-full max-w-[650px] aspect-square min-h-0">
             <InteractiveGraph
               funcDef={funcDef}
               phase={phase}
               pointsToSolve={pointsToUse}
               solvedTableCount={solvedTableCount}
               plottedCount={plottedCount}
               onPlotSuccess={handlePlotSuccess}
               onCurveDrawn={() => setPhase('DONE')}
             />
          </div>
        </div>
      </main>
    </div>
  );
}

