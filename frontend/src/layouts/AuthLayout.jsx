import { Command, Sparkles } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';

const CORE_WORKFLOW_STEPS = [
  {
    step: '1',
    title: 'Capture notifications & files',
    desc: 'Upload scholarship, exam, or career notices in one vault.',
  },
  {
    step: '2',
    title: 'Surface missing requirements',
    desc: 'Connect existing certificates and detect blocked prerequisites.',
  },
  {
    step: '3',
    title: 'Track tasks & deadlines',
    desc: 'Turn checklists into prioritized steps until submission.',
  },
];

/**
 * Split-screen authentication shell with Forest Green showcase and Warm Ivory form area.
 */
export function AuthLayout() {
  return (
    <div className="ls-auth-shell">
      <section className="ls-auth-showcase" aria-label="LifeSync Overview">
        <Link to="/dashboard" className="ls-auth-brand">
          <div className="ls-brand-mark">
            <Command size={21} strokeWidth={2.4} />
          </div>
          <div className="ls-brand-text">
            <strong>
              LifeSync<span>.</span>
            </strong>
            <small>INTELLIGENT LIFE ADMINISTRATION</small>
          </div>
        </Link>

        <div className="ls-auth-hero">
          <div className="ls-auth-eyebrow">
            <Sparkles size={13} />
            <span>One platform. Every important step.</span>
          </div>
          <h1>
            Every document, <span>deadline</span>, and workflow in harmony.
          </h1>
          <p>
            LifeSync brings your certificates, tasks, requirements, and applications into a
            calm, structured personal command center.
          </p>

          <div className="ls-auth-pipeline">
            {CORE_WORKFLOW_STEPS.map((item) => (
              <div className="ls-auth-step" key={item.step}>
                <span className="ls-auth-step-num">{item.step}</span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ls-auth-footer">
          <span>LifeSync Platform</span>
          <span>Forest Green &amp; Champagne Edition</span>
        </div>
      </section>

      <section className="ls-auth-form-panel">
        <div className="ls-auth-card">
          <Outlet />
        </div>
      </section>
    </div>
  );
}
