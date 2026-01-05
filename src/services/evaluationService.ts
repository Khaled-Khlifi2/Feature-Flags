import type { FeatureFlag, EvaluationRequest } from '../types/index.js';
import { getRolloutBucket } from '../utils/hashing.js';

// Core evaluation logic for feature flags
export function evaluateFlag(flag: FeatureFlag | undefined, context: EvaluationRequest) {
  if (!flag) return { enabled: false, reason: "NOT_FOUND" };
  if (!flag.enabled) return { enabled: false, reason: "DISABLED_VIA_KILL_SWITCH" };
  if (flag.environment !== context.environment) return { enabled: false, reason: "ENVIRONMENT_MISMATCH" };

  if (flag.allowedTenants && flag.allowedTenants.length > 0) {
    if (!flag.allowedTenants.includes(context.tenantId)) {
      return { enabled: false, reason: "TENANT_NOT_ALLOWED" };
    }
  }
// Rollout percentage check
  if (flag.rolloutPercentage !== undefined) {
    const bucket = getRolloutBucket(context.userId, flag.key);
    if (bucket < flag.rolloutPercentage) {
      return { enabled: true, reason: `ROLLOUT_BUCKET_${bucket}_LT_${flag.rolloutPercentage}` };
    }
    return { enabled: false, reason: `ROLLOUT_BUCKET_${bucket}_GTE_${flag.rolloutPercentage}` };
  }

  return { enabled: flag.defaultValue, reason: "DEFAULT_VALUE" };
}