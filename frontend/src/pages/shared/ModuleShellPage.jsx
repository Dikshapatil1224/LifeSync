import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Layers, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, CardHeader } from '../../components/common';
import { PageHeader } from '../../components/layout/PageHeader';
import { findNavItemByPath } from '../../components/layout/navigationConfig';

/**
 * Clean architectural placeholder for routes scheduled in Phases 4–11.
 */
export function ModuleShellPage() {
  const { pathname } = useLocation();
  const navItem = findNavItemByPath(pathname);
  const Icon = navItem.icon || Layers;

  return (
    <div>
      <PageHeader
        title={navItem.label}
        subtitle={navItem.summary}
        isPrototype={navItem.mode !== 'live'}
        prototypeLabel={navItem.mode === 'hybrid' ? 'Hybrid Module (Upcoming)' : 'Frontend Prototype (Upcoming)'}
        actions={
          <Link to="/dashboard">
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft size={15} />}>
              Back to Dashboard
            </Button>
          </Link>
        }
      />

      <Card variant="elevated" padding="lg">
        <CardHeader
          title={`${navItem.label} Module Shell`}
          subtitle={`Navigation group: ${navItem.groupTitle}`}
          action={
            <Badge variant={navItem.mode === 'live' ? 'success' : 'champagne'} dot>
              {navItem.mode === 'live'
                ? 'Live Backend Target'
                : navItem.mode === 'hybrid'
                  ? 'Live + Local Hybrid'
                  : 'Frontend Prototype'}
            </Badge>
          }
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--color-forest-soft)',
              color: 'var(--color-forest)',
              flexShrink: 0,
            }}
          >
            <Icon size={24} />
          </div>
          <div style={{ flex: 1, minWidth: 240 }}>
            <p style={{ fontSize: '0.92rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
              This route is registered inside <code>AppLayout</code> with responsive navigation,
              breadcrumbs, and global search indexing. Full functionality for <strong>{navItem.label}</strong> will be built in its dedicated development phase.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
            <ShieldCheck size={16} style={{ color: 'var(--color-forest)' }} />
            <span>Route verified: <code>{pathname}</code></span>
          </div>
        </div>
      </Card>
    </div>
  );
}
