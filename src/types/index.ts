export interface FeatureFlag {
  key: string;
  description: string;
  environment: string;
  enabled: boolean;
  defaultValue: boolean;
  allowedTenants?: string[];
  rolloutPercentage?: number;
}

export interface EvaluationRequest {
  flagKey: string;
  environment: string;
  tenantId: string;
  userId: string;
}