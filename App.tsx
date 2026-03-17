
import React, { useState } from 'react';
import { analyzeBloodTestImage } from './services/geminiService';
import { AnalysisResponse } from './types';
import MetricCard from './components/MetricCard';

const App: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setImage(base64);
        setAnalysis(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const base64Data = image.split(',')[1];
      const result = await analyzeBloodTestImage(base64Data);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      setError("分析图像失败。请确保图像清晰且包含血液检测结果。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <i className="fa-solid fa-microscope text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-none">血检智析</h1>
              <p className="text-xs text-slate-500 font-medium">血液指标 AI 辅助分析系统</p>
            </div>
          </div>
          <div className="hidden md:block text-right">
            <p className="text-xs font-semibold text-red-500 uppercase tracking-widest bg-red-50 px-3 py-1 rounded-full border border-red-100">
              仅供研究参考
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-6 space-y-8">
        {/* Intro / Upload Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <i className="fa-solid fa-upload text-indigo-500"></i>
                上传化验单
              </h2>
              <div className="relative group">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${image ? 'border-indigo-400 bg-indigo-50/30' : 'border-slate-300 group-hover:border-indigo-400'}`}>
                  {image ? (
                    <div className="space-y-4">
                      <img src={image} alt="报告预览" className="max-h-64 mx-auto rounded-lg shadow-md" />
                      <p className="text-xs text-indigo-600 font-medium">图像已上传。点击可更换。</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                        <i className="fa-solid fa-image text-xl"></i>
                      </div>
                      <p className="text-sm font-medium text-slate-600">拖拽或点击上传血常规报告图片</p>
                      <p className="text-xs text-slate-400 italic">支持 JPG, PNG (最大 10MB)</p>
                    </div>
                  )}
                </div>
              </div>
              
              <button 
                onClick={runAnalysis}
                disabled={!image || isAnalyzing}
                className={`w-full mt-6 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                  !image || isAnalyzing 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100 active:scale-95'
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <i className="fa-solid fa-circle-notch animate-spin"></i>
                    AI 正在深度分析中...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-wand-magic-sparkles"></i>
                    开始 AI 分析
                  </>
                )}
              </button>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
              <div className="flex gap-3">
                <i className="fa-solid fa-triangle-exclamation text-amber-500 text-lg"></i>
                <div>
                  <h3 className="text-sm font-bold text-amber-900">医学免责声明</h3>
                  <p className="text-xs text-amber-800 leading-relaxed mt-1">
                    本工具仅用于教育和科研目的。AI 分析可能存在误差。
                    请务必咨询具有资质的医疗专业人员进行诊断和治疗。
                    如遇紧急情况，请立即联系当地急救服务。
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Analysis Results */}
          <div className="lg:col-span-7 space-y-6">
            {!analysis && !isAnalyzing && !error && (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
                <i className="fa-solid fa-microscope text-5xl mb-4 opacity-20"></i>
                <h3 className="text-lg font-semibold">等待分析</h3>
                <p className="text-sm max-w-xs mt-2">上传一张血常规化验单图片，获取 AI 驱动的总结和解读。</p>
              </div>
            )}

            {isAnalyzing && (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white border border-slate-200 rounded-2xl p-12 text-center animate-pulse">
                <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mb-4 text-2xl">
                  <i className="fa-solid fa-dna animate-bounce"></i>
                </div>
                <h3 className="text-lg font-bold text-slate-700">Gemini 正在处理...</h3>
                <p className="text-sm text-slate-500 mt-2">正在提取血液指标并关联临床标记物。</p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 p-8 rounded-2xl text-center">
                <i className="fa-solid fa-circle-xmark text-red-500 text-4xl mb-4"></i>
                <h3 className="text-lg font-bold text-red-900">分析出错</h3>
                <p className="text-sm text-red-700 mt-2">{error}</p>
                <button 
                  onClick={() => setError(null)}
                  className="mt-6 px-6 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700"
                >
                  重试
                </button>
              </div>
            )}

            {analysis && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Critical Banner */}
                {analysis.abnormalities.some(a => a.level === 'critical') && (
                  <div className="bg-red-600 text-white p-4 rounded-xl flex items-center gap-4 shadow-lg shadow-red-200">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">
                      <i className="fa-solid fa-radiation animate-spin text-red-100"></i>
                    </div>
                    <div>
                      <h3 className="font-black uppercase text-sm tracking-widest">医疗警报：检测到危急值</h3>
                      <p className="text-xs font-medium opacity-90 leading-tight mt-0.5">患者指标显示严重健康风险，建议尽快寻求紧急医疗干预。</p>
                    </div>
                  </div>
                )}

                {/* Classification */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="text-xl font-extrabold text-slate-900">临床分析报告</h2>
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold uppercase">
                      {analysis.classification}
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap">
                    {analysis.summary}
                  </p>
                </div>

                {/* Abnormal Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {analysis.abnormalities.map((item, idx) => (
                    <MetricCard 
                      key={idx}
                      label={item.parameter}
                      value={item.value}
                      unit=""
                      status={item.level as any}
                    />
                  ))}
                </div>

                {/* Differential & Recommendation */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">可能诊断建议</h3>
                    <ul className="space-y-3">
                      {analysis.differential_diagnosis.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <i className="fa-solid fa-circle-check text-indigo-400 mt-1"></i>
                          <span className="text-sm font-semibold text-slate-700">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-slate-900 p-6 rounded-2xl shadow-xl">
                    <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-4">行动方案建议</h3>
                    <ul className="space-y-3">
                      {analysis.recommendations.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <i className="fa-solid fa-arrow-right text-indigo-400 mt-1"></i>
                          <span className="text-sm font-medium text-slate-200">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-8 px-6 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-400">© 2024 血检智析 (HemaInsight). 基于 Gemini 3 强力驱动。</p>
          <div className="flex gap-6">
            <a href="#" className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors uppercase">使用文档</a>
            <a href="#" className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors uppercase">隐私政策</a>
            <a href="#" className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors uppercase">联系支持</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
