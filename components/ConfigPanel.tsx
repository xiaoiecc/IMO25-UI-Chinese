import React from 'react';
import { AppConfig } from '../types';

interface ConfigPanelProps {
  config: AppConfig;
  setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
  problemStatement: string;
  setProblemStatement: React.Dispatch<React.SetStateAction<string>>;
  onRun: () => void;
  isRunning: boolean;
}

const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, setConfig, problemStatement, setProblemStatement, onRun, isRunning }) => {
  
  const handleConfigChange = <T extends keyof AppConfig,>(key: T, value: AppConfig[T]) => {
     setConfig(prev => ({ ...prev, [key]: value }));
  };
  
  const inputStyles = "w-full p-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-colors duration-300 disabled:opacity-50";
  const labelStyles = "block text-gray-600 text-sm font-medium mb-2";


  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200/50">
      <div className="space-y-6">
        <div>
          <label htmlFor="problemStatement" className={labelStyles}>
            问题描述 (使用 TeX 格式)
          </label>
          <textarea
            id="problemStatement"
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            disabled={isRunning}
            className={`${inputStyles} h-36 resize-none font-serif`}
            placeholder="例如：证明对于任意正整数 $n$，数 $n^3 - n$ 都能被 6 整除。"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="numAgents" className={labelStyles}>并行智能体数量</label>
            <input type="number" id="numAgents" min="1" max="20" value={config.numAgents} onChange={e => handleConfigChange('numAgents', parseInt(e.target.value))} disabled={isRunning} className={inputStyles} />
          </div>
          <div>
            <label htmlFor="timeout" className={labelStyles}>超时 (秒)</label>
            <input type="number" id="timeout" min="30" value={config.timeout} onChange={e => handleConfigChange('timeout', parseInt(e.target.value))} disabled={isRunning} className={inputStyles} />
          </div>
          <div>
            <label htmlFor="requiredSuccesses" className={labelStyles}>所需成功次数</label>
            <input type="number" id="requiredSuccesses" min="1" max="10" value={config.requiredSuccesses} onChange={e => handleConfigChange('requiredSuccesses', parseInt(e.target.value))} disabled={isRunning} className={inputStyles} />
          </div>
          <div>
            <label htmlFor="maxErrors" className={labelStyles}>最大错误次数</label>
            <input type="number" id="maxErrors" min="1" max="20" value={config.maxErrors} onChange={e => handleConfigChange('maxErrors', parseInt(e.target.value))} disabled={isRunning} className={inputStyles} />
          </div>
        </div>

        <div>
          <label htmlFor="otherPrompts" className={labelStyles}>
            额外提示指导 (可选)
          </label>
          <input
            type="text"
            id="otherPrompts"
            value={config.otherPrompts}
            onChange={(e) => handleConfigChange('otherPrompts', e.target.value)}
            disabled={isRunning}
            className={inputStyles}
            placeholder="例如：你可以使用解析几何来解决这个问题。"
          />
        </div>

        <button
          onClick={onRun}
          disabled={isRunning || !problemStatement.trim()}
          className="w-full bg-brand-dark hover:bg-gray-800 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center shadow-sm hover:shadow-md disabled:shadow-none"
        >
          {isRunning ? (
              <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              智能体运行中...
              </>
          ) : '部署智能体'}
        </button>
      </div>
    </div>
  );
};

export default ConfigPanel;