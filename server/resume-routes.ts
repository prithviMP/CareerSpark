import type { Express } from "express";
import multer from "multer";
import OpenAI from "openai";
import { z } from "zod";
import { storage } from "./storage";
import type { ParsedResume } from "@shared/schema";
import { RESUME_TEMPLATES } from "@shared/resume-templates";
import type { ResumeTemplate } from "@shared/resume-templates";
import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, TextRun, BorderStyle } from "docx";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const RESUME_MODEL_CONFIGS: Array<{ baseURL: string; apiKey: () => string | undefined; model: string; name: string }> = [
  {
    name: 'Groq / llama-3.3-70b',
    baseURL: 'https://api.groq.com/openai/v1',
    apiKey: () => process.env.GROQ_API_KEY,
    model: 'llama-3.3-70b-versatile',
  },
  {
    name: 'Groq / llama-3.1-8b',
    baseURL: 'https://api.groq.com/openai/v1',
    apiKey: () => process.env.GROQ_API_KEY,
    model: 'llama-3.1-8b-instant',
  },
  {
    name: 'Cerebras / llama-3.3-70b',
    baseURL: 'https://api.cerebras.ai/v1',
    apiKey: () => process.env.CEREBRAS_API_KEY,
    model: 'llama-3.3-70b',
  },
  {
    name: 'Gemini 2.0 Flash',
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
    apiKey: () => process.env.GEMINI_API_KEY,
    model: 'gemini-2.0-flash',
  },
  {
    name: 'OpenRouter / llama-3.3-70b',
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: () => process.env.OPENROUTER_API_KEY,
    model: 'meta-llama/llama-3.3-70b-instruct:free',
  },
  {
    name: 'OpenRouter / gpt-oss-20b',
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: () => process.env.OPENROUTER_API_KEY,
    model: 'openai/gpt-oss-20b:free',
  },
];

async function openAIWithFallback(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  opts: { temperature?: number; response_format?: { type: string } } = {}
): Promise<string> {
  let lastError: any;
  for (const cfg of RESUME_MODEL_CONFIGS) {
    const apiKey = cfg.apiKey();
    if (!apiKey) continue;
    const client = new OpenAI({ baseURL: cfg.baseURL, apiKey });
    let delay = 5000;
    for (let attempt = 0; attempt <= 2; attempt++) {
      try {
        const res = await client.chat.completions.create({
          model: cfg.model,
          messages,
          temperature: opts.temperature ?? 0.3,
          ...(opts.response_format ? { response_format: opts.response_format as any } : {}),
        });
        if (cfg !== RESUME_MODEL_CONFIGS[0] || attempt > 0) {
          console.log(`[resume] succeeded with model: ${cfg.model}`);
        }
        return res.choices[0]?.message?.content ?? '';
      } catch (err: any) {
        lastError = err;
        const s = err?.status ?? err?.statusCode;
        const m = String(err?.message ?? '');
        const canFallback = s === 429 || s === 404 || m.includes('rate') || m.includes('Provider returned error') || m.includes('No endpoints');
        if (canFallback) {
          if (attempt < 2) {
            await new Promise(r => setTimeout(r, delay));
            delay = Math.min(delay * 2, 20000);
          } else {
            console.log(`[resume] ${cfg.model} still failing, trying next model...`);
          }
        } else {
          throw err;
        }
      }
    }
  }
  throw lastError ?? new Error('All AI models failed');
}

// User context helper (demo-user pattern matching rest of codebase)
export async function getAppUserId(): Promise<string> {
  let user = await storage.getUserByUsername('demo_user');
  if (!user) {
    user = await storage.createUser({ username: 'demo_user', password: 'demo' });
  }
  return user.id;
}

// Zod schemas for AI response validation
const ParsedResumeSchema = z.object({
  contact: z.object({
    name: z.string(),
    email: z.string(),
    phone: z.string().optional(),
    location: z.string().optional(),
    linkedin: z.string().optional(),
    website: z.string().optional(),
  }),
  summary: z.string().default(''),
  experience: z.array(z.object({
    id: z.string(),
    title: z.string(),
    company: z.string(),
    startDate: z.string(),
    endDate: z.string(),
    bullets: z.array(z.object({
      id: z.string(),
      text: z.string(),
      modified: z.boolean().default(false),
    })).default([]),
  })).default([]),
  skills: z.array(z.string()).default([]),
  education: z.array(z.object({
    id: z.string(),
    degree: z.string(),
    school: z.string(),
    startDate: z.string(),
    endDate: z.string(),
  })).default([]),
});

const TailorResponseSchema = z.object({
  tailoredSummary: z.string().nullable(),
  tailoredExperience: z.array(z.object({
    id: z.string(),
    bullets: z.array(z.object({
      id: z.string(),
      text: z.string(),
      modified: z.boolean(),
    })),
  })).nullable(),
  tailoredSkills: z.array(z.string()).nullable(),
  changedBulletIds: z.array(z.string()),
  explanation: z.string(),
});

export type TailorResponse = z.infer<typeof TailorResponseSchema>;

// AI helpers
async function parseResumeText(text: string): Promise<ParsedResume> {
  const content = await openAIWithFallback([
    {
      role: "system",
      content: `You are a resume parser. Extract structured data from resume text and return ONLY valid JSON matching this exact schema. Generate unique IDs for array items using format "role_1", "bullet_1" etc.

Schema:
{
  "contact": { "name": "string", "email": "string", "phone": "string (optional)", "location": "string (optional)", "linkedin": "string (optional)", "website": "string (optional)" },
  "summary": "string",
  "experience": [{ "id": "string", "title": "string", "company": "string", "startDate": "string", "endDate": "string", "bullets": [{ "id": "string", "text": "string", "modified": false }] }],
  "skills": ["string"],
  "education": [{ "id": "string", "degree": "string", "school": "string", "startDate": "string", "endDate": "string" }]
}

Return only the JSON, no markdown.`
    },
    { role: "user", content: `Parse this resume:\n\n${text}` }
  ], { temperature: 0.1 });
  const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const raw = JSON.parse(cleaned);
  return ParsedResumeSchema.parse(raw);
}

// ─── EXECUTIVE SIDEBAR PDF ────────────────────────────────────────────────────
function generateSidebarPdf(resumeData: ParsedResume): Buffer {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageW = 612;
  const margin = 38;
  const leftColW = 158;
  const colGap = 16;
  const rightColX = margin + leftColW + colGap;
  const rightColW = pageW - rightColX - margin;

  const font = 'helvetica';
  const DARK   = '#1A202C';
  const BODY   = '#2D3748';
  const MUTED  = '#718096';
  const RULE   = '#CBD5E0';

  const hexRgb = (h: string): [number,number,number] => [
    parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16),
  ];
  const setCol = (h: string) => { const [r,g,b] = hexRgb(h); doc.setTextColor(r,g,b); };
  const setDraw = (h: string) => { const [r,g,b] = hexRgb(h); doc.setDrawColor(r,g,b); };

  // ── HEADER (centered) ─────────────────────────────────────────────────────
  const cx = pageW / 2;
  let hy = margin;

  doc.setFont(font, 'bold'); doc.setFontSize(22); setCol(DARK);
  doc.text(resumeData.contact.name || 'Your Name', cx, hy + 22, { align: 'center' });
  hy += 26;

  const contactLine = [resumeData.contact.email, resumeData.contact.phone]
    .filter(Boolean).join('   |   ');
  doc.setFont(font, 'normal'); doc.setFontSize(9); setCol(MUTED);
  doc.text(contactLine, cx, hy + 9, { align: 'center' });
  hy += 15;

  setDraw(RULE); doc.setLineWidth(0.6);
  doc.line(margin, hy, pageW - margin, hy);
  const bodyStartY = hy + 12;

  // ── SECTION HEADER helper ─────────────────────────────────────────────────
  const sectionHeader = (title: string, x: number, y: number, w: number): number => {
    doc.setFont(font, 'bold'); doc.setFontSize(8); setCol(DARK);
    doc.text(title.toUpperCase(), x, y + 8);
    setDraw(RULE); doc.setLineWidth(0.4);
    doc.line(x, y + 10, x + w, y + 10);
    return y + 17;
  };

  // ── LEFT COLUMN ───────────────────────────────────────────────────────────
  let ly = bodyStartY;
  const lx = margin;

  // LINKS
  const links: { label: string; value: string }[] = [];
  if (resumeData.contact.linkedin) links.push({ label: 'LinkedIn', value: resumeData.contact.linkedin });
  if (resumeData.contact.website)  links.push({ label: 'Website',  value: resumeData.contact.website });
  if (links.length > 0) {
    ly = sectionHeader('LINKS', lx, ly, leftColW);
    for (const lk of links) {
      doc.setFont(font, 'bold'); doc.setFontSize(8.5); setCol(DARK);
      doc.text(lk.label, lx, ly + 8.5);
      ly += 11;
      const vLines = doc.splitTextToSize(lk.value, leftColW);
      doc.setFont(font, 'normal'); setCol(BODY);
      doc.text(vLines, lx, ly);
      ly += vLines.length * 10 + 4;
    }
    ly += 6;
  }

  // SKILLS
  if (resumeData.skills?.length > 0) {
    ly = sectionHeader('SKILLS', lx, ly, leftColW);
    const skillLines = doc.splitTextToSize(resumeData.skills.join(' • '), leftColW);
    doc.setFont(font, 'normal'); doc.setFontSize(8.5); setCol(BODY);
    doc.text(skillLines, lx, ly);
    ly += skillLines.length * 10.5 + 8;
  }

  // EDUCATION
  if (resumeData.education?.length > 0) {
    ly = sectionHeader('EDUCATION', lx, ly, leftColW);
    for (const edu of resumeData.education) {
      const degLines = doc.splitTextToSize(edu.degree, leftColW);
      doc.setFont(font, 'bold'); doc.setFontSize(8.5); setCol(DARK);
      doc.text(degLines, lx, ly);
      ly += degLines.length * 10.5 + 2;

      const schLines = doc.splitTextToSize(edu.school, leftColW);
      doc.setFont(font, 'normal'); setCol(BODY);
      doc.text(schLines, lx, ly);
      ly += schLines.length * 10.5 + 2;

      doc.setFontSize(8); setCol(MUTED);
      doc.text(`${edu.startDate} – ${edu.endDate}`, lx, ly);
      ly += 13;
    }
  }

  // ── RIGHT COLUMN ──────────────────────────────────────────────────────────
  let ry = bodyStartY;
  const rx = rightColX;

  // PROFILE
  if (resumeData.summary) {
    ry = sectionHeader('PROFILE', rx, ry, rightColW);
    const sumLines = doc.splitTextToSize(resumeData.summary, rightColW);
    doc.setFont(font, 'normal'); doc.setFontSize(9); setCol(BODY);
    doc.text(sumLines, rx, ry);
    ry += sumLines.length * 11 + 10;
  }

  // EXPERIENCE
  if (resumeData.experience?.length > 0) {
    ry = sectionHeader('EXPERIENCE', rx, ry, rightColW);
    for (const role of resumeData.experience) {
      // Company + dates row
      doc.setFont(font, 'bold'); doc.setFontSize(9.5); setCol(DARK);
      doc.text(role.company.toUpperCase(), rx, ry + 9.5);
      const dateStr = `${role.startDate} – ${role.endDate}`;
      doc.setFont(font, 'normal'); doc.setFontSize(8); setCol(MUTED);
      const dw = doc.getTextWidth(dateStr);
      doc.text(dateStr, rx + rightColW - dw, ry + 9.5);
      ry += 13;

      // Title
      doc.setFont(font, 'bold'); doc.setFontSize(9); setCol(BODY);
      doc.text(role.title, rx, ry + 9);
      ry += 14;

      // Bullets
      doc.setFont(font, 'normal'); doc.setFontSize(8.5); setCol(BODY);
      for (const b of (role.bullets ?? [])) {
        const bLines = doc.splitTextToSize(`• ${b.text}`, rightColW - 6);
        doc.text(bLines, rx + 4, ry);
        ry += bLines.length * 10 + 2;
      }
      ry += 7;
    }
  }

  return Buffer.from(doc.output('arraybuffer'));
}

// ─── EXECUTIVE SIDEBAR DOCX ───────────────────────────────────────────────────
async function generateSidebarDocx(resumeData: ParsedResume): Promise<Buffer> {
  const { Table, TableRow, TableCell, WidthType, AlignmentType } = await import('docx');
  const font = 'Arial';
  const DARK_HEX   = '1A202C';
  const BODY_HEX   = '2D3748';
  const MUTED_HEX  = '718096';

  const sectionParagraph = (title: string) => new Paragraph({
    children: [new TextRun({ text: title.toUpperCase(), bold: true, size: 17, font, color: DARK_HEX })],
    border: { bottom: { color: 'CBD5E0', space: 1, style: BorderStyle.SINGLE, size: 4 } },
    spacing: { before: 140, after: 60 },
  });

  const bodyPara = (text: string, bold = false, color = BODY_HEX, size = 18) =>
    new Paragraph({
      children: [new TextRun({ text, bold, size, font, color })],
      spacing: { after: 40 },
    });

  // Left column children
  const leftChildren: Paragraph[] = [];

  // Header name paragraph (centered, spans full width — built separately)
  const headerParagraphs: Paragraph[] = [
    new Paragraph({
      children: [new TextRun({ text: resumeData.contact.name || 'Your Name', bold: true, size: 44, font, color: DARK_HEX })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
    }),
    new Paragraph({
      children: [new TextRun({
        text: [resumeData.contact.email, resumeData.contact.phone].filter(Boolean).join('   |   '),
        size: 18,
        font,
        color: MUTED_HEX,
      })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
    }),
  ];

  // LINKS
  const links: { label: string; value: string }[] = [];
  if (resumeData.contact.linkedin) links.push({ label: 'LinkedIn', value: resumeData.contact.linkedin });
  if (resumeData.contact.website)  links.push({ label: 'Website',  value: resumeData.contact.website });
  if (links.length > 0) {
    leftChildren.push(sectionParagraph('LINKS'));
    for (const lk of links) {
      leftChildren.push(bodyPara(lk.label, true, DARK_HEX, 17));
      leftChildren.push(bodyPara(lk.value, false, BODY_HEX, 17));
    }
  }

  // SKILLS
  if (resumeData.skills?.length > 0) {
    leftChildren.push(sectionParagraph('SKILLS'));
    leftChildren.push(bodyPara(resumeData.skills.join(' • '), false, BODY_HEX, 17));
  }

  // EDUCATION
  if (resumeData.education?.length > 0) {
    leftChildren.push(sectionParagraph('EDUCATION'));
    for (const edu of resumeData.education) {
      leftChildren.push(bodyPara(edu.degree, true, DARK_HEX, 17));
      leftChildren.push(bodyPara(edu.school, false, BODY_HEX, 17));
      leftChildren.push(bodyPara(`${edu.startDate} – ${edu.endDate}`, false, MUTED_HEX, 16));
    }
  }

  // Right column children
  const rightChildren: Paragraph[] = [];

  // PROFILE
  if (resumeData.summary) {
    rightChildren.push(sectionParagraph('PROFILE'));
    rightChildren.push(bodyPara(resumeData.summary, false, BODY_HEX, 18));
  }

  // EXPERIENCE
  if (resumeData.experience?.length > 0) {
    rightChildren.push(sectionParagraph('EXPERIENCE'));
    for (const role of resumeData.experience) {
      rightChildren.push(new Paragraph({
        children: [
          new TextRun({ text: role.company.toUpperCase(), bold: true, size: 19, font, color: DARK_HEX }),
          new TextRun({ text: `\t${role.startDate} – ${role.endDate}`, size: 16, font, color: MUTED_HEX }),
        ],
        spacing: { after: 30 },
      }));
      rightChildren.push(bodyPara(role.title, true, BODY_HEX, 18));
      for (const b of (role.bullets ?? [])) {
        rightChildren.push(new Paragraph({
          children: [new TextRun({ text: b.text, size: 18, font, color: BODY_HEX })],
          bullet: { level: 0 },
          spacing: { after: 30 },
        }));
      }
      rightChildren.push(new Paragraph({ children: [], spacing: { after: 80 } }));
    }
  }

  // Two-column table body
  const bodyTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            children: leftChildren,
            borders: {
              top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E0' },
            },
          }),
          new TableCell({
            width: { size: 70, type: WidthType.PERCENTAGE },
            children: rightChildren,
            borders: {
              top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
            },
          }),
        ],
      }),
    ],
  });

  const docxDoc = new Document({
    sections: [{
      children: [...headerParagraphs, bodyTable],
    }],
  });
  return await Packer.toBuffer(docxDoc);
}

// PDF Generation with auto-fit
// Strategy: measure all content at nominal sizes, compute total height,
// then scale spacing (sectionGap, roleGap, bulletGap, lineHeight) uniformly
// so that content fits within the page body height (pageH - 2*margin).

interface LayoutBlock {
  type: 'section-header' | 'role-header' | 'bullet' | 'text';
  lines: string[];
  fontSize: number;
  bold?: boolean;
  color?: string;
  rightLabel?: string;
  indentLeft?: number;
}

function buildBlocks(resumeData: ParsedResume, template: ResumeTemplate, contentW: number, doc: jsPDF): LayoutBlock[] {
  const blocks: LayoutBlock[] = [];

  const wrapText = (text: string, maxWidth: number, fontSize: number): string[] => {
    doc.setFontSize(fontSize);
    return doc.splitTextToSize(text, maxWidth);
  };

  // Summary
  if (resumeData.summary) {
    blocks.push({ type: 'section-header', lines: ['SUMMARY'], fontSize: template.fontSize.heading, bold: true });
    const lines = wrapText(resumeData.summary, contentW, template.fontSize.body);
    blocks.push({ type: 'text', lines, fontSize: template.fontSize.body });
  }

  // Experience
  if (resumeData.experience?.length > 0) {
    blocks.push({ type: 'section-header', lines: ['EXPERIENCE'], fontSize: template.fontSize.heading, bold: true });
    for (const role of resumeData.experience) {
      blocks.push({
        type: 'role-header',
        lines: [`${role.title} — ${role.company}`],
        fontSize: template.fontSize.subheading,
        bold: true,
        rightLabel: `${role.startDate} – ${role.endDate}`,
      });
      for (const bullet of (role.bullets ?? [])) {
        const blines = wrapText(`• ${bullet.text}`, contentW - 12, template.fontSize.body);
        blocks.push({ type: 'bullet', lines: blines, fontSize: template.fontSize.body, indentLeft: 8 });
      }
    }
  }

  // Skills
  if (resumeData.skills?.length > 0) {
    blocks.push({ type: 'section-header', lines: ['SKILLS'], fontSize: template.fontSize.heading, bold: true });
    const lines = wrapText(resumeData.skills.join(' • '), contentW, template.fontSize.body);
    blocks.push({ type: 'text', lines, fontSize: template.fontSize.body });
  }

  // Education
  if (resumeData.education?.length > 0) {
    blocks.push({ type: 'section-header', lines: ['EDUCATION'], fontSize: template.fontSize.heading, bold: true });
    for (const edu of resumeData.education) {
      blocks.push({
        type: 'role-header',
        lines: [edu.degree],
        fontSize: template.fontSize.subheading,
        bold: true,
        rightLabel: `${edu.startDate} – ${edu.endDate}`,
      });
      blocks.push({ type: 'text', lines: [edu.school], fontSize: template.fontSize.body, color: '#555555' });
    }
  }

  return blocks;
}

function computeNominalHeight(blocks: LayoutBlock[], lineHeight: number, sectionGap: number, roleGap: number, bulletGap: number): number {
  let h = 0;
  for (const block of blocks) {
    if (block.type === 'section-header') {
      h += sectionGap + block.fontSize + 4; // gap before + header + rule spacing
    } else if (block.type === 'role-header') {
      h += roleGap + block.fontSize + 2;
    } else if (block.type === 'bullet') {
      h += block.lines.length * lineHeight + bulletGap;
    } else {
      h += block.lines.length * lineHeight;
    }
  }
  return h;
}

// Maps template font family to jsPDF built-in font name
function pdfFont(template: ResumeTemplate): 'times' | 'helvetica' {
  return template.fontFamily.toLowerCase().includes('serif') &&
    !template.fontFamily.toLowerCase().includes('sans')
    ? 'times'
    : 'helvetica';
}

// Returns nominal spacing multipliers per template spacing profile
function spacingProfile(spacing: ResumeTemplate['spacing']): { sectionGap: number; roleGap: number; bulletGap: number } {
  if (spacing === 'compact') return { sectionGap: 7, roleGap: 4, bulletGap: 0 };
  if (spacing === 'relaxed') return { sectionGap: 14, roleGap: 8, bulletGap: 2 };
  return { sectionGap: 10, roleGap: 6, bulletGap: 1 };
}

function generatePdf(resumeData: ParsedResume, templateId: string): Buffer {
  const template = RESUME_TEMPLATES[templateId] ?? RESUME_TEMPLATES['classic'];
  if (template.layout === 'sidebar') return generateSidebarPdf(resumeData);
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const font = pdfFont(template);

  const pageW = 612;
  const pageH = 792;
  const margin = 48;
  const contentW = pageW - margin * 2;
  const isTwoColumn = template.layout === 'two-column-header';

  const hexToRgb = (hex: string): [number, number, number] => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const [accentR, accentG, accentB] = hexToRgb(template.accentColor);

  const setColor = (hex: string) => {
    const [r, g, b] = hexToRgb(hex);
    doc.setTextColor(r, g, b);
  };

  // Header height depends on layout
  const headerH = isTwoColumn
    ? template.fontSize.name + 12 // name only row, contact in right column
    : template.fontSize.name + 8 + template.fontSize.small + 10;

  const bodyH = pageH - margin - headerH - margin;

  const profile = spacingProfile(template.spacing);
  const nominalLineH = template.fontSize.body + 2;

  const blocks = buildBlocks(resumeData, template, contentW, doc);
  const nominalH = computeNominalHeight(blocks, nominalLineH, profile.sectionGap, profile.roleGap, profile.bulletGap);

  // Scale gap spacing uniformly to fit page; protect a minimum scale of 0.6
  const scaleFactor = nominalH > 0 ? Math.max(0.6, Math.min(1.0, bodyH / nominalH)) : 1.0;
  const lineH = nominalLineH * scaleFactor;
  const sectionGap = profile.sectionGap * scaleFactor;
  const roleGap = profile.roleGap * scaleFactor;
  const bulletGap = profile.bulletGap * scaleFactor;

  let y = margin;

  if (isTwoColumn) {
    // Modern: two-column header — name + title left, contact info right
    const rightColW = contentW * 0.4;
    const leftColW = contentW - rightColW - 10;

    doc.setFontSize(template.fontSize.name);
    setColor(template.accentColor);
    doc.setFont(font, 'bold');
    doc.text(resumeData.contact.name || 'Your Name', margin, y + template.fontSize.name);

    // Contact info stacked in right column
    const contactParts = [
      resumeData.contact.email,
      resumeData.contact.phone,
      resumeData.contact.location,
      resumeData.contact.linkedin,
    ].filter((s): s is string => !!s);

    doc.setFontSize(template.fontSize.small);
    setColor('#555555');
    doc.setFont(font, 'normal');
    let cy = y + template.fontSize.name - contactParts.length * (template.fontSize.small + 2) + (template.fontSize.small + 2);
    const contactX = margin + leftColW + 10;
    for (const part of contactParts) {
      doc.text(part, contactX, cy);
      cy += template.fontSize.small + 2;
    }

    // Accent rule below header
    y += template.fontSize.name + 6;
    doc.setDrawColor(accentR, accentG, accentB);
    doc.setLineWidth(1);
    doc.line(margin, y, margin + contentW, y);
    y += 10;
  } else {
    // Classic / Minimal: single-column header
    doc.setFontSize(template.fontSize.name);
    setColor(template.accentColor);
    doc.setFont(font, 'bold');
    doc.text(resumeData.contact.name || 'Your Name', margin, y + template.fontSize.name);
    y += template.fontSize.name + 8;

    const contactParts = [
      resumeData.contact.email,
      resumeData.contact.phone,
      resumeData.contact.location,
      resumeData.contact.linkedin,
    ].filter((s): s is string => !!s);

    doc.setFontSize(template.fontSize.small);
    setColor('#555555');
    doc.setFont(font, 'normal');
    doc.text(contactParts.join(' | '), margin, y + template.fontSize.small);
    y += template.fontSize.small + 10;
  }

  // Draw content blocks
  for (const block of blocks) {
    if (block.type === 'section-header') {
      y += sectionGap;
      doc.setFontSize(block.fontSize);
      doc.setFont(font, 'bold');
      setColor(template.textColor);

      if (template.sectionHeaderStyle === 'underline') {
        doc.text(block.lines[0], margin, y + block.fontSize);
        doc.setDrawColor(accentR, accentG, accentB);
        doc.setLineWidth(0.5);
        doc.line(margin, y + block.fontSize + 2, margin + contentW, y + block.fontSize + 2);
      } else if (template.sectionHeaderStyle === 'accent-bar') {
        doc.setFillColor(accentR, accentG, accentB);
        doc.rect(margin, y + 1, 3, block.fontSize, 'F');
        doc.text(block.lines[0], margin + 8, y + block.fontSize);
      } else {
        // thin-rule (minimal)
        doc.text(block.lines[0], margin, y + block.fontSize);
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.4);
        doc.line(margin, y + block.fontSize + 3, margin + contentW, y + block.fontSize + 3);
      }
      y += block.fontSize + 4;
    } else if (block.type === 'role-header') {
      y += roleGap;
      doc.setFontSize(block.fontSize);
      doc.setFont(font, 'bold');
      setColor(template.textColor);
      doc.text(block.lines[0], margin, y + block.fontSize);

      if (block.rightLabel) {
        doc.setFontSize(template.fontSize.small);
        doc.setFont(font, 'normal');
        setColor('#666666');
        const labelW = doc.getTextWidth(block.rightLabel);
        doc.text(block.rightLabel, margin + contentW - labelW, y + block.fontSize);
      }
      y += block.fontSize + 2;
    } else if (block.type === 'bullet') {
      const indent = block.indentLeft ?? 0;
      doc.setFontSize(block.fontSize);
      doc.setFont(font, 'normal');
      setColor(template.textColor);
      for (const line of block.lines) {
        doc.text(line, margin + indent, y + block.fontSize);
        y += lineH;
      }
      y += bulletGap;
    } else {
      doc.setFontSize(block.fontSize);
      doc.setFont(font, 'normal');
      setColor(block.color ?? template.textColor);
      for (const line of block.lines) {
        doc.text(line, margin, y + block.fontSize);
        y += lineH;
      }
    }
  }

  return Buffer.from(doc.output('arraybuffer'));
}

// Returns the primary font name for DOCX TextRun based on template
function docxFont(template: ResumeTemplate): string {
  if (template.fontFamily.toLowerCase().includes('georgia') || template.fontFamily.toLowerCase().includes('times new roman')) {
    return 'Georgia';
  }
  if (template.fontFamily.toLowerCase().includes('inter') || template.fontFamily.toLowerCase().includes('segoe')) {
    return 'Calibri';
  }
  return 'Arial';
}

async function generateDocx(resumeData: ParsedResume, templateId: string): Promise<Buffer> {
  const template = RESUME_TEMPLATES[templateId] ?? RESUME_TEMPLATES['classic'];
  if (template.layout === 'sidebar') return generateSidebarDocx(resumeData);
  const accentHex = template.accentColor.slice(1);
  const font = docxFont(template);

  // Spacing before sections varies by template spacing profile
  const beforeSection = template.spacing === 'relaxed' ? 280 : template.spacing === 'compact' ? 140 : 200;
  const afterSection = template.spacing === 'relaxed' ? 120 : 80;

  const children: Paragraph[] = [];

  // Name heading
  children.push(new Paragraph({
    children: [new TextRun({
      text: resumeData.contact.name || 'Your Name',
      bold: true,
      size: template.fontSize.name * 2,
      color: accentHex,
      font,
    })],
    spacing: { after: 80 },
  }));

  // Contact line — for Modern template show stacked, others as single line
  const contactParts = [
    resumeData.contact.email,
    resumeData.contact.phone,
    resumeData.contact.location,
    resumeData.contact.linkedin,
  ].filter((s): s is string => !!s);

  if (template.layout === 'two-column-header') {
    // Modern: one TextRun per contact item separated by pipe on same paragraph
    children.push(new Paragraph({
      children: contactParts.map((part, i) => new TextRun({
        text: i === 0 ? part : `  |  ${part}`,
        size: template.fontSize.small * 2,
        color: '555555',
        font,
      })),
      spacing: { after: 160 },
    }));
  } else {
    children.push(new Paragraph({
      children: [new TextRun({ text: contactParts.join(' | '), size: template.fontSize.small * 2, color: '555555', font })],
      spacing: { after: 160 },
    }));
  }

  // Section header builder — adapts border style per template
  const addSection = (title: string) => {
    const borderColor = template.sectionHeaderStyle === 'thin-rule' ? 'CCCCCC' : accentHex;
    const borderSize = template.sectionHeaderStyle === 'thin-rule' ? 4 : 6;
    const sectionColor = template.sectionHeaderStyle === 'thin-rule' ? template.textColor.slice(1) : accentHex;
    children.push(new Paragraph({
      children: [new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: template.fontSize.heading * 2,
        color: sectionColor,
        font,
      })],
      border: { bottom: { color: borderColor, space: 1, style: BorderStyle.SINGLE, size: borderSize } },
      spacing: { before: beforeSection, after: afterSection },
    }));
  };

  // Summary
  if (resumeData.summary) {
    addSection('Summary');
    children.push(new Paragraph({
      children: [new TextRun({ text: resumeData.summary, size: template.fontSize.body * 2, font })],
      spacing: { after: 80 },
    }));
  }

  // Experience
  if (resumeData.experience?.length > 0) {
    addSection('Experience');
    for (const role of resumeData.experience) {
      children.push(new Paragraph({
        children: [
          new TextRun({ text: `${role.title} — ${role.company}`, bold: true, size: template.fontSize.subheading * 2, font }),
          new TextRun({ text: `\t${role.startDate} – ${role.endDate}`, size: template.fontSize.small * 2, color: '666666', font }),
        ],
        spacing: { after: 40 },
      }));
      for (const bullet of (role.bullets ?? [])) {
        children.push(new Paragraph({
          children: [new TextRun({ text: bullet.text, size: template.fontSize.body * 2, font })],
          bullet: { level: 0 },
          spacing: { after: 40 },
        }));
      }
    }
  }

  // Skills
  if (resumeData.skills?.length > 0) {
    addSection('Skills');
    children.push(new Paragraph({
      children: [new TextRun({ text: resumeData.skills.join(' • '), size: template.fontSize.body * 2, font })],
      spacing: { after: 80 },
    }));
  }

  // Education
  if (resumeData.education?.length > 0) {
    addSection('Education');
    for (const edu of resumeData.education) {
      children.push(new Paragraph({
        children: [
          new TextRun({ text: edu.degree, bold: true, size: template.fontSize.subheading * 2, font }),
          new TextRun({ text: `\t${edu.startDate} – ${edu.endDate}`, size: template.fontSize.small * 2, color: '666666', font }),
        ],
        spacing: { after: 40 },
      }));
      children.push(new Paragraph({
        children: [new TextRun({ text: edu.school, size: template.fontSize.body * 2, color: '555555', font })],
        spacing: { after: 80 },
      }));
    }
  }

  const doc = new Document({ sections: [{ children }] });
  return await Packer.toBuffer(doc);
}

// Route registration
export function registerResumeRoutes(app: Express) {
  // GET /api/resume - fetch current user's resume
  app.get('/api/resume', async (_req, res) => {
    try {
      const userId = await getAppUserId();
      const resume = await storage.getResumeByUserId(userId);
      if (!resume) return res.status(404).json({ error: 'No resume found' });
      res.json(resume);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  });

  // PUT /api/resume - save/upsert edits
  app.put('/api/resume', async (req, res) => {
    try {
      const userId = await getAppUserId();
      const body = req.body as { parsedData?: unknown; selectedTemplate?: unknown; originalText?: unknown };

      // Validate parsedData shape to prevent malformed data breaking export/render
      const parsedResult = ParsedResumeSchema.safeParse(body.parsedData);
      if (!parsedResult.success) {
        return res.status(400).json({ error: 'Invalid parsedData: ' + parsedResult.error.message });
      }

      const validTemplates = ['classic', 'modern', 'minimal'];
      const selectedTemplate = typeof body.selectedTemplate === 'string' && validTemplates.includes(body.selectedTemplate)
        ? body.selectedTemplate
        : 'classic';

      const originalText = typeof body.originalText === 'string' ? body.originalText : null;

      const resume = await storage.upsertResume(userId, {
        parsedData: parsedResult.data,
        selectedTemplate,
        originalText,
      });
      res.json(resume);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  });

  // GET /api/resumes - list all saved resumes for the user
  app.get('/api/resumes', async (_req, res) => {
    try {
      const userId = await getAppUserId();
      const list = await storage.listResumesByUserId(userId);
      res.json(list);
    } catch (err: unknown) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Unknown error' });
    }
  });

  // POST /api/resumes - save a named copy of the current resume
  app.post('/api/resumes', async (req, res) => {
    try {
      const userId = await getAppUserId();
      const body = req.body as { name?: unknown; parsedData?: unknown; selectedTemplate?: unknown; originalText?: unknown };

      const name = typeof body.name === 'string' && body.name.trim() ? body.name.trim() : 'Untitled Resume';
      const parsedResult = ParsedResumeSchema.safeParse(body.parsedData);
      if (!parsedResult.success) {
        return res.status(400).json({ error: 'Invalid parsedData: ' + parsedResult.error.message });
      }
      const validTemplates = ['classic', 'modern', 'minimal', 'executive'];
      const selectedTemplate = typeof body.selectedTemplate === 'string' && validTemplates.includes(body.selectedTemplate)
        ? body.selectedTemplate : 'classic';
      const originalText = typeof body.originalText === 'string' ? body.originalText : null;

      const resume = await storage.createResume({
        userId,
        name,
        parsedData: parsedResult.data,
        selectedTemplate,
        originalText,
      });
      res.json(resume);
    } catch (err: unknown) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Unknown error' });
    }
  });

  // GET /api/resumes/:id - load a specific saved resume
  app.get('/api/resumes/:id', async (req, res) => {
    try {
      const resume = await storage.getResumeById(req.params.id);
      if (!resume) return res.status(404).json({ error: 'Resume not found' });
      res.json(resume);
    } catch (err: unknown) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Unknown error' });
    }
  });

  // DELETE /api/resumes/:id - delete a saved resume
  app.delete('/api/resumes/:id', async (req, res) => {
    try {
      await storage.deleteResume(req.params.id);
      res.json({ success: true });
    } catch (err: unknown) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Unknown error' });
    }
  });

  // POST /api/resume/parse-text - parse raw text with AI
  app.post('/api/resume/parse-text', async (req, res) => {
    try {
      const { text } = req.body as { text: string };
      if (!text || !text.trim()) return res.status(400).json({ error: 'text is required' });
      const parsed = await parseResumeText(text);
      res.json({ parsed });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('Resume parse error:', message);
      res.status(500).json({ error: message });
    }
  });

  // POST /api/resume/upload - parse PDF with multer + pdf-parse + AI
  app.post('/api/resume/upload', upload.single('resume'), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

      const { PDFParse } = await import('pdf-parse');
      const parser = new PDFParse({ data: new Uint8Array(req.file.buffer) });
      const textResult = await parser.getText();
      const text = textResult.text;

      if (!text || text.trim().length < 50) {
        return res.status(400).json({ error: 'Could not extract text from PDF. Please paste your resume text instead.' });
      }

      const parsed = await parseResumeText(text);
      res.json({ parsed, originalText: text });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('PDF upload error:', message);
      res.status(500).json({ error: message });
    }
  });

  // POST /api/resume/tailor - AI tailoring
  app.post('/api/resume/tailor', async (req, res) => {
    try {
      const { resumeData, instruction } = req.body as { resumeData: ParsedResume; instruction: string };
      if (!resumeData || !instruction) {
        return res.status(400).json({ error: 'resumeData and instruction are required' });
      }

      const content = await openAIWithFallback([
        {
          role: "system",
          content: `You are an expert resume coach. Given a resume and an instruction (e.g., tailoring for a job description, rewriting sections), return ONLY valid JSON with the changed sections.

Your response MUST follow this exact schema:
{
  "tailoredSummary": "string or null (null if not modified)",
  "tailoredExperience": [{ "id": "string (matches original role id)", "bullets": [{ "id": "string", "text": "string", "modified": true }] }] or null,
  "tailoredSkills": ["string"] or null,
  "changedBulletIds": ["string"],
  "explanation": "string (brief explanation of changes)"
}

Rules:
- Preserve company names, titles, dates, and factual information
- Only modify bullets and summary — never invent experience
- When tailoring for a job description, mirror the JD's keywords naturally
- Mark modified bullets with "modified": true and include their IDs in changedBulletIds
- Return only sections that were actually changed
- Return only the JSON, no markdown`
        },
        {
          role: "user",
          content: `Resume:\n${JSON.stringify(resumeData, null, 2)}\n\nInstruction: ${instruction}`
        }
      ]);
      const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const tailored = TailorResponseSchema.parse(JSON.parse(cleaned));

      // Persist tailored version
      const userId = await getAppUserId();
      const baseResume = await storage.getResumeByUserId(userId);
      if (baseResume) {
        await storage.createTailoredResume({
          resumeId: baseResume.id,
          jobDescription: instruction,
          tailoredData: tailored,
        });
      }

      res.json(tailored);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('Tailor error:', message);
      res.status(500).json({ error: message });
    }
  });

  // GET /api/resume/tailored - get latest tailored version
  app.get('/api/resume/tailored', async (_req, res) => {
    try {
      const userId = await getAppUserId();
      const resume = await storage.getResumeByUserId(userId);
      if (!resume) return res.status(404).json({ error: 'No resume found' });
      const tailored = await storage.getLatestTailoredResume(resume.id);
      if (!tailored) return res.status(404).json({ error: 'No tailored version found' });
      res.json(tailored);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  });

  // GET /api/resume/export/pdf
  app.get('/api/resume/export/pdf', async (_req, res) => {
    try {
      const userId = await getAppUserId();
      const resume = await storage.getResumeByUserId(userId);
      if (!resume) return res.status(404).json({ error: 'No resume found' });

      const parsedData = resume.parsedData as unknown as ParsedResume;
      const buffer = generatePdf(parsedData, resume.selectedTemplate);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="resume.pdf"');
      res.send(buffer);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('PDF export error:', message);
      res.status(500).json({ error: message });
    }
  });

  // GET /api/resume/export/docx
  app.get('/api/resume/export/docx', async (_req, res) => {
    try {
      const userId = await getAppUserId();
      const resume = await storage.getResumeByUserId(userId);
      if (!resume) return res.status(404).json({ error: 'No resume found' });

      const parsedData = resume.parsedData as unknown as ParsedResume;
      const buffer = await generateDocx(parsedData, resume.selectedTemplate);

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      res.setHeader('Content-Disposition', 'attachment; filename="resume.docx"');
      res.send(buffer);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('DOCX export error:', message);
      res.status(500).json({ error: message });
    }
  });

  // POST /api/resume/ai-action - scoped AI actions (bullet, role, summary)
  app.post('/api/resume/ai-action', async (req, res) => {
    try {
      const body = req.body as {
        scope: 'bullet' | 'role' | 'summary';
        action: string;
        content: string;
        context?: string; // optional job description or extra context
        roleData?: { title: string; company: string; bullets: Array<{ id: string; text: string }> };
      };

      if (!body.scope || !body.action || !body.content) {
        return res.status(400).json({ error: 'scope, action, and content are required' });
      }

      let systemPrompt = '';
      let userMessage = '';

      if (body.scope === 'bullet') {
        const actionInstructions: Record<string, string> = {
          'Make more impactful': 'Rewrite this resume bullet to be more impactful and results-oriented. Use strong action verbs and quantify achievements where possible.',
          'Add metrics': 'Rewrite this resume bullet to include specific metrics, numbers, or percentages to demonstrate measurable impact. If you must estimate, use realistic ranges.',
          'Make concise': 'Rewrite this resume bullet to be more concise while preserving all key information. Aim for one clear, punchy sentence.',
          'Rewrite for ATS': 'Rewrite this resume bullet to be ATS-optimized with relevant keywords and standard phrasing that applicant tracking systems recognize.',
          'Improve wording': 'Rewrite this resume bullet with stronger, more professional wording. Use industry-standard action verbs and clear language.',
        };
        const instruction = actionInstructions[body.action] || body.action;
        systemPrompt = `You are an expert resume writer. ${instruction} Return ONLY the improved bullet text with no prefix, no bullet character, no explanation. Just the plain improved text.`;
        userMessage = `Original bullet: ${body.content}${body.context ? `\n\nJob context: ${body.context}` : ''}`;
      } else if (body.scope === 'role') {
        const actionInstructions: Record<string, string> = {
          'Improve all bullets': 'Improve all bullet points for this role to be more impactful, results-oriented, and professional. Use strong action verbs.',
          'Tailor to job description': 'Rewrite all bullet points for this role to align with the provided job description, mirroring its keywords and requirements naturally.',
          'Suggest missing achievements': 'Based on the role title, company, and existing bullets, suggest 2-3 additional achievement-focused bullet points that would strengthen this resume section.',
        };
        const instruction = actionInstructions[body.action] || body.action;
        systemPrompt = `You are an expert resume writer. ${instruction}

Return ONLY valid JSON in this exact format:
{
  "bullets": [
    { "id": "string (original id or new_1, new_2 for additions)", "text": "string (improved text)" }
  ]
}

No markdown, no explanation outside the JSON.`;
        const roleJson = body.roleData ? JSON.stringify(body.roleData, null, 2) : body.content;
        userMessage = `Role data:\n${roleJson}${body.context ? `\n\nJob description:\n${body.context}` : ''}`;
      } else if (body.scope === 'summary') {
        systemPrompt = `You are an expert resume writer. Improve the provided professional summary based on the instruction. Return ONLY the improved summary text with no explanation.`;
        userMessage = `Summary: ${body.content}\nInstruction: ${body.action}${body.context ? `\n\nContext: ${body.context}` : ''}`;
      }

      const raw = await openAIWithFallback(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        { temperature: 0.4 }
      );
      const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

      if (body.scope === 'bullet' || body.scope === 'summary') {
        if (!cleaned) return res.status(500).json({ error: 'AI returned empty response' });
        res.json({ result: cleaned });
      } else {
        // role scope — parse and validate JSON bullets
        try {
          const parsed = JSON.parse(cleaned) as unknown;
          const BulletsSchema = z.object({ bullets: z.array(z.object({ id: z.string(), text: z.string() })) });
          const valid = BulletsSchema.parse(parsed);
          res.json({ result: valid.bullets });
        } catch {
          res.status(500).json({ error: 'AI returned invalid JSON for role action' });
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('AI action error:', message);
      res.status(500).json({ error: message });
    }
  });

  // POST /api/resume/chat - conversational AI assistant
  app.post('/api/resume/chat', async (req, res) => {
    try {
      const body = req.body as {
        messages: Array<{ role: 'user' | 'assistant'; content: string }>;
        resumeData: ParsedResume;
      };

      if (!body.messages || !body.resumeData) {
        return res.status(400).json({ error: 'messages and resumeData are required' });
      }

      // Build a rich resume context with actual IDs so the AI can reference specific bullets
      const resumeContext = JSON.stringify({
        contact: { name: body.resumeData.contact?.name, email: body.resumeData.contact?.email },
        summary: body.resumeData.summary || '',
        experience: (body.resumeData.experience || []).map((r) => ({
          id: r.id,
          title: r.title,
          company: r.company,
          startDate: r.startDate,
          endDate: r.endDate,
          bullets: (r.bullets || []).map((b) => ({ id: b.id, text: b.text })),
        })),
        skills: body.resumeData.skills || [],
        education: (body.resumeData.education || []).map((e) => ({ id: e.id, degree: e.degree, school: e.school })),
      }, null, 2);

      const systemPrompt = `You are an intelligent resume coach assistant. You have full access to the user's resume below, including exact IDs for each role and bullet point. Use these IDs when proposing changes.

RESUME DATA (with IDs):
${resumeContext}

Your capabilities:
- Improve specific bullet points (use exact bulletId and roleId from the data above)
- Tailor the resume to a job description
- Improve the summary or skills section
- Suggest missing achievements for any role
- Answer questions about resume best practices

When you want to apply a change to the resume, include a JSON action block at the END of your message in this exact format (after your conversational text):
<action>
{
  "type": "update_bullet" | "update_summary" | "update_skills" | "update_role_bullets",
  "roleId": "exact roleId from resume data (for bullet/role actions)",
  "bulletId": "exact bulletId from resume data (for single bullet update)",
  "newText": "string (for bullet/summary updates)",
  "newSkills": ["string"] (for skills update),
  "bullets": [{"id": "exact bulletId", "text": "string"}] (for role bulk update)
}
</action>

Rules: Always ask for confirmation before applying. Be conversational and specific. Reference exact role names and bullet content. Only provide one action per message.`;

      const content = await openAIWithFallback(
        [
          { role: 'system', content: systemPrompt },
          ...body.messages,
        ],
        { temperature: 0.5 }
      );

      // Parse out any action block
      const actionMatch = content.match(/<action>([\s\S]*?)<\/action>/);
      let action = null;
      let text = content.replace(/<action>[\s\S]*?<\/action>/g, '').trim();

      if (actionMatch) {
        try {
          action = JSON.parse(actionMatch[1].trim());
        } catch {
          // ignore parse errors
        }
      }

      res.json({ text, action });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('Chat error:', message);
      res.status(500).json({ error: message });
    }
  });

  // ─── PROFILE SCORER ───────────────────────────────────────────────────────
  app.post('/api/score-profile', async (req, res) => {
    try {
      const { resumeText, linkedinText } = req.body;
      if (!resumeText || !linkedinText) {
        return res.status(400).json({ error: 'resumeText and linkedinText are required' });
      }

      const userId = await getAppUserId();

      const systemPrompt = `You are a world-class career coach and recruiter with 20+ years of experience reviewing resumes and LinkedIn profiles. 

Evaluate the provided resume and LinkedIn profile text using the following research-backed scoring matrix and return ONLY valid JSON — no markdown, no explanation outside the JSON.

RESUME SCORING (100 points total across 5 dimensions):
- atsCompatibility (max 25): Keyword density, standard section headers, no tables/graphics signal, format parsability
- contentQuality (max 25): Quantified achievements, strong action verbs, specificity over generic duties
- completeness (max 20): All core sections present (Contact, Summary, Experience, Skills, Education)
- formattingClarity (max 15): Appropriate length (1-2 pages), consistent dates, readable structure
- impactRelevance (max 15): Recency of roles, career progression narrative, industry alignment

LINKEDIN SCORING (100 points total across 5 dimensions):
- profileCompleteness (max 25): Photo mention, headline, about, experience, education, skills, recommendations
- headlineStrength (max 20): Value proposition beyond job title, searchable keywords, niche clarity
- aboutSummary (max 20): Story-driven narrative, target role keywords, call-to-action present
- experienceQuality (max 20): Achievement bullets not just duties, metrics, consistent with resume
- socialProof (max 15): Recommendations, skills endorsements, post frequency signals

ALIGNMENT CHECK: Compare both documents for consistency.

Return this exact JSON structure:
{
  "resumeScore": <number 0-100>,
  "linkedinScore": <number 0-100>,
  "resumeBreakdown": {
    "atsCompatibility": <0-25>,
    "contentQuality": <0-25>,
    "completeness": <0-20>,
    "formattingClarity": <0-15>,
    "impactRelevance": <0-15>,
    "notes": {
      "atsCompatibility": "<one sentence observation>",
      "contentQuality": "<one sentence observation>",
      "completeness": "<one sentence observation>",
      "formattingClarity": "<one sentence observation>",
      "impactRelevance": "<one sentence observation>"
    }
  },
  "linkedinBreakdown": {
    "profileCompleteness": <0-25>,
    "headlineStrength": <0-20>,
    "aboutSummary": <0-20>,
    "experienceQuality": <0-20>,
    "socialProof": <0-15>,
    "notes": {
      "profileCompleteness": "<one sentence observation>",
      "headlineStrength": "<one sentence observation>",
      "aboutSummary": "<one sentence observation>",
      "experienceQuality": "<one sentence observation>",
      "socialProof": "<one sentence observation>"
    }
  },
  "alignmentFlags": [
    { "type": "<e.g. Job Titles, Skills, Career Narrative>", "status": "consistent" | "inconsistent" | "missing", "detail": "<one sentence>" }
  ],
  "recommendations": [
    { "asset": "resume" | "linkedin" | "both", "dimension": "<dimension name>", "priority": "high" | "medium" | "low", "action": "<specific, actionable one-sentence improvement>" }
  ]
}

Generate 6-10 recommendations sorted by priority (high first). Be specific and actionable — not generic advice.`;

      const raw = await openAIWithFallback([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `RESUME:\n${resumeText}\n\n---\n\nLINKEDIN PROFILE:\n${linkedinText}` },
      ], { temperature: 0.2 });

      const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);

      const score = await storage.createProfileScore({
        userId,
        resumeScore: parsed.resumeScore,
        linkedinScore: parsed.linkedinScore,
        resumeBreakdown: parsed.resumeBreakdown,
        linkedinBreakdown: parsed.linkedinBreakdown,
        alignmentFlags: parsed.alignmentFlags,
        recommendations: parsed.recommendations,
      });

      res.json(score);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('Score profile error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/score-profile/history', async (_req, res) => {
    try {
      const userId = await getAppUserId();
      const history = await storage.listProfileScores(userId);
      res.json(history);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  });
}
