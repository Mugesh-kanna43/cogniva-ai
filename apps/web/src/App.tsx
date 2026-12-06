import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from './layouts/AppShell';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage';

const queryClient = new QueryClient();

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />

          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route
              path="/chat"
              element={
                <ModulePlaceholderPage
                  moduleName="AI Assistant (Module 5)"
                  description="Conversational AI with source citation drawer, confidence metrics, and follow-up suggestions."
                  plannedFeatures={[
                    'Ask AI prompt bar with Focus & Attach controls',
                    'Structured AI answer cards with key points',
                    'Right-hand Sources panel with page citations',
                    'Suggested & follow-up question chips',
                  ]}
                />
              }
            />
            <Route
              path="/documents"
              element={
                <ModulePlaceholderPage
                  moduleName="Document Library (Module 4)"
                  description="Upload, search, filter, preview, and organize PDF, DOCX, and TXT files."
                  plannedFeatures={[
                    'Drag-and-drop PDF / DOCX / TXT uploader',
                    'Search and file-type filtering',
                    'Document preview drawer & metadata inspector',
                    'Collection assignment and safe deletion',
                  ]}
                />
              }
            />
            <Route
              path="/research"
              element={
                <ModulePlaceholderPage
                  moduleName="Research Workspace (Module 6)"
                  description="Multi-document research synthesis, document comparison, and report export."
                  plannedFeatures={[
                    'Research topic input and document selector',
                    'Side-by-side document comparison',
                    'Structured research report generator',
                    'Citation trail and export controls',
                  ]}
                />
              }
            />
            <Route
              path="/collections"
              element={
                <ModulePlaceholderPage
                  moduleName="Collections (Module 7)"
                  description="Create knowledge collections, assign documents, and run collection-scoped AI chat."
                  plannedFeatures={[
                    'Create & manage collections',
                    'Add/remove documents per collection',
                    'Search within collection boundaries',
                    'Launch collection-scoped Ask AI threads',
                  ]}
                />
              }
            />
            <Route
              path="/analytics"
              element={
                <ModulePlaceholderPage
                  moduleName="Analytics (Module 8)"
                  description="Track document upload metrics, retrieval performance, and response latency."
                  plannedFeatures={[
                    'Document ingestion & file-type breakdown',
                    'Query volume & latency trends',
                    'Most-used collections leaderboard',
                    'Processing status summary',
                  ]}
                />
              }
            />
            <Route
              path="/settings"
              element={
                <ModulePlaceholderPage
                  moduleName="Settings (Module 10)"
                  description="Manage user profile, theme preferences, and local Ollama AI model configuration."
                  plannedFeatures={[
                    'User profile & workspace preferences',
                    'Theme & accessibility settings',
                    'Local LLM & embedding model selector (4GB VRAM aware)',
                    'Account security & session overview',
                  ]}
                />
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
