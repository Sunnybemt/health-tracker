const B = '/api';
async function req<T>(url: string, opts?: RequestInit): Promise<T> {
  const r = await fetch(`${B}${url}`, { headers: { 'Content-Type': 'application/json', ...opts?.headers }, ...opts });
  if (!r.ok) { const e = await r.json().catch(()=>({})); throw new Error(e?.error || r.statusText); }
  if (r.status === 204) return undefined as T;
  return r.json();
}

export const api = {
  // Profile
  getProfile: () => req<{data:Record<string,unknown>|null}>('/profile'),
  saveProfile: (b:Record<string,unknown>) => req<{data:Record<string,unknown>}>('/profile', {method:'POST',body:JSON.stringify(b)}),
  // Records
  getRecords: (limit=30) => req<{data:Record<string,unknown>[]}>(`/records?limit=${limit}`),
  addRecord: (b:Record<string,unknown>) => req<{data:Record<string,unknown>}>('/records', {method:'POST',body:JSON.stringify(b)}),
  deleteRecord: (id:string) => req<{success:boolean}>(`/records/${id}`, {method:'DELETE'}),
  // Custom Metrics
  getMetrics: () => req<{data:Record<string,unknown>[]}>('/metrics'),
  addMetric: (b:Record<string,unknown>) => req<{data:Record<string,unknown>}>('/metrics', {method:'POST',body:JSON.stringify(b)}),
  deleteMetric: (id:string) => req<{success:boolean}>(`/metrics/${id}`, {method:'DELETE'}),
  // AI Coach
  aiChat: (message:string) => req<{data:Record<string,unknown>}>('/ai/chat', {method:'POST',body:JSON.stringify({message})}),
  aiHistory: () => req<{data:Record<string,unknown>[]}>('/ai/history'),
};
