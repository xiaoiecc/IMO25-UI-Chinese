import React, { useRef, useEffect } from 'react';
import { AgentState, AgentStatus } from '../types';

interface AgentCardProps {
  agent: AgentState;
  requiredSuccesses: number;
}

const getStatusInfo = (status: AgentStatus): {
    label: string;
    textColor: string;
    bgColor: string;
    borderColor: string;
} => {
  switch (status) {
    case AgentStatus.IDLE:
        return { label: '空闲', textColor: 'text-gray-600', bgColor: 'bg-gray-200', borderColor: 'border-gray-300' };
    case AgentStatus.GENERATING:
        return { label: '生成中', textColor: 'text-blue-700', bgColor: 'bg-blue-100', borderColor: 'border-blue-300' };
    case AgentStatus.SELF_IMPROVING:
        return { label: '改进中', textColor: 'text-indigo-700', bgColor: 'bg-indigo-100', borderColor: 'border-indigo-300' };
    case AgentStatus.VERIFYING:
        return { label: '验证中', textColor: 'text-yellow-700', bgColor: 'bg-yellow-100', borderColor: 'border-yellow-300' };
    case AgentStatus.CORRECTING:
        return { label: '修正中', textColor: 'text-purple-700', bgColor: 'bg-purple-100', borderColor: 'border-purple-300' };
    case AgentStatus.SUCCESS:
        return { label: '成功', textColor: 'text-green-700', bgColor: 'bg-green-100', borderColor: 'border-green-300' };
    case AgentStatus.FAILED:
        return { label: '失败', textColor: 'text-red-700', bgColor: 'bg-red-100', borderColor: 'border-red-300' };
    case AgentStatus.TIMED_OUT:
        return { label: '超时', textColor: 'text-orange-700', bgColor: 'bg-orange-100', borderColor: 'border-orange-300' };
    default:
        return { label: '未知', textColor: 'text-gray-600', bgColor: 'bg-gray-200', borderColor: 'border-gray-300' };
  }
};

const AgentCard: React.FC<AgentCardProps> = ({ agent, requiredSuccesses }) => {
  const { label, textColor, bgColor, borderColor } = getStatusInfo(agent.status);
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [agent.log]);

  const progress = requiredSuccesses > 0 ? (agent.consecutiveSuccesses / requiredSuccesses) * 100 : 0;

  return (
    <div className={`flex flex-col rounded-xl bg-white border ${borderColor} transition-all duration-300`}>
      <div className={`flex justify-between items-center p-3 border-b ${borderColor}`}>
        <h3 className="font-bold text-lg text-brand-dark">智能体 #{agent.id}</h3>
        <div className={`px-3 py-1 text-xs font-bold rounded-full ${textColor} ${bgColor}`}>{label}</div>
      </div>
      <div className="p-3">
        <div className="text-sm text-brand-gray grid grid-cols-3 gap-2 text-center mb-4">
            <div>
                <p className="text-xs">迭代</p>
                <p className="font-semibold text-brand-dark text-lg">{agent.iteration}</p>
            </div>
            <div>
                <p className="text-xs text-green-600">成功</p>
                <p className="font-semibold text-green-600 text-lg">{agent.consecutiveSuccesses}</p>
            </div>
            <div>
                <p className="text-xs text-red-600">失败</p>
                <p className="font-semibold text-red-600 text-lg">{agent.consecutiveFails}</p>
            </div>
        </div>
        
        <div>
            <div className="flex justify-between items-center mb-1">
                <p className="text-xs font-medium text-brand-gray">成功进度</p>
                <p className="text-xs font-semibold text-green-600">{`${agent.consecutiveSuccesses} / ${requiredSuccesses}`}</p>
            </div>
            <div className="w-full bg-brand-light-gray rounded-full h-2">
                <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-500 ease-out" 
                    style={{ width: `${Math.min(progress, 100)}%` }}
                ></div>
            </div>
        </div>
      </div>
      <div className="flex-grow p-3 border-t border-gray-200/80">
        <p className="text-brand-gray text-xs font-medium mb-1">最新日志:</p>
        <div ref={logContainerRef} className="h-20 bg-brand-light-gray p-2 rounded-md overflow-y-auto text-xs text-brand-gray font-mono">
          {agent.log.length > 0 && agent.log[0] ? (
             <p>{agent.log[0]}</p>
          ) : (
            <p>等待指令...</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentCard;