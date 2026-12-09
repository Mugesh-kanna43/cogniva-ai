import { describe, expect, it } from 'vitest';
import { MOBILE_PREVIEW_DOCUMENTS } from '../data/mobilePreviewData';
import {
  buildMobilePreviewAnswer,
  buildMobileResearchReport,
  formatFileSize,
  validatePickedDocument,
} from './ragPreviewHelper';

describe('Cogniva AI Mobile Helpers', () => {
  it('validates supported PDF/DOCX/TXT files and rejects unsupported types', () => {
    expect(validatePickedDocument('Policy.pdf', 1024)).toEqual({
      ok: true,
      fileType: 'PDF',
    });
    expect(validatePickedDocument('Notes.txt', 2048)).toEqual({
      ok: true,
      fileType: 'TXT',
    });
    const invalid = validatePickedDocument('script.exe', 1024);
    expect(invalid.ok).toBe(false);
  });

  it('formats byte sizes cleanly', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(153600)).toBe('150 KB');
    expect(formatFileSize(2.4 * 1024 * 1024)).toBe('2.4 MB');
  });

  it('builds grounded answers with citations and refuses unmatched queries', () => {
    const matched = buildMobilePreviewAnswer(
      'What are our data retention and VPN rules?',
      MOBILE_PREVIEW_DOCUMENTS,
      'All'
    );
    expect(matched.isGroundedMatch).toBe(true);
    expect(matched.citations?.length).toBeGreaterThan(0);

    const unmatched = buildMobilePreviewAnswer(
      'xyzzyx unknown quantum banana',
      MOBILE_PREVIEW_DOCUMENTS,
      'All'
    );
    expect(unmatched.isGroundedMatch).toBe(false);
    expect(unmatched.citations).toEqual([]);
  });

  it('builds mobile research comparison reports', () => {
    const report = buildMobileResearchReport(
      'Security vs SLA',
      MOBILE_PREVIEW_DOCUMENTS.slice(0, 2),
      'comparison'
    );
    expect(report.mode).toBe('comparison');
    expect(report.documentNames).toHaveLength(2);
    expect(report.sources).toHaveLength(2);
  });
});
