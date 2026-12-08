import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorBox, Loading, Mono, PageHead, StatusChip } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { signIn, signOut } from '../lib/session.js';
import { useLoad } from '../lib/useLoad.js';

function SignIn({ onDone }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  async function go() {
    setBusy(true);
    setError(null);
    try {
      await signIn();
      onDone();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="bh-panel bh-panel-pad">
      <p className="mb-3">Connect the Concordium Browser Wallet (Testnet) and sign a one-time challenge. No password, no Behest account: your wallet is the login and the chain says which agents you own.</p>
      <button className="btn btn-primary" onClick={go} disabled={busy}>
        {busy ? 'Waiting for the wallet…' : 'Connect wallet and sign in'}
      </button>
      {error && <div className="mt-3"><ErrorBox error={error} /></div>}
    </div>
  );
}

function AgentList({ data, onSignOut }) {
  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <span className="small text-secondary">
          Signed in as <Mono>{data.account}</Mono>
        </span>
        <button className="btn btn-sm btn-quiet" onClick={onSignOut}>Sign out</button>
      </div>
      {data.agents.length === 0 && (
        <div className="bh-panel bh-panel-pad">
          <div className="fw-medium mb-1">No agents owned by this account on testnet</div>
          <p className="small text-secondary mb-0">Register an agent in the Concordium Agent Registry (CIS-8004) with this account, then reload.</p>
        </div>
      )}
      <div className="d-grid gap-2">
        {data.agents.map((a) => (
          <Link key={a.agentToken} to={`/app/${a.agentToken}`} className="bh-panel bh-panel-pad bh-agent-row text-decoration-none">
            <div className="min-w-0">
              <div className="fw-medium">Agent #{a.tokenId}</div>
              <Mono className="small text-secondary">{a.agentToken}</Mono>
            </div>
            <StatusChip status={a.mandate ? a.mandate.status : 'NO MANDATE'} kind={a.mandate?.status === 'ACTIVE' ? 'allow' : 'neutral'} />
          </Link>
        ))}
      </div>
    </>
  );
}

export default function App() {
  const state = useLoad(() => api('/api/me/agents'), 'me');
  async function out() {
    await signOut();
    state.reload();
  }
  return (
    <>
      <PageHead title="My agents">Agents your account owns on the Concordium testnet registry, read live.</PageHead>
      {state.loading && <Loading />}
      {state.error?.code === 'UNAUTHENTICATED' && <SignIn onDone={state.reload} />}
      {state.error && state.error.code !== 'UNAUTHENTICATED' && <ErrorBox error={state.error} onRetry={state.reload} />}
      {state.data && <AgentList data={state.data} onSignOut={out} />}
    </>
  );
}
