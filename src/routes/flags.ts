import { Router } from 'express';
import type { Request, Response } from 'express';
import type { FeatureFlag } from '../types/index.js';

export const router = Router();
export const flags = new Map<string, FeatureFlag>();

// Seed with a test flag
flags.set('test_feature', {
  key: 'test_feature',
  description: 'Initial test flag',
  environment: 'prod',
  enabled: true,
  defaultValue: false,
  allowedTenants: ['tenantA'],
  rolloutPercentage: 50
});

// Create or update a feature flag
router.put('/:key', (req: Request, res: Response) => {
  const { key } = req.params;
  if (!key) return res.status(400).json({ error: "Missing key" });
  
  const newFlag: FeatureFlag = { ...req.body, key: String(key) };
  flags.set(key, newFlag);
  res.json({ message: "Flag saved", flag: newFlag });
});

router.get('/', (_req: Request, res: Response) => {
  res.json(Array.from(flags.values()));
});