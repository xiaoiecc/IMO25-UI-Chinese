
import React, { useState, useCallback, useEffect } from 'react';
import { AppConfig, AgentState, AgentStatus, SummaryReportData } from './types';
import { runAgent } from './services/agentService';
import { isApiConfigured } from './services/apiKeyManager';
import Header from './components/Header';
import ConfigPanel from './components/ConfigPanel';
import AgentGrid from './components/AgentGrid';
import SolutionModal from './components/SolutionModal';
import SummaryReport from './components/SummaryReport';
import ApiSettingsModal from './components/ApiSettingsModal';

const INITIAL_PROBLEM = "设 $I$ 为三角形 $ABC$ 的内心，$\\Gamma$ 为其外接圆。设直线 $AI$ 再次与 $\\Gamma$ 相交于点 $D$。设 $E$ 为弧 $BDC$ 上的一点，$F$ 为边 $BC$ 上的一点，使得 $\\angle BAF = \\angle CAE < \\frac{1}{2} \\angle BAC$。设 $G$ 为线段 $IF$ 的中点。证明直线 $DG$ 和 $EI$ 相交于 $\\Gamma$ 上。";

const App: React.FC = () => {
    const [config, setConfig] = useState<AppConfig>({
        numAgents: 4,
        timeout: 300,
        maxIterations: 30,
        requiredSuccesses: 3,
        maxErrors: 5,
        otherPrompts: ''
    });

    const [problemStatement, setProblemStatement] = useState<string>(INITIAL_PROBLEM);
    const [agents, setAgents] = useState<AgentState[]>([]);
    const [isRunning, setIsRunning] = useState<boolean>(false);
    const [finalSolution, setFinalSolution] = useState<{agentId: number, solution: string} | null>(null);
    const [summary, setSummary] = useState<SummaryReportData | null>(null);
    const [startTime, setStartTime] = useState<number>(0);
    const [isApiSettingsModalOpen, setIsApiSettingsModalOpen] = useState(false);

    const resetState = useCallback(() => {
        setIsRunning(false);
        setAgents([]);
        setFinalSolution(null);
        setSummary(null);
        setProblemStatement(INITIAL_PROBLEM);
    }, []);

    const handleRun = useCallback(async () => {
        if (!isApiConfigured()) {
            alert("错误: API 未配置。请点击右上角的设置按钮提供 API 端点和模型名称。");
            setIsApiSettingsModalOpen(true);
            return;
        }
        setSummary(null);
        setFinalSolution(null);
        setAgents([]);
        setIsRunning(true);
        setStartTime(Date.now());

        const initialAgents: AgentState[] = Array.from({ length: config.numAgents }).map((_, i) => ({
            id: i,
            status: AgentStatus.IDLE,
            log: ['Waiting for instructions...'],
            iteration: 0,
            consecutiveSuccesses: 0,
            consecutiveFails: 0,
            solution: null,
        }));
        setAgents(initialAgents);
        
        let solutionFound = false;
        const onAgentSuccess = (agentId: number, solution: string) => {
            // Display the first solution that is found
            if (!solutionFound) {
                solutionFound = true;
                setFinalSolution({ agentId, solution });
            }
        };

        const updateAgentState = (id: number, newState: Partial<AgentState>) => {
            setAgents(prevAgents =>
                prevAgents.map(agent =>
                    agent.id === id ? { ...agent, ...newState, log: [...(newState.log || []), ...agent.log].slice(0, 20) } : agent
                )
            );
        };
        
        const agentPromises = initialAgents.map(agent => {
            return runAgent(agent.id, problemStatement, config, updateAgentState, onAgentSuccess).catch(err => {
                console.error(`Agent ${agent.id} threw an unhandled error:`, err);
                const failedState: AgentState = { ...agent, status: AgentStatus.FAILED, log: [`Critical error: ${err.message}`] };
                updateAgentState(agent.id, failedState);
                return failedState;
            })
        });
        
        const finalStates = await Promise.all(agentPromises);
        
        // Set the final state for all agents at the end of the run.
        setAgents(finalStates);
        setIsRunning(false);

    }, [config, problemStatement]);
    
    useEffect(() => {
        // This effect calculates the summary when the run is finished.
        if (!isRunning && agents.length > 0 && startTime > 0) {
            const endTime = Date.now();
            const totalTime = (endTime - startTime) / 1000;
            
            let successfulAgents = 0;
            let failedAgents = 0;
            let timedOutAgents = 0;

            agents.forEach(agent => {
                switch (agent.status) {
                    case AgentStatus.SUCCESS:
                        successfulAgents++;
                        break;
                    case AgentStatus.TIMED_OUT:
                        timedOutAgents++;
                        break;
                    default: // FAILED or any other non-success status
                        failedAgents++;
                        break;
                }
            });

            setSummary({
                totalTime,
                successfulAgents,
                failedAgents,
                timedOutAgents,
                successRate: agents.length > 0 ? (successfulAgents / agents.length) * 100 : 0
            });
            setStartTime(0);
        }
    }, [isRunning, agents, startTime]);

    const handleReset = () => {
        resetState();
    };

    return (
        <div className="min-h-screen">
            <main className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                <div className="space-y-10">
                    <Header onOpenApiSettings={() => setIsApiSettingsModalOpen(true)} />
                    <ConfigPanel
                        config={config}
                        setConfig={setConfig}
                        problemStatement={problemStatement}
                        setProblemStatement={setProblemStatement}
                        onRun={handleRun}
                        isRunning={isRunning}
                    />
                     {summary && !isRunning && <SummaryReport summary={summary} onReset={handleReset} />}
                </div>

                <div className="lg:sticky lg:top-8">
                     <AgentGrid agents={agents} isRunning={isRunning} requiredSuccesses={config.requiredSuccesses} />
                </div>

                {finalSolution && (
                    <SolutionModal
                        solution={finalSolution.solution}
                        agentId={finalSolution.agentId}
                        onClose={() => setFinalSolution(null)}
                    />
                )}
                 <ApiSettingsModal 
                    isOpen={isApiSettingsModalOpen}
                    onClose={() => setIsApiSettingsModalOpen(false)}
                />
            </main>
        </div>
    );
};

export default App;