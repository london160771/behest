import { useState } from 'react';
import { ErrorBox, Ext, Icon, Mono, Panel, Progress, Prop, StatusChip } from './ui.jsx';
import { useAction } from './useAction.js';
import { mandateBody, signalBody, formatCents } from '../lib/bodies.js';
import { signedPost } from '../lib/session.js';
import { sendSetMetadata } from '../lib/wallet.js';

const TX_EXPLORER = 'https://testnet.ccdscan.io/?dcount=1&dentity=transaction&dhash=';
const DEFAULT_FORM = { actions: 'buy', counterparties: 'data-shop', perActionCapCents: '500', totalCapCents: '2000', expiresInHours: '72', checkInMinutes: '1440' };
const FIELDS = [
  ['actions', 'Allowed actions (comma separated)'],
  ['counterparties', 'Allowed counterparties (comma separated)'],
  ['perActionCapCents', 'Per-action cap (cents)'],
  ['totalCapCents', 'Total cap (cents)'],
  ['expiresInHours', 'Expires in (hours)'],
  ['checkInMinutes', 'Check in at least every (minutes)'],
];

function NewMandate({ agent, onDone }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const action = useAction(onDone);
  const submit = (e) => {
    e.preventDefault();
    action.run(() => signedPost(`/api/agents/${agent.agentToken}/mandates`, agent.owner, mandateBody({ agent: agent.agentToken, owner: agent.owner, form, now: Date.now(), nonce: crypto.randomUUID() })));
  };
  return (
    <form onSubmit={submit} className="row g-3">
      {FIELDS.map(([k, label]) => (
        <label key={k} className="col-12 col-md-6 bh-field">
          {label}
          <input className="form-control" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required />
        </label>
      ))}
      <div className="col-12">
        <button className="btn btn-primary" disabled={action.busy}>
          <Icon name="key" /> {action.busy ? 'Sign in your wallet…' : 'Sign mandate'}
        </button>
      </div>
      {action.error && <div className="col-12"><ErrorBox error={action.error} /></div>}
    </form>
  );
}

function Anchor({ agent, mandate, anchorPayload, onDone }) {
  const action = useAction(onDone);
  return (
    <div className="bh-note mt-3">
      <p className="mb-2">Write the mandate hash to agent #{agent.tokenId}’s on-chain metadata (key <code>behest:mandate</code>). Your wallet signs and sends a testnet transaction.</p>
      <div className="d-flex flex-wrap align-items-center gap-2">
        <button className="btn btn-primary btn-sm" disabled={action.busy || !anchorPayload} onClick={() => action.run(() => sendSetMetadata(agent.owner, anchorPayload))}>
          <Icon name="link" size={14} /> {action.busy ? 'Confirm in your wallet…' : 'Anchor on Concordium'}
        </button>
        {!anchorPayload && <span className="small">Could not build the transaction right now; reload to retry.</span>}
      </div>
      {action.result && (
        <div className="small mt-2">
          Sent. Tx <Ext href={`${TX_EXPLORER}${action.result}`}><Mono>{action.result.slice(0, 16)}…</Mono></Ext>. Reload in a minute; if it still says NOT ANCHORED, open the tx to see whether the chain rejected it.
        </div>
      )}
      {action.error && <div className="mt-2"><ErrorBox error={action.error} /></div>}
      <div className="small mt-2">Mandate hash <Mono>{mandate.hash}</Mono></div>
    </div>
  );
}

function Terms({ mandate }) {
  const { body } = mandate;
  return (
    <dl className="bh-props">
      <Prop icon="check" label="Actions">{body.allowedActions.join(', ')}</Prop>
      <Prop icon="user" label="Counterparties">{body.allowedCounterparties.join(', ')}</Prop>
      <Prop icon="card" label="Caps">
        {formatCents(body.perActionCapCents)} per action · {formatCents(body.totalCapCents)} total
      </Prop>
      <Prop icon="pulse" label={`Spent ${formatCents(mandate.spentCents)}`}>
        <Progress value={mandate.spentCents} total={body.totalCapCents} />
      </Prop>
      <Prop icon="clock" label="Expires">
        <Mono className="small">{body.expiresAt}</Mono>
      </Prop>
      <Prop icon="pulse" label="Check-in">
        every {body.checkInIntervalSec / 60} min · last <Mono className="small">{mandate.lastCheckinAt || 'none'}</Mono>
      </Prop>
    </dl>
  );
}

export default function MandatePanel({ detail, onChange }) {
  const { agent, mandate, anchored, anchorPayload } = detail;
  const signal = useAction(onChange);
  const send = (type) => signal.run(() => signedPost(`/api/agents/${agent.agentToken}/${type}s`, agent.owner, signalBody(type, { agent: agent.agentToken, mandate: mandate.hash, now: Date.now(), nonce: crypto.randomUUID() })));
  const ended = !mandate || mandate.status === 'REVOKED' || mandate.status === 'EXPIRED';
  const chips = mandate && (
    <span className="d-inline-flex flex-wrap gap-2">
      <StatusChip status={mandate.status} kind={mandate.status === 'ACTIVE' ? 'allow' : mandate.status === 'SILENT' ? 'warn' : 'neutral'} />
      <StatusChip status={anchored ? 'ANCHORED' : 'NOT ANCHORED'} kind={anchored ? 'allow' : 'warn'} />
    </span>
  );
  return (
    <Panel icon="file" title="Mandate" end={chips}>
      {mandate && <Terms mandate={mandate} />}
      {mandate && !anchored && !ended && <Anchor agent={agent} mandate={mandate} anchorPayload={anchorPayload} onDone={onChange} />}
      {mandate && !ended && (
        <div className="d-flex gap-2 mt-3">
          <button className="btn btn-sm btn-secondary" disabled={signal.busy} onClick={() => send('checkin')}>
            <Icon name="check" size={14} /> Check in
          </button>
          <button className="btn btn-sm btn-danger" disabled={signal.busy} onClick={() => send('revocation')}>
            Revoke mandate
          </button>
        </div>
      )}
      {signal.error && <div className="mt-2"><ErrorBox error={signal.error} /></div>}
      {ended && (
        <div className={mandate ? 'mt-3 pt-3 border-top' : ''}>
          <NewMandate agent={agent} onDone={onChange} />
        </div>
      )}
    </Panel>
  );
}
