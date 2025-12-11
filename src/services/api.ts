// API Service for backend communication
import type { BlockDefinition } from '../data/blockCatalog';

// Get API URL from environment variable
// In production, this should be set to your backend URL (e.g., https://kab-backend.onrender.com/api)
// For development, defaults to localhost:3001
let API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  if (import.meta.env.DEV) {
    // Development: use localhost
    API_URL = 'http://localhost:3001/api';
  } else {
    // Production: require explicit configuration
    // Using relative path will cause issues with separate frontend/backend services
    console.error(
      '⚠️ VITE_API_URL is not configured! ' +
      'Please set VITE_API_URL environment variable to your backend URL (e.g., https://kab-backend.onrender.com/api)'
    );
    // Don't use relative /api - it won't work with separate services
    // Instead, use a placeholder that will fail clearly
    API_URL = 'https://backend-not-configured.invalid/api';
  }
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  errors?: Array<{ msg: string; param: string }>;
}

class ApiService {
  private getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = this.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
      });

      // Handle non-JSON responses
      let data;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        try {
          data = JSON.parse(text);
        } catch {
          data = { error: text || `HTTP error! status: ${response.status}` };
        }
      }

      if (!response.ok) {
        return {
          error: data.error || `HTTP error! status: ${response.status}`,
          errors: data.errors,
        };
      }

      return { data };
    } catch (error) {
      console.error('API request failed:', error);
      
      // Handle network/connection errors
      const isNetworkError = 
        error instanceof TypeError ||
        (error instanceof Error && (
          error.message.includes('Failed to fetch') ||
          error.message.includes('ERR_CONNECTION_REFUSED') ||
          error.message.includes('NetworkError') ||
          error.message.includes('Network request failed')
        ));

      if (isNetworkError) {
        return {
          error: `Cannot connect to backend server at ${API_URL}. Please check if the backend is running and VITE_API_URL is configured correctly.`,
        };
      }
      
      const errorMessage = error instanceof Error ? error.message : 'Network error';
      return {
        error: errorMessage,
      };
    }
  }

  // Auth endpoints
  async register(userData: {
    email: string;
    password: string;
    companyName: string;
    firstName?: string;
    lastName?: string;
  }) {
    const response = await this.request<{
      token: string;
      user: any;
      company: any;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.data?.token) {
      localStorage.setItem('auth_token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      localStorage.setItem('company', JSON.stringify(response.data.company));
    }

    return response;
  }

  async login(email: string, password: string) {
    const response = await this.request<{
      token: string;
      user: any;
      company: any;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.data?.token) {
      localStorage.setItem('auth_token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      localStorage.setItem('company', JSON.stringify(response.data.company));
    }

    return response;
  }

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    localStorage.removeItem('company');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): any | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  }

  // Project endpoints
  async getProjects() {
    return this.request<{ projects: any[] }>('/projects');
  }

  async getProject(id: string) {
    return this.request<{ project: any }>(`/projects/${id}`);
  }

  async createProject(projectData: {
    name: string;
    description?: string;
    data?: any;
  }) {
    const response = await this.request<{ project: any }>('/projects', {
      method: 'POST',
      body: JSON.stringify(projectData),
    });
    
    // Log for debugging
    if (response.error) {
      console.error('Create project error:', response.error, response.errors);
    }
    
    return response;
  }

  async updateProject(id: string, projectData: { name?: string; description?: string }) {
    return this.request<{ project: any }>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(projectData),
    });
  }

  async saveProjectData(id: string, data: any) {
    return this.request<{ message: string; version: number }>(`/projects/${id}/data`, {
      method: 'POST',
      body: JSON.stringify({ data }),
    });
  }

  async deleteProject(id: string) {
    return this.request<{ message: string }>(`/projects/${id}`, {
      method: 'DELETE',
    });
  }

  async createShareToken(payload: Record<string, unknown>) {
    return this.request<{ token: string }>('/projects/share', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getCatalogBlocks() {
    return this.request<{ blocks: BlockDefinition[] }>('/catalog/blocks');
  }

  async createCatalogBlock(block: BlockDefinition) {
    return this.request<{ block: BlockDefinition }>('/catalog/blocks', {
      method: 'POST',
      body: JSON.stringify(block),
    });
  }

  // Health check endpoint
  // Gemini AI endpoints
  async generateKitchenImage(data: {
    elements: Array<{
      type: string;
      x: number;
      y: number;
      width?: number;
      height?: number;
      furnitureType?: string;
      fill?: string;
    }>;
    wallColor: string;
    floorColor: string;
    ceilingColor: string;
    kitchenShape?: string;
    generateImage?: boolean;
  }) {
    return this.request<{
      success: boolean;
      original_prompt: string;
      enhanced_prompt: string;
      message?: string;
      image_provider?: string;
      image_urls?: string[];
      generation_id?: string;
      status?: string;
      image_error?: string;
    }>('/gemini/generate-kitchen', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        generateImage: data.generateImage ?? true,
      }),
    });
  }

  async generateAIDesigner(data: { prompt: string; variants?: number; projectId?: string }) {
    return this.request<{
      success: boolean;
      variants: Array<{
        id: string;
        title: string;
        enhanced_prompt?: string;
        image_urls?: string[];
        status?: string;
        image_error?: string;
      }>;
    }>('/ai-designer/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async checkHealth(): Promise<{ connected: boolean; error?: string }> {
    try {
      // Try to reach the health endpoint (without /api prefix)
      // Handle different URL formats: http://localhost:3001/api -> http://localhost:3001
      let baseUrl = API_URL;
      if (baseUrl.endsWith('/api')) {
        baseUrl = baseUrl.slice(0, -4);
      } else if (baseUrl.includes('/api/')) {
        baseUrl = baseUrl.split('/api')[0];
      }
      // Remove trailing slash
      baseUrl = baseUrl.replace(/\/$/, '');
      
      const response = await fetch(`${baseUrl}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        return { connected: true };
      } else {
        return { connected: false, error: `Server returned status ${response.status}` };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const isNetworkError = 
        error instanceof TypeError ||
        errorMessage.includes('Failed to fetch') ||
        errorMessage.includes('ERR_CONNECTION_REFUSED') ||
        errorMessage.includes('NetworkError') ||
        errorMessage.includes('Network request failed');
      
      return { 
        connected: false, 
        error: isNetworkError
          ? 'Cannot connect to backend server'
          : errorMessage
      };
    }
  }
}

export const apiService = new ApiService();

