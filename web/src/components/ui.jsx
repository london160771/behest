import { Icon } from './icons.jsx';

export { Icon };

export function Mark({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="var(--bh-text)" />
      <path d="M16 49V31a16 16 0 0 1 32 0v18" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M32 26.5a4.6 4.6 0 0 0-2.4 8.5l-1.4 8h7.6l-1.4-8a4.6 4.6 0 0 0-2.4-8.5z" fill="#fff" />
    </svg>
  );
}

export function Ext({ href, children, className = '' }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`d-inline-flex align-items-center gap-1 ${className}`}>
      {children}
      <Icon name="arrowUpRight" size={13} />
    </a>
  );
}

export function Loading({ what = 'Reading from Concordium testnet' }) {
  return (
    <div className="d-flex align-items-center gap-2 text-secondary py-3 small" role="status">
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      <span>{what}…</span>
    </div>
  );
}

export function ErrorBox({ error, onRetry }) {
  return (
    <div className="bh-panel bh-panel-pad bh-incident" role="alert">
      <div className="d-flex align-items-center gap-2 fw-medium mb-1">
        <Icon name="alert" /> {error?.code || 'Request failed'}
      </div>
      <div className="small text-secondary mb-2 text-break">{String(error?.message || error)}</div>
      {error?.nextAction && <div className="small mb-2">Next: {error.nextAction}</div>}
      {onRetry && (
        <button className="btn btn-sm btn-secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function stampKind(status) {
  if (status === 'ALLOW' || status === 'ACTIVE' || status === 'PASS') return 'allow';
  if (status === 'CHAIN_UNREACHABLE' || status === 'OWNER_SILENT' || status === 'RATE_LIMITED' || status === 'SILENT') return 'warn';
  return 'blocked';
}

export function StatusChip({ status, kind }) {
  return <span className={`bh-tag bh-tag-mono bh-tag--${kind || stampKind(status)}`}>{status}</span>;
}

export function Tag({ children, kind = 'neutral', mono = false }) {
  return <span className={`bh-tag bh-tag--${kind} ${mono ? 'bh-tag-mono' : ''}`}>{children}</span>;
}

export function SimTag({ children = 'SIMULATED' }) {
  return <Tag kind="warn" mono>{children}</Tag>;
}

export function Mono({ children, className = '' }) {
  return <span className={`font-monospace text-break ${className}`}>{children}</span>;
}

export function PageHead({ title, children, aside }) {
  return (
    <header className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
      <div className="min-w-0">
        <h1 className="bh-page-title">{title}</h1>
        {children && <div className="bh-page-sub">{children}</div>}
      </div>
      {aside}
    </header>
  );
}

export function Panel({ icon, title, count, end, children, className = '' }) {
  return (
    <section className={`bh-panel bh-panel-pad ${className}`}>
      {title && (
        <div className="bh-panel-head">
          {icon && <Icon name={icon} className="text-secondary" />}
          <h2>{title}</h2>
          {count !== undefined && <span className="bh-count">{count}</span>}
          {end && <div className="bh-head-end">{end}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Prop({ icon, label, children }) {
  return (
    <div className="bh-prop">
      <dt>
        <Icon name={icon} className="text-secondary" /> {label}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

export function Progress({ value, total }) {
  const pct = total > 0 ? Math.min(100, Math.round((value * 100) / total)) : 0;
  return (
    <div className="d-flex align-items-center gap-3">
      <div className="bh-progress flex-grow-1" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100">
        <span style={{ width: `${pct}%` }} />
      </div>
      <span className="small text-secondary font-monospace">{pct}%</span>
    </div>
  );
}
