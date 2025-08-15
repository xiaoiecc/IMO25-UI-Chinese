import React from 'react';
import { AgentState } from '../types';
import AgentCard from './AgentCard';

interface AgentGridProps {
  agents: AgentState[];
  isRunning: boolean;
  requiredSuccesses: number;
}

const AgentGrid: React.FC<AgentGridProps> = ({ agents, isRunning, requiredSuccesses }) => {
  if (!isRunning && agents.length === 0) {
    return (
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200/50 h-full flex flex-col justify-center items-center text-center min-h-[400px]">
            <div className="p-6 rounded-full bg-brand-light-gray mb-4">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-brand-gray" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
               </svg>
            </div>
            <h3 className="text-xl font-serif font-semibold text-brand-dark">等待运筹</h3>
            <p className="text-brand-gray mt-2 max-w-xs">请在左侧配置问题和参数，然后部署智能体开始解题。</p>
        </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200/50">
      <h2 className="text-2xl font-serif font-bold mb-4 text-brand-dark px-2">智能体仪表盘</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {agents.map(agent => (
          <AgentCard key={agent.id} agent={agent} requiredSuccesses={requiredSuccesses} />
        ))}
      </div>
    </div>
  );
};

export default AgentGrid;