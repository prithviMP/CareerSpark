export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  fontFamily: string;
  headingFont: string;
  accentColor: string;
  textColor: string;
  sectionHeaderStyle: 'underline' | 'accent-bar' | 'thin-rule' | 'sidebar-rule';
  layout: 'single-column' | 'two-column-header' | 'sidebar';
  spacing: 'compact' | 'normal' | 'relaxed';
  fontSize: {
    name: number;
    heading: number;
    subheading: number;
    body: number;
    small: number;
  };
}

export const RESUME_TEMPLATES: Record<string, ResumeTemplate> = {
  classic: {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional single-column layout with serif fonts and clean section dividers',
    fontFamily: 'Georgia, "Times New Roman", serif',
    headingFont: 'Georgia, "Times New Roman", serif',
    accentColor: '#1a1a2e',
    textColor: '#1a1a1a',
    sectionHeaderStyle: 'underline',
    layout: 'single-column',
    spacing: 'normal',
    fontSize: {
      name: 22,
      heading: 13,
      subheading: 11,
      body: 10.5,
      small: 9.5,
    },
  },
  modern: {
    id: 'modern',
    name: 'Modern',
    description: 'Contemporary two-column header with sans-serif fonts and bold accent colors',
    fontFamily: '"Helvetica Neue", Arial, sans-serif',
    headingFont: '"Helvetica Neue", Arial, sans-serif',
    accentColor: '#2563eb',
    textColor: '#111827',
    sectionHeaderStyle: 'accent-bar',
    layout: 'two-column-header',
    spacing: 'normal',
    fontSize: {
      name: 24,
      heading: 12,
      subheading: 11,
      body: 10,
      small: 9,
    },
  },
  minimal: {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean and spacious design with thin horizontal rules and refined typography',
    fontFamily: '"Inter", "Segoe UI", Arial, sans-serif',
    headingFont: '"Inter", "Segoe UI", Arial, sans-serif',
    accentColor: '#374151',
    textColor: '#1f2937',
    sectionHeaderStyle: 'thin-rule',
    layout: 'single-column',
    spacing: 'relaxed',
    fontSize: {
      name: 20,
      heading: 11,
      subheading: 10,
      body: 10,
      small: 9,
    },
  },
  executive: {
    id: 'executive',
    name: 'Executive',
    description: 'Two-column sidebar with centered header — links, skills and education on the left, profile and experience on the right',
    fontFamily: '"Helvetica Neue", Arial, sans-serif',
    headingFont: '"Helvetica Neue", Arial, sans-serif',
    accentColor: '#1A202C',
    textColor: '#2D3748',
    sectionHeaderStyle: 'sidebar-rule',
    layout: 'sidebar',
    spacing: 'compact',
    fontSize: {
      name: 22,
      heading: 8.5,
      subheading: 9.5,
      body: 9,
      small: 8.5,
    },
  },
};

export const DEFAULT_TEMPLATE_ID = 'classic';
