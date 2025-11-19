import React from 'react';
import { ConicState, ConicType, ConicTypeCN, CONE_SLOPE_DEG, GeminiResponse } from '../types';
import { Info, Loader2, Play, Pause, RotateCcw } from 'lucide-react';
import { ConicTwoDView } from './ConicTwoDView';

interface ControlPanelProps {
  state: ConicState;
  onStateChange: (newState: ConicState) => void;
  aiData: GeminiResponse | null;
  loading: boolean;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ 
  state, 
  onStateChange, 
  aiData, 
  loading,
  isPlaying,
  onTogglePlay
}) => {

  const determineType = (angle: number): ConicType => {
    const epsilon = 1.0; 
    if (Math.abs(angle) < epsilon) return ConicType.CIRCLE;
    if (Math.abs(angle - CONE_SLOPE_DEG) < epsilon) return ConicType.PARABOLA;
    if (angle > CONE_SLOPE_DEG) return ConicType.HYPERBOLA;
    return ConicType.ELLIPSE;
  };

  const handleAngleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAngle = parseFloat(e.target.value);
    const newType = determineType(newAngle);
    onStateChange({ ...state, angle: newAngle, type: newType });
  };

  const handleOffsetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onStateChange({ ...state, offset: parseFloat(e.target.value) });
  };

  const handleHOffsetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onStateChange({ ...state, horizontalOffset: parseFloat(e.target.value) });
  };

  const setPreset = (type: ConicType) => {
    let angle = 0;
    let offset = 1;
    let hOffset = 0;

    switch (type) {
      case ConicType.CIRCLE:
        angle = 0;
        offset = 1;
        hOffset = 0;
        break;
      case ConicType.ELLIPSE:
        angle = 30;
        offset = 1;
        hOffset = 0;
        break;
      case ConicType.PARABOLA:
        angle = CONE_SLOPE_DEG;
        offset = 1;
        hOffset = 0;
        break;
      case ConicType.HYPERBOLA:
        // True Hyperbola: Vertical cut (90 deg) but offset horizontally
        angle = 90;
        offset = 1; // Vertical centering
        hOffset = 1.5; // Horizontal offset to create the curve
        break;
    }
    onStateChange({ angle, offset, horizontalOffset: hOffset, type });
  };

  return (
    <div className="bg-slate-900/95 backdrop-blur-xl p-6 border-l border-slate-700 h-full flex flex-col overflow-y-auto text-slate-100 w-full max-w-md shadow-2xl">
      
      <header className="mb-6">
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
          圆锥曲线演示
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          3D 交互式教学：探索平面如何截取圆锥
        </p>
      </header>

      {/* Controls Section */}
      <section className="space-y-6 mb-6">
        
        {/* Animation Control */}
        <button
            onClick={onTogglePlay}
            className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
              isPlaying 
                ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30' 
                : 'bg-cyan-500 text-slate-900 hover:bg-cyan-400 shadow-lg shadow-cyan-500/20'
            }`}
          >
            {isPlaying ? <><Pause size={18} /> 停止演示</> : <><Play size={18} /> 自动演示动画</>}
        </button>

        <div className="grid grid-cols-2 gap-2">
          {Object.values(ConicType).map((t) => (
            <button
              key={t}
              onClick={() => setPreset(t)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                state.type === t
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 ring-1 ring-blue-400'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200 border border-slate-700'
              }`}
            >
              {ConicTypeCN[t].split(' ')[0]}
            </button>
          ))}
        </div>

        {/* 2D View Integration */}
        <ConicTwoDView state={state} />

        <div className="space-y-5 p-5 bg-slate-800/50 rounded-xl border border-slate-700">
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">截面角度 (Plane Angle)</label>
              <span className="text-xs font-mono text-cyan-400 bg-cyan-950/50 px-2 py-0.5 rounded">{state.angle.toFixed(1)}°</span>
            </div>
            <div className="relative flex items-center">
              <input
                type="range"
                min="0"
                max="90"
                step="0.1"
                value={state.angle}
                onChange={handleAngleChange}
                disabled={isPlaying}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 disabled:opacity-50"
              />
              <div 
                className="absolute top-4 w-0.5 h-2 bg-yellow-500/50 transform -translate-x-1/2" 
                style={{ left: `${(CONE_SLOPE_DEG / 90) * 100}%` }} 
                title="Parabola Angle"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">垂直偏移 (Y Offset)</label>
              <span className="text-xs font-mono text-cyan-400 bg-cyan-950/50 px-2 py-0.5 rounded">{state.offset.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="-3"
              max="3"
              step="0.1"
              value={state.offset}
              onChange={handleOffsetChange}
              disabled={isPlaying}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 disabled:opacity-50"
            />
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">水平偏移 (Z Offset)</label>
              <span className="text-xs font-mono text-cyan-400 bg-cyan-950/50 px-2 py-0.5 rounded">{state.horizontalOffset.toFixed(1)}</span>
            </div>
             <div className="relative flex items-center">
                <input
                type="range"
                min="-2"
                max="2"
                step="0.1"
                value={state.horizontalOffset}
                onChange={handleHOffsetChange}
                disabled={isPlaying}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 disabled:opacity-50"
                />
                 <div className="absolute top-4 w-0.5 h-2 bg-slate-500/50 left-1/2 transform -translate-x-1/2" />
            </div>
            <p className="text-[10px] text-slate-500 mt-1">调整此项以在90°时获得完美双曲线</p>
          </div>
        </div>
      </section>

      {/* AI Explanation Section */}
      <section className="flex-1 flex flex-col bg-slate-800/30 rounded-xl p-5 border border-slate-700 relative overflow-hidden">
        <div className="flex items-center gap-2 mb-4 text-cyan-400">
          <Info size={18} />
          <h2 className="font-semibold tracking-wide">AI 几何解析</h2>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 animate-pulse">
              <Loader2 size={32} className="animate-spin mb-3 text-cyan-500" />
              <span className="text-sm">Gemini 正在思考中...</span>
            </div>
          ) : aiData ? (
            <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">{aiData.title}</h3>
                <div className="h-0.5 w-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full mb-3"></div>
                <p className="text-slate-300 text-sm leading-7 text-justify">{aiData.explanation}</p>
              </div>
              
              <div className="grid gap-3">
                <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700/50 hover:border-cyan-500/30 transition-colors">
                  <span className="text-xs uppercase text-slate-500 font-bold block mb-1.5">生活实例</span>
                  <p className="text-slate-200 text-sm">{aiData.realWorldExample}</p>
                </div>

                <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700/50 hover:border-cyan-500/30 transition-colors">
                  <span className="text-xs uppercase text-slate-500 font-bold block mb-1.5">数学方程</span>
                  <code className="text-cyan-300 text-sm font-mono block bg-black/30 p-2 rounded border border-slate-700/50">
                    {aiData.equation}
                  </code>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-slate-500 text-sm italic text-center mt-10 flex flex-col items-center">
              <RotateCcw className="mb-2 opacity-50" />
              调整平面位置以查看不同曲线的性质
            </div>
          )}
        </div>
      </section>
      
      <div className="mt-4 text-center">
        <a href="https://ai.google.dev/gemini-api" target="_blank" rel="noopener noreferrer" className="text-[10px] text-slate-600 hover:text-slate-400 transition-colors">
          Powered by Gemini 2.5 Flash
        </a>
      </div>

    </div>
  );
};