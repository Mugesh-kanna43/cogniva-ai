import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('Cogniva AI Web App Phase 1', () => {
  it('renders the Landing Page with Cogniva AI branding', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(screen.getByText(/Transform Documents/i)).toBeInTheDocument();
    expect(screen.getByText(/Into Intelligence\./i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Launch Dashboard Preview/i })
    ).toBeInTheDocument();
  });

  it('validates Auth form input before navigating', () => {
    window.history.pushState({}, '', '/login');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByText(/Please enter a valid email address\./i)).toBeInTheDocument();
  });

  it('renders the Dashboard KPIs and toggles Light/Dark theme', () => {
    window.history.pushState({}, '', '/dashboard');
    render(<App />);
    expect(screen.getByText('Knowledge Command Center')).toBeInTheDocument();
    expect(screen.getByText('Total Documents')).toBeInTheDocument();
    expect(screen.getByText('Questions Asked')).toBeInTheDocument();
    expect(screen.getByText('AI System Health')).toBeInTheDocument();

    const themeBtn = screen.getByRole('button', { name: /Toggle color theme/i });
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('filters documents and validates uploads in Knowledge Base', () => {
    window.history.pushState({}, '', '/documents');
    render(<App />);

    expect(screen.getByText('Upload Knowledge Documents')).toBeInTheDocument();
    expect(screen.getAllByText('Enterprise_Security_Policy_v3.pdf').length).toBeGreaterThan(0);

    const filterInput = screen.getByPlaceholderText(
      /Search documents by name, topic, or collection/i
    );
    fireEvent.change(filterInput, { target: { value: 'Gateway' } });
    expect(screen.getByText('Q4_API_Gateway_Notes.txt')).toBeInTheDocument();
    expect(screen.queryByText('Product_Onboarding_Handbook.docx')).not.toBeInTheDocument();

    fireEvent.change(filterInput, { target: { value: '' } });

    const fileInput = screen.getByLabelText('Upload document files');
    const validFile = new File(['hello cogniva'], 'Research_Notes.txt', {
      type: 'text/plain',
    });
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    expect(screen.getAllByText('Research_Notes.txt').length).toBeGreaterThan(0);

    const invalidFile = new File(['bad'], 'malware.exe', {
      type: 'application/octet-stream',
    });
    fireEvent.change(fileInput, { target: { files: [invalidFile] } });
    expect(screen.getByText(/Unsupported file "malware\.exe"/i)).toBeInTheDocument();
  });

  it('renders split AI Assistant with inline citations and handles new queries', () => {
    window.history.pushState({}, '', '/chat');
    render(<App />);

    expect(screen.getByText('Upload Knowledge')).toBeInTheDocument();
    expect(screen.getByText('AI Answer')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sources' })).toBeInTheDocument();
    expect(screen.getByText(/Page 12/i)).toBeInTheDocument();

    const input = screen.getByPlaceholderText(
      /Ask a question about your uploaded documents/i
    );
    fireEvent.change(input, {
      target: { value: 'Tell me about onboarding SLA provisioning' },
    });
    fireEvent.submit(input.closest('form')!);

    expect(
      screen.getByText('Tell me about onboarding SLA provisioning')
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/Product_Onboarding_Handbook\.docx/i).length
    ).toBeGreaterThan(0);
  });

  it('generates a new research comparison report in Research', () => {
    window.history.pushState({}, '', '/research');
    render(<App />);

    expect(screen.getByText('New Research & Comparison Run')).toBeInTheDocument();
    const topicInput = screen.getByPlaceholderText(/Enter research topic/i);
    fireEvent.change(topicInput, {
      target: { value: 'Audit Controls Across Security & Onboarding' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Generate Report/i }));

    expect(
      screen.getAllByText('Audit Controls Across Security & Onboarding').length
    ).toBeGreaterThan(0);
  });

  it('creates a new collection in Collections module', () => {
    window.history.pushState({}, '', '/collections');
    render(<App />);

    const input = screen.getByPlaceholderText('New collection name...');
    fireEvent.change(input, { target: { value: 'Legal Policies' } });
    fireEvent.click(screen.getByRole('button', { name: /Create Collection/i }));

    expect(screen.getAllByText('Legal Policies').length).toBeGreaterThan(0);
  });

  it('renders Settings appearance toggle and hardware configuration', () => {
    window.history.pushState({}, '', '/settings');
    render(<App />);
    expect(screen.getByRole('button', { name: /Light Mode/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Dark Mode/i })).toBeInTheDocument();
    expect(screen.getByText('Local AI Model Configuration')).toBeInTheDocument();
    expect(screen.getByText(/RTX 3050 • 4 GB VRAM/i)).toBeInTheDocument();
  });
});
