
import React, { useState, useEffect } from 'react';
import { getApiConfig, saveApiConfig } from '../services/apiKeyManager';

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({ isOpen, onClose }) => {
  const [endpoint, setEndpoint] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [modelName, setModelName] = useState('');

  useEffect(() => {
    if (isOpen) {
      const config = getApiConfig();
      if (config) {
        setEndpoint(config.endpoint);
        setApiKey(config.apiKey);
        setModelName(config.modelName);
      } else {
        setEndpoint('');
        setApiKey('');
        setModelName('');
      }
    }
  }, [isOpen]);

  const handleSave = () => {
    saveApiConfig({ 
        endpoint: endpoint.trim(), 
        apiKey: apiKey.trim(),
        modelName: modelName.trim() 
    });
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-settings-title"
    >
      <div 
        className="bg-brand-bg rounded-2xl shadow-xl max-w-lg w-full flex flex-col border border-gray-300"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-5 border-b border-gray-200">
          <h2 id="api-settings-title" className="text-2xl font-serif font-bold text-brand-dark">
            API 设置
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-brand-dark text-3xl transition-colors" aria-label="Close">&times;</button>
        </div>
        <div className="p-6 overflow-y-auto space-y-4">
            <p className="mb-2 text-brand-gray">
              输入您的 OpenAI 格式 API 端点和密钥。这允许您使用兼容 OpenAI 的服务，包括本地运行的模型。配置将保存在您的浏览器本地。
            </p>
            <div>
              <label htmlFor="api-endpoint" className="block text-gray-600 text-sm font-medium mb-2">API 端点</label>
              <input
                  id="api-endpoint"
                  value={endpoint}
                  onChange={(e) => setEndpoint(e.target.value)}
                  className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-colors duration-300 font-mono text-sm"
                  placeholder={"http://127.0.0.1:8283/v1/chat/completions"}
                  aria-label="API Endpoint URL"
              />
            </div>
             <div>
              <label htmlFor="api-model-name" className="block text-gray-600 text-sm font-medium mb-2">模型名称</label>
              <input
                  id="api-model-name"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-colors duration-300 font-mono text-sm"
                  placeholder="例如: gpt-4-turbo, llama3-70b-8192"
                  aria-label="Model Name"
              />
            </div>
             <div>
              <label htmlFor="api-key" className="block text-gray-600 text-sm font-medium mb-2">API 密钥 (可选)</label>
              <input
                  id="api-key"
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-colors duration-300 font-mono text-sm"
                  placeholder={"对于本地模型，此项可能为空"}
                  aria-label="API Key"
              />
            </div>
        </div>
        <div className="p-4 border-t border-gray-200 flex justify-end items-center gap-4 bg-brand-light-gray/50 rounded-b-2xl">
          <button 
            onClick={onClose} 
            className="bg-gray-200 hover:bg-gray-300 text-brand-dark font-bold py-2 px-6 rounded-lg transition"
          >
            取消
          </button>
          <button 
            onClick={handleSave} 
            className="bg-brand-dark hover:bg-gray-800 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApiSettingsModal;