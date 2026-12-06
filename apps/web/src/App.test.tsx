import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('Cogniva AI Web App Foundation', () => {
  it('renders the Landing Page with Cogniva AI branding', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(screen.getByText(/Transform Documents/i)).toBeInTheDocument();
    expect(screen.getByText(/Into Intelligence\./i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Launch Dashboard Preview/i })).toBeInTheDocument();
  });

  it('validates Auth form input before navigating', () => {
    window.history.pushState({}, '', '/login');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByText(/Please enter a valid email address\./i)).toBeInTheDocument();
  });

  it('renders the Dashboard KPI cards and navigation shell', () => {
    window.history.pushState({}, '', '/dashboard');
    render(<App />);
    expect(screen.getByText('Knowledge Command Center')).toBeInTheDocument();
    expect(screen.getByText('Total Documents')).toBeInTheDocument();
    expect(screen.getByText('Questions Asked')).toBeInTheDocument();
    expect(screen.getByText('AI System Health')).toBeInTheDocument();
  });
});
