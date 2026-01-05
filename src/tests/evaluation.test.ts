import { describe, it, expect } from 'vitest';
import { evaluateFlag } from '../services/evaluationService.js';
import type { FeatureFlag, EvaluationRequest } from '../types/index.js';

describe('Feature Flag Evaluation Logic', () => {
  const mockFlag: FeatureFlag = {
    key: 'test_feature',
    description: 'A test feature',
    environment: 'prod',
    enabled: true,
    defaultValue: false,
    allowedTenants: ['tenantA'],
    rolloutPercentage: 50,
  };

  it('should return disabled if flag is not found', () => {
    const context: EvaluationRequest = { flagKey: 'unknown', environment: 'prod', tenantId: 'tenantA', userId: 'user1' };
    const result = evaluateFlag(undefined, context);
    expect(result.enabled).toBe(false);
    expect(result.reason).toBe('NOT_FOUND');
  });

  it('should respect the Kill Switch (enabled: false)', () => {
    const disabledFlag = { ...mockFlag, enabled: false };
    const context: EvaluationRequest = { flagKey: 'test_feature', environment: 'prod', tenantId: 'tenantA', userId: 'user1' };
    const result = evaluateFlag(disabledFlag, context);
    expect(result.enabled).toBe(false);
    expect(result.reason).toBe('DISABLED_VIA_KILL_SWITCH');
  });

  it('should return disabled on environment mismatch', () => {
    const context: EvaluationRequest = { flagKey: 'test_feature', environment: 'dev', tenantId: 'tenantA', userId: 'user1' };
    const result = evaluateFlag(mockFlag, context);
    expect(result.enabled).toBe(false);
    expect(result.reason).toBe('ENVIRONMENT_MISMATCH');
  });

  it('should return disabled if tenant is not in allowlist', () => {
    const context: EvaluationRequest = { flagKey: 'test_feature', environment: 'prod', tenantId: 'tenantB', userId: 'user1' };
    const result = evaluateFlag(mockFlag, context);
    expect(result.enabled).toBe(false);
    expect(result.reason).toBe('TENANT_NOT_ALLOWED');
  });

  it('should be deterministic (same user always gets same result)', () => {
    const context: EvaluationRequest = { flagKey: 'test_feature', environment: 'prod', tenantId: 'tenantA', userId: 'consistent_user' };
    const firstCall = evaluateFlag(mockFlag, context);
    const secondCall = evaluateFlag(mockFlag, context);
    expect(firstCall.enabled).toBe(secondCall.enabled);
  });

  it('should have a statistically sane rollout distribution', () => {
    const { allowedTenants, ...baseFlag } = mockFlag;
    const rolloutFlag: FeatureFlag = { ...baseFlag, rolloutPercentage: 10 };
    
    let enabledCount = 0;
    const totalUsers = 1000;

    for (let i = 0; i < totalUsers; i++) {
      const result = evaluateFlag(rolloutFlag, { 
        flagKey: 'test', environment: 'prod', tenantId: 'any', userId: `user_${i}` 
      });
      if (result.enabled) enabledCount++;
    }

    const percentage = (enabledCount / totalUsers) * 100;
    // Expect ~10% (buffer for small sample size)
    expect(percentage).toBeGreaterThan(7);
    expect(percentage).toBeLessThan(13);
  });
});