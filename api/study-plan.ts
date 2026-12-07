import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI, Type } from '@google/genai';

interface StudyPlanRequestBody {
  parentName?: unknown;
  email?: unknown;
  studentName?: unknown;
  schoolName?: unknown;
  grade?: unknown;
  subject?: unknown;
  description?: unknown;
  location?: unknown;
}

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const ipRequestLog = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipRequestLog.get(ip) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequestLog.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipRequestLog.set(ip, timestamps);
  return false;
}

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function getClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

async function readJsonBody(req: IncomingMessage & { body?: unknown }): Promise<StudyPlanRequestBody> {
  if (req.body && typeof req.body === 'object') {
    return req.body as StudyPlanRequestBody;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as StudyPlanRequestBody;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  const maxBytes = 16 * 1024;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw) as StudyPlanRequestBody;
}

export async function generateStudyPlanFromPayload(
  rawBody: StudyPlanRequestBody,
  apiKey: string | undefined
) {
  if (!apiKey) {
    const err = new Error('AI study plan service is not configured on the server.');
    (err as Error & { statusCode?: number }).statusCode = 500;
    throw err;
  }

  const parentName = cleanString(rawBody.parentName, 120);
  const studentName = cleanString(rawBody.studentName, 120);
  const schoolName = cleanString(rawBody.schoolName, 160);
  const grade = cleanString(rawBody.grade, 60);
  const subject = cleanString(rawBody.subject, 100);
  const location = cleanString(rawBody.location, 120);
  const description = cleanString(rawBody.description, 1500);

  if (!parentName || !studentName || !schoolName || !grade || !subject || !location) {
    const err = new Error('Please fill in all required consultation details before generating a study plan.');
    (err as Error & { statusCode?: number }).statusCode = 400;
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const prompt = `
    A parent named ${parentName} is seeking help for their child ${studentName}, who attends ${schoolName} in ${location}.
    The student is in ${grade} and is struggling with ${subject}. 
    
    LOGISTICS CONTEXT:
    - 8 lessons per month (twice a week, 60 minutes per lesson).
    - Conducted live via Google Meet.
    - Small-group tutoring is 3 to 5 students per class (matched by grade and curriculum).
    - One-on-one personalised tutoring is also available.
    - Monthly payment is required upfront after the free introductory lesson. 
    
    PRICING TIERS:
    - Yoruba Language & Igbo Language: $70 per subject/month.
    - Age 4-8 (Early Literacy), Grades 1-9, & Biology: $100 per subject/month.
    - Grades 10-12 (Advanced STEM: Mathematics, Physics, Chemistry, Coding): $120 per subject/month.
    
    CORE VALUES (Must be integrated into the study plan):
    - Academic Excellence & Technical Mastery.
    - Character Building (Responsibility & Discipline).
    - Positive Study Habits & Integrity (accountability, focus, and leadership).
    
    Additional context: ${description || 'None provided'}.
    
    Please provide a structured tutoring plan in JSON format. The summary should mention the specific monthly fee based on the selected subject/grade level and the Google Meet structure.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.STRING,
            description:
              'A summary of the needs, mentioning the specific monthly fee ($70, $100, or $120) and the structure.',
          },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3-5 specific steps tailored to their curriculum and character development.',
          },
          estimatedDuration: {
            type: Type.STRING,
            description: 'Classes: 2x per week, 1 hour each.',
          },
          monthlyFee: {
            type: Type.STRING,
            description: 'Specify the fee based on tiers ($70, $100, or $120).',
          },
        },
        required: ['summary', 'recommendations', 'estimatedDuration', 'monthlyFee'],
      },
    },
  });

  const jsonText = response.text?.trim();
  if (!jsonText) {
    const err = new Error('Study plan generator returned an empty response. Please try again.');
    (err as Error & { statusCode?: number }).statusCode = 502;
    throw err;
  }

  return JSON.parse(jsonText);
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    return sendJson(res, 429, {
      error: 'Too many study plan requests. Please wait a few minutes and try again.',
    });
  }

  try {
    const body = await readJsonBody(req);
    const plan = await generateStudyPlanFromPayload(body, process.env.GEMINI_API_KEY);
    return sendJson(res, 200, plan);
  } catch (error: unknown) {
    const err = error as Error & { statusCode?: number };
    if (err.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(res, 413, { error: 'Request payload is too large.' });
    }
    if (error instanceof SyntaxError) {
      return sendJson(res, 400, { error: 'Invalid JSON request body.' });
    }
    const statusCode = err.statusCode || 500;
    console.error('Study plan generation error:', statusCode, err.message);
    return sendJson(res, statusCode, {
      error:
        statusCode < 500
          ? err.message
          : 'Unable to generate your study plan right now. Please try again shortly.',
    });
  }
}
