import { verifyLabel, type Verify as V } from '@/content/projects';

/** Small evidence-status tag. `confirm` renders as a dashed "to confirm" marker. */
export function Verify({ status, label }: { status: V; label?: string }) {
  const cls = status === 'verified' ? 'tag--verified' : status === 'owner' ? 'tag--owner' : 'tag--pending';
  return <span className={`tag ${cls}`}>{label ?? verifyLabel[status]}</span>;
}
