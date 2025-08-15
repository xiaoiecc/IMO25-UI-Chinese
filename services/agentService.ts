
import { AgentState, AgentStatus, AppConfig, UpdateStateCallback, Content } from '../types';
import { STEP1_PROMPT, SELF_IMPROVEMENT_PROMPT, CORRECTION_PROMPT, VERIFICATION_SYSTEM_PROMPT, VERIFICATION_REMINDER } from '../constants';
import { getApiConfig } from './apiKeyManager';

const extractDetailedSolution = (solution: string): string => {
    const marker = 'Detailed Solution';
    const idx = solution.indexOf(marker);
    return idx === -1 ? '' : solution.substring(idx + marker.length).trim();
};

const extractBugReport = (verification: string): string => {
    const marker = 'Detailed Verification Log';
    const idx = verification.indexOf(marker);
    return idx === -1 ? verification : verification.substring(0, idx).trim();
};

interface OpenAIMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

const generateText = async (systemInstruction: string, prompt: Content[] | string, configOverrides: any = {}): Promise<string> => {
    const apiConfig = getApiConfig();
    if (!apiConfig || !apiConfig.endpoint || !apiConfig.modelName) {
        throw new Error("API 未配置。请在设置中提供 API 端点和模型名称。");
    }

    const messages: OpenAIMessage[] = [];
    if (systemInstruction) {
        messages.push({ role: 'system', content: systemInstruction });
    }
    
    const mapContentToMessages = (p: Content) => {
        const role = p.role === 'model' ? 'assistant' : 'user';
        const content = p.parts.map(part => part.text).join('\n');
        messages.push({ role, content });
    }

    if (typeof prompt === 'string') {
        messages.push({ role: 'user', content: prompt });
    } else {
        prompt.forEach(mapContentToMessages);
    }

    const body = {
        model: apiConfig.modelName,
        messages,
        temperature: configOverrides.temperature ?? 0.1,
        top_p: configOverrides.topP ?? 1.0,
        stream: false,
    };

    try {
        const response = await fetch(apiConfig.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(apiConfig.apiKey && { 'Authorization': `Bearer ${apiConfig.apiKey}` })
            },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error("API Error Response:", errorBody);
            throw new Error(`API 请求失败，状态码: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json();
        if (!data.choices || data.choices.length === 0 || !data.choices[0].message || !data.choices[0].message.content) {
            console.error("Invalid API response format:", data);
            throw new Error("从 API 返回的响应格式无效。");
        }

        return data.choices[0].message.content.trim();
    } catch (error) {
        console.error("API call failed.", error);
        let finalErrorMessage = `与 API 通信失败。请检查您的 API 端点、密钥和网络连接。错误: ${error instanceof Error ? error.message : '未知错误'}`;
        
        if (error instanceof TypeError && (error.message.toLowerCase().includes('fetch') || error.message.toLowerCase().includes('networkerror'))) {
             finalErrorMessage += "\n\n[调试提示]: 此错误通常表示网络连接问题、CORS 策略或无效的端点 URL。请尝试以下操作：\n1. 检查您的网络连接和防火墙设置。\n2. 确保 API 端点 URL 正确且可访问。\n3. 如果使用本地模型，请确保服务器正在运行并已配置 CORS。";
        }
        
        throw new Error(finalErrorMessage);
    }
};


const checkIfSolutionClaimsComplete = async (solution: string): Promise<boolean> => {
    const checkPrompt = `Is the following text claiming that the solution is complete?\n==========================================================\n\n${solution}\n\n==========================================================\n\nResponse in exactly "yes" or "no". No other words.`;
    const response = await generateText("", checkPrompt);
    return response.toLowerCase().includes('yes');
};

const verifySolution = async (problemStatement: string, solution: string, updateStateCallback: (id: number, message: string) => void, agentId: number): Promise<{ isCorrect: boolean; bugReport: string }> => {
    const detailedSolution = extractDetailedSolution(solution);
    if (!detailedSolution) {
        return { isCorrect: false, bugReport: "Could not extract 'Detailed Solution' section." };
    }

    const verificationPrompt = `======================================================================\n### Problem ###\n\n${problemStatement}\n\n======================================================================\n### Solution ###\n\n${detailedSolution}\n\n${VERIFICATION_REMINDER}`;
    
    const verificationResult = await generateText(VERIFICATION_SYSTEM_PROMPT, verificationPrompt);

    const checkCorrectnessPrompt = `Response in "yes" or "no". Is the following statement saying the solution is correct, or does not contain critical error or a major justification gap?\n\n${verificationResult}`;
    const correctnessResponse = await generateText("", checkCorrectnessPrompt);
    
    const isCorrect = correctnessResponse.toLowerCase().includes('yes');
    const bugReport = isCorrect ? '' : extractBugReport(verificationResult);
    
    return { isCorrect, bugReport };
};


export const runAgent = async (
    id: number, 
    problemStatement: string, 
    config: AppConfig, 
    updateStateCallback: UpdateStateCallback,
    onSuccess: (id: number, solution: string) => void
): Promise<AgentState> => {
    
    const update = (partialState: Partial<AgentState>) => updateStateCallback(id, partialState);
    const log = (message: string) => update({ log: [message] });

    let agentState: AgentState = {
        id,
        status: AgentStatus.IDLE,
        log: [],
        iteration: 0,
        consecutiveSuccesses: 0,
        consecutiveFails: 0,
        solution: null,
    };

    const timeoutPromise = new Promise<AgentState>((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), config.timeout * 1000)
    );
    
    const agentLogic = async (): Promise<AgentState> => {
        try {
            // Step 1: Initial Solution
            log(`Iteration ${agentState.iteration}: Generating initial solution...`);
            update({ status: AgentStatus.GENERATING, iteration: 1 });
            
            let fullProblemStatement = problemStatement;
            if (config.otherPrompts) {
                fullProblemStatement += `\n\nAdditional instructions: ${config.otherPrompts}`;
            }
            const userPrompts: Content[] = [{ role: 'user', parts: [{ text: fullProblemStatement }] }];
            
            let solution = await generateText(STEP1_PROMPT, userPrompts);
            
            // Step 2: Self-Improvement
            log(`Iteration ${agentState.iteration}: Performing self-improvement...`);
            update({ status: AgentStatus.SELF_IMPROVING });
            
            const improvementContents: Content[] = [
                ...userPrompts, 
                { role: 'model', parts: [{ text: solution }] }, 
                { role: 'user', parts: [{ text: SELF_IMPROVEMENT_PROMPT }] }
            ];
            agentState.solution = await generateText(STEP1_PROMPT, improvementContents);
            
            // Main Loop
            while (agentState.iteration < config.maxIterations) {
                log(`Iteration ${agentState.iteration}: Checking if solution claims to be complete.`);
                const isClaimedComplete = await checkIfSolutionClaimsComplete(agentState.solution);
                if (!isClaimedComplete) {
                    log(`Iteration ${agentState.iteration}: Solution is partial. Failing.`);
                    throw new Error("Agent generated a partial solution.");
                }

                // Step 3: Verification
                log(`Iteration ${agentState.iteration}: Verifying solution...`);
                update({ status: AgentStatus.VERIFYING });
                const { isCorrect, bugReport } = await verifySolution(problemStatement, agentState.solution, (id, msg) => log(msg), id);

                if (isCorrect) {
                    agentState.consecutiveSuccesses++;
                    agentState.consecutiveFails = 0;
                    log(`Iteration ${agentState.iteration}: Verification successful. Consecutive successes: ${agentState.consecutiveSuccesses}`);
                    update({ consecutiveSuccesses: agentState.consecutiveSuccesses, consecutiveFails: 0 });

                    if (agentState.consecutiveSuccesses >= config.requiredSuccesses) {
                        log('SUCCESS! Solution passed all checks.');
                        update({ status: AgentStatus.SUCCESS });
                        onSuccess(id, agentState.solution);
                        return agentState;
                    }
                } else {
                    agentState.consecutiveFails++;
                    agentState.consecutiveSuccesses = 0;
                    log(`Iteration ${agentState.iteration}: Verification failed. Consecutive fails: ${agentState.consecutiveFails}`);
                    update({ consecutiveFails: agentState.consecutiveFails, consecutiveSuccesses: 0 });

                    if (agentState.consecutiveFails >= config.maxErrors) {
                         throw new Error(`Agent failed verification ${config.maxErrors} consecutive times.`);
                    }

                    // Step 4: Correction
                    log(`Iteration ${agentState.iteration}: Correcting solution based on bug report...`);
                    update({ status: AgentStatus.CORRECTING });

                    const correctionContents: Content[] = [
                        ...userPrompts,
                        { role: 'model', parts: [{ text: agentState.solution }] },
                        { role: 'user', parts: [{ text: `${CORRECTION_PROMPT}\n\n${bugReport}` }] },
                    ];
                    agentState.solution = await generateText(STEP1_PROMPT, correctionContents);
                }
                
                agentState.iteration++;
                update({ iteration: agentState.iteration });
            }
            throw new Error(`Reached max iterations (${config.maxIterations}) without a conclusive result.`);
        } catch (error) {
            const message = error instanceof Error ? error.message : "An unknown error occurred.";
            log(`FAILED: ${message}`);
            update({ status: AgentStatus.FAILED });
            return agentState;
        }
    };

    try {
        const finalState = await Promise.race([agentLogic(), timeoutPromise]);
        return finalState;
    } catch (error) {
        const message = error instanceof Error ? error.message : "An unknown error occurred.";
        if (message === 'Timeout') {
            log('TIMED OUT.');
            update({ status: AgentStatus.TIMED_OUT });
        } else {
            log(`CRITICAL FAILURE: ${message}`);
            update({ status: AgentStatus.FAILED });
        }
        return agentState;
    }
};