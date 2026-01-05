import { Router } from 'express';
import type { Request, Response } from 'express';
import { evaluateFlag } from '../services/evaluationService.js';
import { flags } from './flags.js';

export const router = Router();

// Evaluate a feature flag
router.post('/', (req: Request, res: Response) => {
  const { flagKey, environment, tenantId, userId } = req.body;

  // 1. VALIDATION: Check for missing fields FIRST
  if (!flagKey || !userId || !environment) {
    return res.status(400).json({ 
      error: "Missing required fields: flagKey, userId, and environment are mandatory." 
    });
  }

  // 2. LOGIC: Get the flag from our storage
  const flag = flags.get(flagKey);

  // 3. EVALUATION: Run the business logic service
  try {
    const result = evaluateFlag(flag, { flagKey, environment, tenantId, userId });
    
    // 4. RESPONSE: Send the final result and STOP
    return res.json(result);
  } catch (error) {
    // 5. ERROR HANDLING: Catch unexpected issues (like hashing errors)
    console.error("Evaluation Error:", error);
    return res.status(500).json({ error: "Internal server error during evaluation." });
  }
});