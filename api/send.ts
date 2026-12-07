declare const process: {
  env: Record<string, string | undefined>;
};

interface ApiRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
  socket?: {
    remoteAddress?: string;
  };
  [Symbol.asyncIterator]?: () => AsyncIterator<Uint8Array | string>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: Record<string, unknown>) => void;
  setHeader: (name: string, value: string) => void;
  end: () => void;
}

interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}

const MAX_BODY_BYTES = 32 * 1024;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

// Sliding-window rate limit per warm serverless instance
const requestLogByIp = new Map<string, number[]>();

function getHeader(req: ApiRequest, name: string): string {
  const value = req.headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

function getClientIp(req: ApiRequest): string {
  const forwarded = getHeader(req, 'x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress ?? 'unknown';
}

function isRateLimited(ip: string, now: number): boolean {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (requestLogByIp.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    requestLogByIp.set(ip, recent);
    return true;
  }

  recent.push(now);
  requestLogByIp.set(ip, recent);
  return false;
}

function applyCorsHeaders(req: ApiRequest, res: ApiResponse): boolean {
  const origin = getHeader(req, 'origin');
  if (!origin) return true;

  const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const host = getHeader(req, 'host');
  const isSameHost =
    Boolean(host) &&
    (origin === `https://${host}` || origin === `http://${host}`);

  const isAllowed =
    isSameHost ||
    allowedOrigins.includes(origin) ||
    (allowedOrigins.length === 0 && origin.startsWith('http://localhost:'));

  if (isAllowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }

  return isAllowed;
}

async function parseJsonBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }

  if (typeof req.body === 'string') {
    const parsed = JSON.parse(req.body) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    throw new Error('INVALID_JSON');
  }

  if (!req[Symbol.asyncIterator]) {
    return {};
  }

  const decoder = new TextDecoder();
  let totalBytes = 0;
  let raw = '';

  for await (const chunk of req as AsyncIterable<Uint8Array | string>) {
    if (typeof chunk === 'string') {
      totalBytes += chunk.length;
      raw += chunk;
    } else {
      totalBytes += chunk.byteLength;
      raw += decoder.decode(chunk, { stream: true });
    }

    if (totalBytes > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
  }

  raw += decoder.decode();
  if (!raw.trim()) return {};

  const parsed = JSON.parse(raw) as unknown;
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    return parsed as Record<string, unknown>;
  }
  throw new Error('INVALID_JSON');
}

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function validatePayload(body: Record<string, unknown>): {
  valid: boolean;
  data?: ContactPayload;
  error?: string;
} {
  const rawWebsite = typeof body.website === 'string' ? body.website.trim() : '';
  if (rawWebsite.length > 0) {
    return {
      valid: true,
      data: { name: '', email: '', subject: '', message: '', website: rawWebsite },
    };
  }

  const name = typeof body.name === 'string' ? stripHeaderControls(body.name) : '';
  const email = typeof body.email === 'string' ? stripHeaderControls(body.email) : '';
  const subject = typeof body.subject === 'string' ? stripHeaderControls(body.subject) : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    return { valid: false, error: 'El nombre debe tener entre 2 y 100 caracteres.' };
  }

  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    return { valid: false, error: 'Ingresa un correo electrónico válido.' };
  }

  if (subject.length < 2 || subject.length > 150) {
    return { valid: false, error: 'El asunto debe tener entre 2 y 150 caracteres.' };
  }

  if (message.length < 10 || message.length > 3000) {
    return { valid: false, error: 'El mensaje debe tener entre 10 y 3000 caracteres.' };
  }

  return {
    valid: true,
    data: { name, email, subject, message },
  };
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const corsAllowed = applyCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.status(corsAllowed ? 204 : 403).end();
    return;
  }

  if (!corsAllowed) {
    res.status(403).json({ message: 'Origen no permitido.' });
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ message: 'Método no permitido.' });
    return;
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip, Date.now())) {
    res.status(429).json({
      message: 'Has enviado demasiados mensajes. Intenta de nuevo en unos minutos.',
    });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await parseJsonBody(req);
  } catch (err) {
    const isTooLarge = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE';
    res.status(isTooLarge ? 413 : 400).json({
      message: isTooLarge
        ? 'El contenido excede el tamaño máximo permitido.'
        : 'Formato de solicitud inválido.',
    });
    return;
  }

  const validation = validatePayload(body);
  if (!validation.valid || !validation.data) {
    res.status(400).json({ message: validation.error ?? 'Datos inválidos.' });
    return;
  }

  // Honeypot triggered by bot: acknowledge cleanly without sending mail
  if (validation.data.website) {
    res.status(200).json({ message: 'Mensaje recibido.' });
    return;
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const recipientEmail = process.env.CONTACT_TO_EMAIL || process.env.DESTINO;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || 'CREATECH SYSTEMS <onboarding@resend.dev>';

  if (!resendApiKey || !recipientEmail) {
    console.error('Faltan variables de entorno RESEND_API_KEY o CONTACT_TO_EMAIL/DESTINO.');
    res.status(500).json({
      message: 'El servicio de contacto no está configurado en el servidor.',
    });
    return;
  }

  const { name, email, subject, message } = validation.data;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10_000);

  try {
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        from: fromEmail,
        to: [recipientEmail],
        reply_to: email,
        subject: `Nuevo mensaje web: ${subject}`,
        text: `Nombre: ${name}\nEmail: ${email}\nAsunto: ${subject}\n\nMensaje:\n${message}`,
        html: `
          <h2>Nuevo mensaje desde el sitio web</h2>
          <p><strong>Nombre:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Asunto:</strong> ${escapeHtml(subject)}</p>
          <hr />
          <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
        `,
      }),
    });

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();
      console.error('Error de proveedor Resend:', emailResponse.status, errorText);
      res.status(502).json({
        message: 'No pudimos enviar tu mensaje en este momento. Intenta más tarde.',
      });
      return;
    }

    res.status(200).json({ message: 'Correo enviado con éxito.' });
  } catch (error) {
    console.error('Error inesperado al enviar correo:', error);
    res.status(500).json({
      message: 'Ocurrió un problema al procesar tu solicitud. Intenta nuevamente.',
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
