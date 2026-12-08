import { useState } from 'react';
import { Icon, Panel } from './ui.jsx';

function exportJson(detail) {
  const strip = (r) => ({ body: r.body, signature: r.signature });
  return JSON.stringify(
    {
      agentToken: detail.agent.agentToken,
      anchoredHash: detail.anchoredHash,
      mandates: detail.records.mandates.map((m) => ({ hash: m.hash, ...strip(m) })),
      checkins: detail.records.checkins.map(strip),
      revocations: detail.records.revocations.map(strip),
      orders: detail.orders.map((o) => ({ ...strip(o), signer: o.signer })),
    },
    null,
    2,
  );
}

export default function ExportPanel({ detail }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(exportJson(detail));
    setCopied(true);
  };
  return (
    <Panel icon="copy" title="Export signed records">
      <p className="bh-sub">Copies every signed mandate, check-in, revocation and order for this agent as JSON (public signatures only, no keys). Used to build the Judge Mode demo workspace.</p>
      <button className="btn btn-sm btn-secondary" onClick={copy}>
        <Icon name={copied ? 'check' : 'copy'} size={14} /> {copied ? 'Copied' : 'Copy JSON'}
      </button>
    </Panel>
  );
}
