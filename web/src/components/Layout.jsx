import { NavLink, Outlet } from 'react-router-dom';
import { Mark } from './ui.jsx';

const NAV = [
  ['/', 'Home'],
  ['/app', 'My agents'],
  ['/judge', 'Try the demo'],
  ['/docs', 'Docs'],
];

export default function Layout() {
  return (
    <>
      <div className="bh-banner" role="note">
        <span className="bh-dot" aria-hidden="true" /> REAL TESTNET · Concordium
      </div>
      <nav className="bh-nav">
        <div className="container">
          <NavLink className="bh-brand" to="/">
            <Mark size={24} />
            Behest
          </NavLink>
          <ul className="bh-links">
            {NAV.map(([to, label]) => (
              <li key={to}>
                <NavLink to={to} end={to === '/'}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <main className="container">
        <Outlet />
      </main>
      <footer className="bh-footer">
        <div className="container d-flex flex-wrap gap-3 justify-content-between">
          <span>Concordium testnet only. Purchases and transfers are simulated; the checks are real.</span>
          <a href="https://github.com/london160771/behest" target="_blank" rel="noreferrer">
            Source on GitHub
          </a>
        </div>
      </footer>
    </>
  );
}
