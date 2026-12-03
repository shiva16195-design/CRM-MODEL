import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';

import { Login } from '@/pages/auth/Login';
import { Signup } from '@/pages/auth/Signup';
import { ForgotPassword } from '@/pages/auth/ForgotPassword';

import { Dashboard } from '@/pages/Dashboard';
import { CustomersList } from '@/pages/customers/CustomersList';
import { CustomerDetail } from '@/pages/customers/CustomerDetail';
import { AgentsList } from '@/pages/agents/AgentsList';
import { CreateAgent } from '@/pages/agents/CreateAgent';
import { CampaignsList } from '@/pages/campaigns/CampaignsList';
import { CreateCampaign } from '@/pages/campaigns/CreateCampaign';
import { CampaignDetail } from '@/pages/campaigns/CampaignDetail';
import { CallsList } from '@/pages/calls/CallsList';
import { CallDetail } from '@/pages/calls/CallDetail';
import { FollowUps } from '@/pages/FollowUps';
import { Analytics } from '@/pages/Analytics';
import { CRMIntegrations } from '@/pages/CRMIntegrations';
import { Settings } from '@/pages/Settings';
import { NotFound } from '@/pages/NotFound';

export default function App() {
  return (
    <Routes>
      {/* Public / auth routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Authenticated app routes */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/customers" element={<CustomersList />} />
        <Route path="/customers/:id" element={<CustomerDetail />} />

        <Route path="/agents" element={<AgentsList />} />
        <Route path="/agents/new" element={<CreateAgent />} />

        <Route path="/campaigns" element={<CampaignsList />} />
        <Route path="/campaigns/new" element={<CreateCampaign />} />
        <Route path="/campaigns/:id" element={<CampaignDetail />} />

        <Route path="/calls" element={<CallsList />} />
        <Route path="/calls/:id" element={<CallDetail />} />

        <Route path="/follow-ups" element={<FollowUps />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/crm-integrations" element={<CRMIntegrations />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Root + fallback */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
