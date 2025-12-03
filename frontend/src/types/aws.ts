export interface PricingEstimates {
  example_scenarios?: Record<string, string>;
  notes?: string | null;
}

export interface ServiceLinks {
  docs?: string | null;
  console?: string | null;
}

export interface FreeTierInfo {
  available: boolean;
  summary?: string | null;
  limits?: Record<string, string>;
}

export interface Service {
  id: string;
  name: string;
  category: string;
  summary: string;
  detailed_description?: string[];
  key_features: string[];
  pricing_notes: string;
  pricing_estimates?: PricingEstimates | null;
  links?: ServiceLinks | null;
  pricing_model?: string | null;
  free_tier?: FreeTierInfo | null;
  last_updated?: string | null;
}

export interface ServiceListResponse {
  services: Service[];
  total: number;
}
