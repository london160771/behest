import { Link, Outlet, useParams } from 'react-router-dom';
import { ErrorBox, Icon, Loading, Mono, PageHead } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useLoad } from '../lib/useLoad.js';

export default function Agent() {
  const { token } = useParams();
  const state = useLoad(() => api(`/api/agents/${token}`), token);
  const d = state.data;
  return (
    <>
      <PageHead
        title={d ? `Agent #${d.agent.tokenId}` : 'Agent'}
        aside={
          <Link to="/app" className="btn btn-sm btn-quiet">
            <Icon name="arrowLeft" size={14} /> My agents
          </Link>
        }
      >
        <Mono className="small">{token}</Mono>
      </PageHead>
      {state.loading && !d && <Loading />}
      {state.error && <ErrorBox error={state.error} onRetry={state.reload} />}
      {d && <Outlet context={{ detail: d, token, reload: state.reload }} />}
    </>
  );
}
