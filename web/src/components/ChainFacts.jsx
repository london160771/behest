import { Mono, Panel, Prop, StatusChip, Tag } from './ui.jsx';

function cardText(checks) {
  if (!checks.hasCard) return 'None set (badge and card checks skipped)';
  return `Badge ${checks.badge ? 'valid' : 'invalid'}, card ${checks.card ? 'matches' : 'mismatch'}`;
}

export default function ChainFacts({ detail }) {
  const { agent, plumbing } = detail;
  return (
    <Panel icon="link" title="On Concordium testnet" end={<Tag kind="accent">Read live</Tag>}>
      <dl className="bh-props">
        <Prop icon="user" label="Owner">
          <Mono className="small">{agent.owner}</Mono>
        </Prop>
        <Prop icon="pulse" label="Registry status">
          <span className="d-inline-flex flex-wrap gap-2 align-items-center">
            <Tag>{agent.status}</Tag>
            <StatusChip status={plumbing.ok ? 'PASS' : 'FAIL'} />
          </span>
        </Prop>
        <Prop icon="card" label="Agent card">
          <span className="small">{cardText(plumbing.checks)}</span>
        </Prop>
        <Prop icon="hash" label="Anchored mandate">
          <Mono className="small">{detail.anchoredHash || 'none'}</Mono>
        </Prop>
      </dl>
    </Panel>
  );
}
