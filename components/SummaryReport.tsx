import React from 'react';
import { SummaryReportData } from '../types';

interface SummaryReportProps {
  summary: SummaryReportData;
  onReset: () => void;
}

const SummaryReport: React.FC<SummaryReportProps> = ({ summary, onReset }) => {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200/50">
      <h2 className="text-2xl font-serif font-bold mb-4 text-brand-dark">运行总结</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-6">
        <div>
          <p className="text-brand-gray text-sm">总用时</p>
          <p className="text-3xl font-bold text-brand-dark">{summary.totalTime.toFixed(1)}s</p>
        </div>
        <div>
          <p className="text-brand-gray text-sm">成功率</p>
          <p className="text-3xl font-bold text-brand-accent">{summary.successRate.toFixed(0)}%</p>
        </div>
        <div>
          <p className="text-brand-gray text-sm">成功智能体</p>
          <p className="text-3xl font-bold text-green-600">{summary.successfulAgents}</p>
        </div>
        <div>
          <p className="text-brand-gray text-sm">失败 / 超时</p>
          <p className="text-3xl font-bold text-red-600">{summary.failedAgents + summary.timedOutAgents}</p>
        </div>
      </div>
       <div className="mt-6 text-center">
         <button
            onClick={onReset}
            className="bg-brand-dark hover:bg-gray-800 text-white font-bold py-2 px-8 rounded-lg transition shadow-sm hover:shadow-md"
         >
            再试一次
         </button>
       </div>
    </div>
  );
};

export default SummaryReport;