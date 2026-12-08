const ICONS = {
  arrowUpRight: (
    <>
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </>
  ),
  play: <polygon points="6 3 20 12 6 21 6 3" />,
  key: (
    <>
      <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
      <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
    </>
  ),
};

export function Icon({ name, size = 16, className = '' }) {
  return (
    <svg className={`bh-icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

export function Ext({ href, children, className = '' }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`d-inline-flex align-items-center gap-1 ${className}`}>
      {children}
      <Icon name="arrowUpRight" size={14} />
    </a>
  );
}

export function Mark({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="15" fill="var(--bh-accent)" />
      <path d="M16 49V31a16 16 0 0 1 32 0v18" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M32 26.5a4.6 4.6 0 0 0-2.4 8.5l-1.4 8h7.6l-1.4-8a4.6 4.6 0 0 0-2.4-8.5z" fill="#fff" />
    </svg>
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
      <div className="fw-medium mb-1">{error?.code || 'Request failed'}</div>
      <pre className="small text-secondary mb-3 text-wrap font-monospace">{String(error?.message || error)}</pre>
      {onRetry && (
        <button className="btn btn-sm btn-quiet" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function StatusChip({ status, kind }) {
  return <span className={`bh-stamp bh-stamp--${kind || stampKind(status)}`}>{status}</span>;
}

export function stampKind(status) {
  if (status === 'ALLOW') return 'allow';
  if (status === 'CHAIN_UNREACHABLE' || status === 'OWNER_SILENT' || status === 'RATE_LIMITED') return 'warn';
  if (status === 'NEUTRAL') return 'neutral';
  return 'blocked';
}

export function Mono({ children, className = '' }) {
  return <span className={`font-monospace text-break ${className}`}>{children}</span>;
}

export function PageHead({ title, children, aside }) {
  return (
    <header className="d-flex flex-wrap align-items-end justify-content-between gap-3 pt-5 pb-4 bh-enter">
      <div>
        <h1 className="bh-page-title">{title}</h1>
        {children && <p className="bh-page-sub">{children}</p>}
      </div>
      {aside}
    </header>
  );
}
