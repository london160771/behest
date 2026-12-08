import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useMatch } from 'react-router-dom';
import { Icon, Mark } from './ui.jsx';

const NAV = [
  ['/', 'Home', 'home'],
  ['/app', 'My agents', 'bot'],
  ['/judge', 'Try the demo', 'play'],
  ['/docs', 'Developer guide', 'book'],
];

const TITLES = [
  ['/app', 'My agents', 'bot'],
  ['/judge', 'Judge Mode', 'play'],
  ['/docs', 'Developer guide', 'book'],
  ['/verify', 'Receipt', 'receipt'],
];

const AGENT_NAV = [
  ['', 'Overview', 'shield'],
  ['orders', 'Orders', 'send'],
  ['keys', 'Agent keys', 'key'],
  ['receipts', 'Receipts', 'receipt'],
];

function titleFor(path, section) {
  if (section !== undefined) return AGENT_NAV.find(([to]) => to === section) ?? AGENT_NAV[0];
  return TITLES.find(([prefix]) => path.startsWith(prefix)) ?? ['/', 'Home', 'home'];
}

function AgentNav({ token }) {
  return (
    <nav>
      <div className="bh-side-label">This agent</div>
      <ul className="bh-side-nav">
        {AGENT_NAV.map(([to, label, icon]) => (
          <li key={label}>
            <NavLink to={`/app/${token}${to ? `/${to}` : ''}`} end>
              <Icon name={icon} size={17} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Sidebar({ onClose, token }) {
  return (
    <aside className="bh-sidebar" id="bh-sidebar" aria-label="Main">
      <div className="d-flex align-items-center justify-content-between">
        <Link className="bh-brand" to="/">
          <Mark size={26} />
          Behest
        </Link>
        <button className="btn btn-quiet btn-icon bh-menu-btn" onClick={onClose} aria-label="Close menu">
          <Icon name="x" />
        </button>
      </div>
      <Link className="btn btn-primary bh-side-cta" to="/app">
        <Icon name="plus" /> Open app
      </Link>
      <nav>
        <div className="bh-side-label">General</div>
        <ul className="bh-side-nav">
          {NAV.map(([to, label, icon]) => (
            <li key={to}>
              <NavLink to={to} end={to !== '/judge' && to !== '/docs'}>
                <Icon name={icon} size={17} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      {token && <AgentNav token={token} />}
      <div className="bh-side-foot">
        <p className="bh-side-note mb-0">Concordium testnet only. Purchases and transfers are simulated; the checks are real.</p>
        <ul className="bh-side-nav">
          <li>
            <a href="https://github.com/london160771/behest" target="_blank" rel="noreferrer">
              <Icon name="github" size={17} />
              Source on GitHub
            </a>
          </li>
        </ul>
      </div>
    </aside>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const agentMatch = useMatch('/app/:token/*');
  const token = agentMatch?.params.token;
  const [, title, titleIcon] = titleFor(pathname, token ? agentMatch.params['*'] : undefined);
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <div className={`bh-shell ${open ? 'is-open' : ''}`}>
      <Sidebar onClose={() => setOpen(false)} token={token} />
      <div className="bh-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
      <div className="bh-main">
        <header className="bh-topbar">
          <button className="btn btn-quiet btn-icon bh-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu" aria-controls="bh-sidebar" aria-expanded={open}>
            <Icon name="menu" />
          </button>
          <div className="bh-topbar-title">
            <Icon name={titleIcon} />
            {title}
          </div>
          <span className="bh-net" role="note">
            <span className="bh-net-dot" aria-hidden="true" /> REAL TESTNET
          </span>
        </header>
        <main className="bh-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
