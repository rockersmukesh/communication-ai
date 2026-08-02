const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface StartSessionRequest {
  level: 'basic' | 'intermediate' | 'professional';
  topic?: string;
}

export interface StartSessionResponse {
  sessionId: string;
  welcomeMessage: string;
  topics: string[];
}

export interface ChatRequest {
  sessionId: string;
  message: string;
}

export interface ChatResponse {
  sessionId: string;
  reply: string;
  audioUrl?: string | null;
}

export interface MistakeItem {
  incorrect: string;
  correct: string;
}

export interface EvaluationResponse {
  overallScore: number;
  grammar: number;
  vocabulary: number;
  fluency: number;
  confidence: number;
  articulation: number;
  strengths: string[];
  mistakes: MistakeItem[];
  suggestions: string[];
  feedback: string;
}

export interface MessageModel {
  sender: 'user' | 'ai';
  text: string;
}

export interface EvaluateRequest {
  sessionId: string;
  transcript: MessageModel[];
}

export interface AzureTokenResponse {
  token: string | null;
  region: string | null;
}

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || `API Error: ${response.status} ${response.statusText}`);
      }

      return (await response.json()) as T;
    } catch (error) {
      console.error(`Request to ${endpoint} failed:`, error);
      throw error;
    }
  }

  async getAzureToken(): Promise<AzureTokenResponse> {
    return this.request<AzureTokenResponse>('/api/azure-token');
  }

  async startSession(request: StartSessionRequest): Promise<StartSessionResponse> {
    return this.request<StartSessionResponse>('/api/start-session', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    return this.request<ChatResponse>('/api/chat', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async evaluateSession(request: EvaluateRequest): Promise<EvaluationResponse> {
    return this.request<EvaluationResponse>('/api/evaluate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async endSession(sessionId: string): Promise<{ status: string; sessionId: string }> {
    return this.request<{ status: string; sessionId: string }>('/api/end-session', {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    });
  }

  async getReport(sessionId: string): Promise<EvaluationResponse> {
    return this.request<EvaluationResponse>(`/api/report/${sessionId}`);
  }
}

export const apiService = new ApiService();
export default apiService;
