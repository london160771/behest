import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorBox, Icon, Loading, Mono, PageHead, Panel, StatusChip } from '../components/ui.jsx';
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
    <Panel icon="user" title="Sign in with your wallet">
      <p className="bh-sub mb-3">Connect the Concordium Browser Wallet (Testnet) and sign a one-time challenge. No password, no Behest account: your wallet is the login and the chain says which agents you own.</p>
      <button className="btn btn-primary" onClick={go} disabled={busy}>
        <Icon name="key" /> {busy ? 'Waiting for the wallet…' : 'Connect wallet and sign in'}
      </button>
      {error && <div className="mt-3"><ErrorBox error={error} /></div>}
    </Panel>
  );
}

function AgentRow({ agent }) {
  const status = agent.mandate ? agent.mandate.status : 'NO MANDATE';
  return (
    <Link to={`/app/${agent.agentToken}`} className="bh-panel bh-panel-pad bh-row-card">
      <span className="bh-avatar">#{agent.tokenId}</span>
      <div className="min-w-0 flex-grow-1">
        <div className="fw-medium">Agent #{agent.tokenId}</div>
        <Mono className="small text-secondary">{agent.agentToken}</Mono>
      </div>
      <StatusChip status={status} kind={status === 'ACTIVE' ? 'allow' : status === 'SILENT' ? 'warn' : 'neutral'} />
      <Icon name="arrowRight" className="text-secondary" />
    </Link>
  );
}

function AgentList({ data, onSignOut }) {
  return (
    <Panel
      icon="bot"
      title="Agents you own"
      count={data.agents.length}
      end={
        <button className="btn btn-sm btn-quiet" onClick={onSignOut}>
          Sign out
        </button>
      }
    >
      <p className="bh-sub">
        Signed in as <Mono>{data.account}</Mono>
      </p>
      {data.agents.length === 0 && (
        <div className="bh-note">
          <div className="fw-medium mb-1">No agents owned by this account on testnet</div>
          Register an agent in the Concordium Agent Registry (CIS-8004) with this account, then reload.
        </div>
      )}
      <div className="d-grid gap-2">
        {data.agents.map((a) => (
          <AgentRow key={a.agentToken} agent={a} />
        ))}
      </div>
    </Panel>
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
