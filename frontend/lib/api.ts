import { supabase } from './supabase';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 
                    process.env.NEXT_PUBLIC_API_URL || 
                    'http://localhost:5000/api';

export interface ApiError extends Error {
  message: string;
  status?: number;
}

export async function getAuthToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
}

export async function apiGet<T>(path: string, options?: RequestInit & { token?: string }): Promise<T | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout
  
  try {
    const token = options?.token || await getAuthToken();
    const headers = new Headers(options?.headers || {});
    
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    const url = `${BACKEND_URL}${path}`;
    const response = await fetch(url, {
      ...options,
      method: 'GET',
      headers,
      signal: controller.signal,
      cache: 'no-store'
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      console.error(`API error: ${response.status} ${path}`);
      return null; // Return null instead of throwing
    }
    
    return await response.json() as T;
    
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      console.error(`API timeout: ${path} (backend may be cold-starting)`);
    } else {
      console.error(`API fetch error: ${path}`, error.message);
    }
    return null; // Return null instead of throwing
  }
}

export async function apiPost<T>(path: string, body: any, options?: RequestInit & { token?: string }): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout
  
  try {
    const token = options?.token || await getAuthToken();
    const isFormData = body instanceof FormData;
    const headers = new Headers(options?.headers || {});
    
    if (!isFormData && body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    const url = `${BACKEND_URL}${path}`;
    const response = await fetch(url, {
      ...options,
      method: 'POST',
      body: isFormData ? body : JSON.stringify(body),
      headers,
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      let errorMsg = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMsg = errorData.message || errorData.error || errorMsg;
      } catch {
        // Ignore parse failure
      }
      
      const error = new Error(errorMsg) as ApiError;
      error.status = response.status;
      throw error;
    }
    
    return await response.json() as T;
    
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      console.error(`API POST timeout: ${path}`);
      throw new Error(`Request timed out. The backend server may be cold-starting. Please try again in a few seconds.`);
    }
    throw error;
  }
}

export async function apiDelete<T>(path: string, options?: RequestInit & { token?: string }): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout
  
  try {
    const token = options?.token || await getAuthToken();
    const headers = new Headers(options?.headers || {});
    
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    const url = `${BACKEND_URL}${path}`;
    const response = await fetch(url, {
      ...options,
      method: 'DELETE',
      headers,
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      let errorMsg = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMsg = errorData.message || errorData.error || errorMsg;
      } catch {
        // Ignore parse failure
      }
      
      const error = new Error(errorMsg) as ApiError;
      error.status = response.status;
      throw error;
    }
    
    return await response.json() as T;
    
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      console.error(`API DELETE timeout: ${path}`);
      throw new Error(`Request timed out. Please try again.`);
    }
    throw error;
  }
}

// Named export mapping for backward compatibility with previous mock pages
export const api = {
  checkHealth: () => apiGet<{ status: string; timestamp: string }>('/health'),

  uploadResume: (userId: string, fileName: string, resumeText: string) =>
    apiPost<any>('/resumes', { user_id: userId, file_name: fileName, resume_text: resumeText }),

  getUserResumes: (userId: string) =>
    apiGet<any[]>(`/resumes/user/${userId}`),

  triggerTailoring: (userId: string, resumeId: string, jobTitle: string, jobDescription: string) =>
    apiPost<{ message: string; jobId: string; status: string }>('/jobs', {
      user_id: userId,
      resume_id: resumeId,
      job_title: jobTitle,
      job_description: jobDescription,
    }),

  getJobStatus: (jobId: string) =>
    apiGet<{ job: any; tailored: any }>(`/jobs/${jobId}`),

  getUserHistory: (userId: string) =>
    apiGet<any[]>(`/history/user/${userId}`),
};
