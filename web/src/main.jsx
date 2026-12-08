import 'bootstrap/dist/css/bootstrap.min.css';
import './theme.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Agent from './pages/Agent.jsx';
import { AgentKeys, AgentOrders, AgentOverview, AgentReceipts } from './pages/agent/sections.jsx';
import App from './pages/App.jsx';
import Docs from './pages/Docs.jsx';
import Judge from './pages/Judge.jsx';
import Home from './pages/Home.jsx';
import Verify from './pages/Verify.jsx';

function NotFound() {
  return <p className="pt-5">Page not found.</p>;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="app" element={<App />} />
          <Route path="app/:token" element={<Agent />}>
            <Route index element={<AgentOverview />} />
            <Route path="orders" element={<AgentOrders />} />
            <Route path="keys" element={<AgentKeys />} />
            <Route path="receipts" element={<AgentReceipts />} />
          </Route>
          <Route path="verify/:id" element={<Verify />} />
          <Route path="docs" element={<Docs />} />
          <Route path="judge" element={<Judge />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
