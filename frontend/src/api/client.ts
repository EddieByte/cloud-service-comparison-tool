import type { Service, ServiceListResponse } from '../types/aws';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

export interface ServiceQueryParams {
  category?: string;
  search?: string;
  feature?: string;
}

export async function fetchServices(params: ServiceQueryParams = {}): Promise<ServiceListResponse> {
  const url = new URL('/services', API_BASE_URL);
  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      url.searchParams.set(key, value);
    }
  });

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`Failed to load services: ${res.status}`);
  }
  return res.json();
}

export async function fetchServiceById(id: string): Promise<Service> {
  const res = await fetch(`${API_BASE_URL}/services/${encodeURIComponent(id)}`);
  if (!res.ok) {
    throw new Error(`Service not found: ${id}`);
  }
  return res.json();
}


export async function refreshService(id: string): Promise<Service> {
  const res = await fetch(`${API_BASE_URL}/services/${encodeURIComponent(id)}/refresh`, {
    method: 'POST',
  });
  if (!res.ok) {
    throw new Error(`Failed to refresh service: ${id}`);
  }
  return res.json();
}
