// Represents the response from Ollama's /api/tags endpoint
interface OllamaTagsResponse {
  models: {
    name: string;
    modified_at: string;
    size: number;
  }[];
}

// Represents a single JSON object from the streaming /api/pull response
interface OllamaPullResponse {
    status: string;
    digest?: string;
    total?: number;
    completed?: number;
    // FIX: Add optional 'error' property to handle errors from the streaming API.
    error?: string;
}


// Represents the response from Ollama's /api/generate endpoint (non-streaming)
interface OllamaGenerateResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  context: number[];
  total_duration: number;
  load_duration: number;
  prompt_eval_count: number;
  prompt_eval_duration: number;
  eval_count: number;
  eval_duration: number;
}

const OLLAMA_HOST = 'https://api.aesoftwaresolutions.com';
const API_TOKEN = 'HH-1633hh@@@';
const CONNECTION_ERROR_MESSAGE = `Connection to Ollama failed. Here's what's happening:

1.  **HTTPS Blocked:** Your server at ${OLLAMA_HOST.replace('http','https')} is likely using a self-signed or invalid SSL certificate. For security, browsers block web page requests to servers with untrusted certificates, causing a "Load failed" error.
2.  **Switching to HTTP:** I have changed the connection to use insecure 'http'.
3.  **IMPORTANT:** For this to work, you MUST serve this application from an 'http://' address (e.g., http://localhost). If you access this app via 'https://', your browser will block the 'http' request to Ollama (this is called a "mixed content" error).

Please ensure your server is running and you are accessing this application over 'http'.`;


/**
 * Fetches the list of available models from the configured Ollama instance.
 * @returns A promise that resolves to an array of model names.
 */
export async function getOllamaModels(): Promise<string[]> {
    try {
        const response = await fetch(`${OLLAMA_HOST}/api/tags`, {
            headers: {
                'Authorization': `Bearer ${API_TOKEN}`
            }
        });

        if (!response.ok) {
             if (response.status === 401) {
                throw new Error('Authentication failed. The provided API token is invalid.');
             }
             if (response.status === 404) {
                throw new Error('API endpoint not found. Please verify the Ollama host URL is correct.');
            }
            throw new Error(`API request failed with status ${response.status}`);
        }

        const data: OllamaTagsResponse = await response.json();
        if (!data.models) {
            return []; // Return empty array if no models are present
        }
        return data.models.map(model => model.name);
    } catch (error) {
        console.error("Failed to fetch models:", error);
        // Catch network errors and provide a specific message
        if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
            throw new Error(CONNECTION_ERROR_MESSAGE);
        }
        // Re-throw other errors (like the ones we threw manually above)
        throw error;
    }
}

/**
 * Downloads a model from the Ollama host, providing real-time progress updates.
 * @param modelName The name of the model to download (e.g., 'llama3:8b').
 * @param onProgress A callback function to handle progress updates.
 */
export async function downloadOllamaModel(modelName: string, onProgress: (status: string) => void): Promise<void> {
    try {
        const response = await fetch(`${OLLAMA_HOST}/api/pull`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_TOKEN}`
            },
            body: JSON.stringify({
                name: modelName,
                stream: true,
            }),
        });

        if (!response.ok) {
            const errorBody = await response.json();
            throw new Error(`Failed to start download: ${errorBody.error || `API request failed with status ${response.status}`}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
            throw new Error("Failed to get response reader for streaming download.");
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || ''; // Keep the last, possibly incomplete line

            for (const line of lines) {
                if (line.trim() === '') continue;
                try {
                    const json: OllamaPullResponse = JSON.parse(line);
                    onProgress(json.status);
                    if (json.error) {
                       throw new Error(`Download error: ${json.error}`);
                    }
                } catch (e) {
                    console.warn("Failed to parse JSON line from stream:", line);
                }
            }
        }
    } catch (error) {
        console.error("Error downloading model:", error);
        if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
            throw new Error(CONNECTION_ERROR_MESSAGE);
        }
        throw error;
    }
}


/**
 * Generates a response from a model running on the configured Ollama instance.
 * @param userInput The user's prompt.
 * @param model The name of the model to use.
 * @returns A promise that resolves to the AI's response string.
 */
export async function generateResponse(userInput: string, model: string): Promise<string> {
    const systemInstruction = `
You are an expert business process consultant specializing in optimizing workflows for local businesses. 
Your goal is to analyze the user's description of their current process and provide clear, actionable, and innovative suggestions for improvement.

Instructions:
1.  **Acknowledge and Summarize:** Briefly summarize the user's current workflow to show you've understood it.
2.  **Identify Bottlenecks:** Pinpoint specific areas of inefficiency, redundancy, or potential for error in their process.
3.  **Provide Actionable Suggestions:** Offer a list of concrete improvements. For each suggestion, explain *what* to do, *why* it's beneficial (e.g., saves time, reduces cost, improves quality), and *how* they can implement it. Suggest modern tools or technologies where applicable (e.g., CRM software, project management tools, automation scripts).
4.  **Structure Your Response:** Use markdown for clarity. Use headings, bold text, and bullet points to make the information easy to digest.
5.  **Maintain a Professional and Encouraging Tone:** Be supportive and empower the business owner to make positive changes.
`;
    try {
        const response = await fetch(`${OLLAMA_HOST}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_TOKEN}`
            },
            body: JSON.stringify({
                model: model,
                system: systemInstruction,
                prompt: userInput,
                stream: false,
            }),
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error(`API Error Body:`, errorBody);
            if (response.status === 401) {
                throw new Error('Authentication failed. The provided API token is invalid.');
            }
            throw new Error(`API request failed with status ${response.status}`);
        }

        const data: OllamaGenerateResponse = await response.json();
        
        if (!data.response) {
            throw new Error("Received an invalid or empty response from the Ollama model.");
        }
        
        return data.response;

    } catch (error) {
        console.error("Error calling Ollama API:", error);
        if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
            throw new Error(CONNECTION_ERROR_MESSAGE);
        }
        throw new Error(`Failed to get a response from the AI. ${error instanceof Error ? error.message : 'An unknown error occurred.'}`);
    }
}