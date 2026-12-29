import { ArrowRight, Compass, GitBranch, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, CardHeader, DemoBadge, ProgressBar } from '../common';

const SAMPLE_WORKFLOW = {
  title: 'Merit Scholarship Application (Sample)',
  progress: 60,
  stepsCompleted: 3,
  stepsTotal: 5,
  nextStep: 'Obtain Income Certificate',
};

const SAMPLE_OPPORTUNITIES = [
  { name: 'National Merit Scholarship', org: 'Ministry of Education', tag: 'Scholarship' },
  { name: 'Summer Engineering Internship', org: 'Partner Program', tag: 'Internship' },
];

/**
 * Clearly labeled frontend prototype preview for Workflow & Opportunity modules
 * scheduled for Phases 6–7 (kept strictly separate from real backend statistics).
 */
export function PrototypePreviewSection() {
  return (
    <section className="ls-proto-band" aria-label="Prototype module previews">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '1.0625rem', fontWeight: 800 }}>Smart Management Preview</h2>
            <DemoBadge label="Frontend Prototype — Sample Data" />
          </div>
          <p style={{ marginTop: 4, fontSize: '0.8125rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Info size={14} aria-hidden="true" />
            <span>
              Illustrative workflow and opportunity previews only — not counted in your live database statistics above.
            </span>
          </p>
        </div>
      </div>

      <div className="ls-proto-grid">
        <Card variant="default" padding="md">
          <CardHeader
            title="Workflow Progress Preview"
            subtitle={SAMPLE_WORKFLOW.title}
            action={<GitBranch size={17} style={{ color: 'var(--color-forest)' }} />}
          />
          <ProgressBar
            value={SAMPLE_WORKFLOW.progress}
            label={`${SAMPLE_WORKFLOW.stepsCompleted} of ${SAMPLE_WORKFLOW.stepsTotal} sample steps done`}
            variant="champagne"
          />
          <div
            style={{
              marginTop: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: '0.78125rem', color: 'var(--color-text-secondary)' }}>
              Next step: <strong>{SAMPLE_WORKFLOW.nextStep}</strong>
            </span>
            <Link to="/workflows">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight size={14} />}>
                Workflows (Phase 6)
              </Button>
            </Link>
          </div>
        </Card>

        <Card variant="default" padding="md">
          <CardHeader
            title="Upcoming Opportunities Preview"
            subtitle="Sample tracked programs"
            action={<Compass size={17} style={{ color: 'var(--color-forest)' }} />}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {SAMPLE_OPPORTUNITIES.map((opp) => (
              <div
                key={opp.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--color-ivory)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.84375rem' }}>{opp.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{opp.org}</div>
                </div>
                <Badge variant="champagne">{opp.tag}</Badge>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
            <Link to="/opportunities">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight size={14} />}>
                Opportunities (Phase 7)
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </section>
  );
}
