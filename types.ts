
export interface CBCMetrics {
  wbc: string;
  rbc: string;
  hgb: string;
  hct: string;
  mcv: string;
  mch: string;
  mchc: string;
  plt: string;
  nrbc_percent: string;
  ret_percent: string;
  irf: string;
}

export interface AnalysisResponse {
  summary: string;
  abnormalities: Array<{
    parameter: string;
    value: string;
    level: 'critical' | 'warning' | 'normal';
    description: string;
  }>;
  differential_diagnosis: string[];
  recommendations: string[];
  classification: string;
}
