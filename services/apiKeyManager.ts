
const STORAGE_KEY = 'openai-api-config';

interface ApiConfig {
    endpoint: string;
    apiKey: string;
    modelName: string;
}

let loadedConfig: ApiConfig | null = null;

function loadConfig() {
    const storedConfigItem = localStorage.getItem(STORAGE_KEY);
    if (storedConfigItem) {
        try {
            const parsed = JSON.parse(storedConfigItem);
            // Basic validation: use if endpoint is a non-empty string.
            if (parsed && typeof parsed.endpoint === 'string' && parsed.endpoint.trim() !== '') {
                loadedConfig = {
                    endpoint: parsed.endpoint.trim(),
                    apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '',
                    modelName: typeof parsed.modelName === 'string' ? parsed.modelName.trim() : ''
                };
                return;
            }
        } catch (e) {
            console.error("Failed to parse API config from localStorage", e);
        }
    }

    // Fallback to environment variables if available and localStorage is not set/valid
    const envEndpoint = process.env.OPENAI_API_ENDPOINT;
    const envApiKey = process.env.API_KEY || process.env.OPENAI_API_KEY;
    const envModelName = process.env.OPENAI_MODEL_NAME;

    if (envEndpoint && envModelName) {
        loadedConfig = { 
            endpoint: envEndpoint, 
            apiKey: envApiKey || '', 
            modelName: envModelName 
        };
        return;
    }
    
    loadedConfig = null;
}

// Load config on module initialization
loadConfig();

/**
 * Gets the current API configuration.
 * @returns An object with endpoint, apiKey, and modelName, or null if not configured.
 */
export function getApiConfig(): ApiConfig | null {
    loadConfig(); // Reload in case it was set in another tab
    return loadedConfig;
}

/**
 * Saves the API configuration to localStorage.
 * @param newConfig - An object with endpoint, apiKey, and modelName.
 */
export function saveApiConfig(newConfig: ApiConfig) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
    loadConfig(); // Reload the config into memory
}

/**
 * Checks if the API is configured.
 * @returns True if both the endpoint and modelName are set, false otherwise.
 */
export function isApiConfigured(): boolean {
    loadConfig(); // Reload in case it was set in another tab
    // An endpoint and model name are now required for the app to function.
    return loadedConfig !== null && !!loadedConfig.endpoint && !!loadedConfig.modelName;
}