import type { Metadata } from 'next';
import '@/styles/proof.css';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';
import { Vault } from '@/components/proof/Vault';
import { projects } from '@/content/projects';
import { pendingCount, published } from '@/content/proof/load';
import { categoryLabel, evidenceLabel, typeLabel } from '@/content/proof/schema';
import { pageMeta } from '@/lib/meta';

export const metadata: Metadata = pageMeta({
  title: 'Proof',
  description: 'THE VAULT — certificates, competition records, research artifacts and submissions, each with its issuer, date, scope and evidence status.',
  path: '/proof',
});

export default function ProofPage() {
  const records = published();
  const verified = records.filter((r) => r.evidence === 'source-verified').length;
  const projectNames = Object.fromEntries(projects.map((p) => [p.slug, p.name]));
  return (
    <>
      <header className="phead wrap vhead">
        <div className="phead__meta mono">
          <span><b>Proof</b> · the vault</span>
          <span>{records.length} published · {verified} source-verified</span>
        </div>
        <div className="vhead__grid">
          <h1 className="display phead__title">
            The <span className="accent">vault</span>.
          </h1>
          <div className="vhead__side">
            <p className="lede">Certificates, competition records, research artifacts and submissions. Each one shows who issued it, when, whether it was a team or solo effort, and how sure we are.</p>
            <ul className="vhead__legend mono">
              <li><span className="tag tag--verified">Source-verified</span> an official page or a checkable artifact</li>
              <li><span className="tag tag--owner">Owner-reported</span> stated by me or my team, not independently confirmed</li>
            </ul>
            <HandNote text="more certificates coming" seed={41} size={0.95} className="vhead__note" />
          </div>
        </div>
        <Bug pose="found" width={84} className="vhead__bug" />
      </header>
      <div className="wrap">
        <Vault records={records} labels={{ type: typeLabel, category: categoryLabel, evidence: evidenceLabel }} pending={pendingCount()} projectNames={projectNames} />
      </div>
    </>
  );
}
