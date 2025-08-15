import React from 'react';

interface SolutionModalProps {
  solution: string;
  onClose: () => void;
  agentId: number;
}

const SolutionModal: React.FC<SolutionModalProps> = ({ solution, onClose, agentId }) => {
  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-brand-bg rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col border border-gray-300"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-5 border-b border-gray-200">
          <h2 className="text-2xl font-serif font-bold text-brand-dark">
            🎉 找到已验证的解决方案！
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-brand-dark text-3xl transition-colors">&times;</button>
        </div>
        <div className="p-6 overflow-y-auto">
            <p className="mb-4 text-brand-gray">以下解决方案由智能体 #{agentId} 成功生成并验证。</p>
            <div className="bg-white/70 p-4 rounded-lg border border-gray-200">
                <pre className="whitespace-pre-wrap font-serif text-base leading-relaxed text-brand-dark">
                    {solution}
                </pre>
            </div>
        </div>
        <div className="p-4 border-t border-gray-200 text-right bg-brand-light-gray/50 rounded-b-2xl">
          <button 
            onClick={onClose} 
            className="bg-brand-dark hover:bg-gray-800 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

export default SolutionModal;