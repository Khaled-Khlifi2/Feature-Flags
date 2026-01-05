import { createHash } from 'crypto';

export function getRolloutBucket(userId: string, flagKey: string): number {
  const hash = createHash('md5').update(userId + flagKey).digest('hex');
  const hashInt = parseInt(hash.substring(0, 8), 16);
  return hashInt % 100;
}