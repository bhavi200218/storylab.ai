import { getSecret } from 'astro:env/server';

export const prerender = false;

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_BASE_URL = 'https://generativelanguage.googleapis.com';
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
const ATTEMPT_TIMEOUT_MS = 12000;
const TOTAL_BUDGET_MS = 28000;
const RETRY_DELAY_MS = 450;

const VALID_CONTENT_TYPES = new Map([
  ['music', 'Music Release (single, music video, visualizer, or live session)'],
  ['film', 'Film Release (feature trailer, teaser, or behind-the-scenes)'],
  ['short-film', 'Short Film (festival short or narrative visual story)'],
]);

const VALID_TONES = new Map([
  ['emotional', 'Emotional (intimate, vulnerable, heartfelt, human)'],
  ['cinematic', 'Cinematic (atmospheric, visual, restrained, widescreen)'],
  ['viral', 'Viral (curiosity-driven, punchy, high click-through, retention-focused)'],
  ['professional', 'Professional (press-ready, clear, industry-standard, polished)'],
]);

const VALID_LANGUAGES = new Map([
  ['en', 'English'],
  ['hinglish', 'Hinglish (natural conversational Hindi written in the Latin/English alphabet mixed with English)'],
  ['hi', 'Hindi (Devanagari script)'],
  ['es', 'Spanish'],
  ['fr', 'French'],
]);

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    titles: {
      type: 'ARRAY',
      description: 'Exactly 4 distinct, compelling YouTube titles for this release.',
      minItems: 4,
      maxItems: 4,
      items: {
        type: 'OBJECT',
        properties: {
          text: {
            type: 'STRING',
            description: 'The YouTube title (aim for 42 to 72 characters).',
          },
          angle: {
            type: 'STRING',
            description: 'Short 2-word creative angle label, e.g. "Story Hook", "Emotional Pull", "Search Ready", "Visual Prestige".',
          },
        },
        required: ['text', 'angle'],
      },
    },
    description: {
      type: 'STRING',
      description: 'One engaging, release-ready YouTube description with a strong opening hook, brief creative summary, suggested chapter/beat markers where natural, and a concise call to action.',
    },
    hashtags: {
      type: 'ARRAY',
      description: '8 to 12 relevant, discoverable hashtags, each starting with # and containing no spaces.',
      minItems: 8,
      maxItems: 12,
      items: {
        type: 'STRING',
      },
    },
  },
  required: ['titles', 'description', 'hashtags'],
};

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

const RELAXED_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    titles: {
      type: 'ARRAY',
      description: 'Exactly 4 distinct, compelling YouTube titles for this release.',
      items: {
        type: 'OBJECT',
        properties: {
          text: { type: 'STRING' },
          angle: { type: 'STRING' },
        },
        required: ['text', 'angle'],
      },
    },
    description: {
      type: 'STRING',
      description: 'One engaging, release-ready YouTube description.',
    },
    hashtags: {
      type: 'ARRAY',
      description: '8 to 12 relevant hashtags starting with # and no spaces.',
      items: { type: 'STRING' },
    },
  },
  required: ['titles', 'description', 'hashtags'],
};

function stripWrappingQuotes(value) {
  return String(value || '').trim().replace(/^["']|["']$/g, '').trim();
}

function readRuntimeEnv(name) {
  if (typeof process !== 'undefined' && process.env && process.env[name]) {
    return stripWrappingQuotes(process.env[name]);
  }
  try {
    const fromAstro = getSecret(name);
    if (fromAstro) return stripWrappingQuotes(fromAstro);
  } catch {
    // Ignore outside Astro runtime
  }
  return '';
}

function getApiKey() {
  return readRuntimeEnv('GEMINI_API_KEY');
}

function getBaseUrl() {
  const raw = readRuntimeEnv('GOOGLE_GEMINI_BASE_URL') || DEFAULT_BASE_URL;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return DEFAULT_BASE_URL;
    }
    return raw.replace(/\/+$/, '').replace(/\/v1beta$/, '') || DEFAULT_BASE_URL;
  } catch {
    return DEFAULT_BASE_URL;
  }
}

function getModelChain() {
  const candidate = readRuntimeEnv('GEMINI_MODEL') || DEFAULT_MODEL;
  const primary = /^[a-zA-Z0-9._-]+$/.test(candidate) ? candidate : DEFAULT_MODEL;
  return Array.from(new Set([primary, ...FALLBACK_MODELS]));
}

function sanitizeForLog(text, apiKey) {
  let cleaned = String(text || '').slice(0, 240);
  if (apiKey) cleaned = cleaned.split(apiKey).join('[REDACTED]');
  return cleaned;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractJsonText(rawText) {
  const trimmed = String(rawText || '').trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

async function readUpstreamError(upstream, apiKey) {
  try {
    const raw = await upstream.text();
    const parsed = JSON.parse(raw);
    const reason = Array.isArray(parsed?.error?.details)
      ? parsed.error.details.find((d) => typeof d?.reason === 'string')?.reason || ''
      : '';
    return {
      statusCode: upstream.status,
      apiStatus: typeof parsed?.error?.status === 'string' ? parsed.error.status : '',
      reason,
      message: sanitizeForLog(parsed?.error?.message || raw, apiKey),
    };
  } catch {
    return { statusCode: upstream.status, apiStatus: '', reason: '', message: '' };
  }
}

function isFatalUpstreamError(failure) {
  if (!failure) return false;
  if (failure.kind === 'safety') return true;
  if (failure.statusCode === 401 || failure.statusCode === 403) return true;
  const msg = String(failure.message || '').toLowerCase();
  const reason = String(failure.reason || '').toUpperCase();
  if (
    failure.statusCode === 400 &&
    (reason.startsWith('API_KEY') ||
      msg.includes('api key') ||
      msg.includes('user location is not supported') ||
      msg.includes('billing'))
  ) {
    return true;
  }
  return false;
}

function sanitizeHashtag(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return '';
  return cleaned.startsWith('#') ? cleaned : `#${cleaned}`;
}

function validateAndNormalizeInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be a valid JSON object.' };
  }

  const contentType = typeof body.contentType === 'string' ? body.contentType.trim() : '';
  const tone = typeof body.tone === 'string' ? body.tone.trim() : '';
  const language = typeof body.language === 'string' ? body.language.trim() : 'en';
  const idea = typeof body.idea === 'string' ? body.idea.trim() : '';
  const audience = typeof body.audience === 'string' ? body.audience.trim() : '';
  const isRegenerate = Boolean(body.regenerate);
  const avoidTitles = Array.isArray(body.avoidTitles)
    ? body.avoidTitles
        .filter((t) => typeof t === 'string' && t.trim().length > 0)
        .map((t) => t.trim().slice(0, 120))
        .slice(0, 8)
    : [];

  if (!VALID_CONTENT_TYPES.has(contentType)) {
    return { error: 'Please select a valid content type: Music, Film, or Short Film.' };
  }

  if (!VALID_TONES.has(tone)) {
    return { error: 'Please select a valid mood/tone.' };
  }

  if (!VALID_LANGUAGES.has(language)) {
    return { error: 'Please select a supported release language.' };
  }

  if (idea.length < 5) {
    return { error: 'Please enter a creative idea of at least 5 characters.' };
  }

  if (idea.length > 500) {
    return { error: 'Creative idea must be 500 characters or fewer.' };
  }

  if (audience.length > 80) {
    return { error: 'Target audience must be 80 characters or fewer.' };
  }

  return {
    data: {
      contentType,
      tone,
      language,
      idea,
      audience,
      isRegenerate,
      avoidTitles,
    },
  };
}

function buildPrompt({ contentType, tone, language, idea, audience, isRegenerate, avoidTitles }) {
  const formatDesc = VALID_CONTENT_TYPES.get(contentType);
  const toneDesc = VALID_TONES.get(tone);
  const langDesc = VALID_LANGUAGES.get(language);
  const audienceLine = audience || 'General music and cinema audiences on YouTube';

  const lines = [
    'You are STORYLAB AI, a senior creative director and YouTube release strategist for music artists and filmmakers.',
    'Write original, tasteful, non-cliché YouTube release packaging based strictly on the brief below.',
    '',
    `Release Format: ${formatDesc}`,
    `Creative Idea / Logline: ${idea}`,
    `Mood & Tone: ${toneDesc}`,
    `Target Audience: ${audienceLine}`,
    `Output Language: ${langDesc}`,
    '',
    'Requirements:',
    '- Return EXACTLY 4 distinct YouTube titles (each with a short 2-word angle label). Keep titles punchy, natural, and ideally 42-72 characters. Avoid spammy all-caps clickbait.',
    '- Return 1 engaging YouTube description (around 90-170 words) with a strong opening hook, brief story context, subtle timestamp/chapter beats if appropriate, and a natural call to action.',
    '- Return 8 to 12 relevant hashtags starting with # and no spaces.',
    '- Write ALL titles, the description, and the angle labels in the requested Output Language (hashtags may blend English and target-language tags where natural for discoverability).',
    '- Never mention that you are an AI or repeat instructions.',
  ];

  if (isRegenerate && avoidTitles.length > 0) {
    lines.push(
      '',
      'Fresh Variation Request:',
      'This is a regeneration. Create noticeably fresh angles and phrasing. Do NOT reuse or closely paraphrase these previous titles:',
      ...avoidTitles.map((t) => `- ${t}`)
    );
  }

  return lines.join('\n');
}

function normalizeModelOutput(parsed) {
  if (!parsed || typeof parsed !== 'object') {
    return null;
  }

  const rawTitles = Array.isArray(parsed.titles) ? parsed.titles : [];
  const titles = rawTitles
    .filter((item) => item && typeof item.text === 'string' && item.text.trim().length > 0)
    .map((item) => ({
      text: item.text.trim().slice(0, 120),
      angle:
        typeof item.angle === 'string' && item.angle.trim().length > 0
          ? item.angle.trim().slice(0, 32)
          : 'Release Hook',
    }))
    .slice(0, 4);

  const description = typeof parsed.description === 'string' ? parsed.description.trim() : '';

  const rawTags = Array.isArray(parsed.hashtags) ? parsed.hashtags : [];
  const hashtags = Array.from(
    new Set(rawTags.map(sanitizeHashtag).filter((tag) => tag.length > 1 && tag.length <= 40))
  ).slice(0, 12);

  if (titles.length < 4 || description.length < 20 || hashtags.length < 3) {
    return null;
  }

  return { titles, description, hashtags };
}

function isRetryableStatus(status) {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

async function callGeminiAttempt({ model, baseUrl, apiKey, prompt, schema, timeoutMs }) {
  const endpoint = `${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          ...(schema ? { responseSchema: schema } : {}),
        },
      }),
      signal: controller.signal,
    });

    if (!upstream.ok) {
      const errInfo = await readUpstreamError(upstream, apiKey);
      return { ok: false, kind: 'http', ...errInfo };
    }

    const data = await upstream.json();
    const candidate = data?.candidates?.[0];
    const finishReason = candidate?.finishReason;

    if (finishReason === 'SAFETY') {
      return { ok: false, kind: 'safety', statusCode: 422, apiStatus: 'SAFETY', message: '' };
    }

    const textPart = candidate?.content?.parts?.find((part) => typeof part?.text === 'string')?.text;
    if (!textPart) {
      return { ok: false, kind: 'empty', statusCode: 502, apiStatus: 'EMPTY_RESPONSE', message: finishReason || '' };
    }

    let parsed;
    try {
      parsed = JSON.parse(extractJsonText(textPart));
    } catch {
      return { ok: false, kind: 'bad_json', statusCode: 502, apiStatus: 'INVALID_JSON', message: '' };
    }

    const normalized = normalizeModelOutput(parsed);
    if (!normalized) {
      return { ok: false, kind: 'incomplete', statusCode: 502, apiStatus: 'INCOMPLETE_OUTPUT', message: '' };
    }

    return { ok: true, model, normalized };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { ok: false, kind: 'timeout', statusCode: 504, apiStatus: 'TIMEOUT', message: 'Attempt timed out' };
    }
    return {
      ok: false,
      kind: 'network',
      statusCode: 502,
      apiStatus: 'NETWORK_ERROR',
      message: sanitizeForLog(err?.message || 'Fetch failed', apiKey),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

function buildUserError(lastFailure) {
  if (!lastFailure) {
    return {
      status: 502,
      message: 'Could not generate release content right now. Please try again.',
    };
  }

  if (lastFailure.kind === 'safety') {
    return {
      status: 422,
      message: 'The brief could not be processed due to safety filters. Please adjust your wording.',
    };
  }

  if (lastFailure.kind === 'timeout') {
    return {
      status: 504,
      message: 'Generation timed out. Please try again in a moment.',
    };
  }

  if (lastFailure.kind === 'network') {
    return {
      status: 502,
      message: 'Could not reach the Gemini service. Check your connection and try again.',
    };
  }

  if (lastFailure.kind === 'empty') {
    return {
      status: 502,
      message: 'Gemini returned an empty response. Please try generating again.',
    };
  }

  if (lastFailure.kind === 'bad_json') {
    return {
      status: 502,
      message: 'Received an unexpected response format from Gemini. Please try again.',
    };
  }

  if (lastFailure.kind === 'incomplete') {
    return {
      status: 502,
      message: 'Gemini returned incomplete release content. Please try regenerating.',
    };
  }

  const code = lastFailure.statusCode;
  if (code === 429) {
    return {
      status: 429,
      message: 'Gemini rate limit reached. Please wait a moment and try again.',
    };
  }
  if (code === 401 || code === 403) {
    return {
      status: 502,
      message: 'Gemini API authentication failed. Please verify your server GEMINI_API_KEY.',
    };
  }
  if (code === 404) {
    return {
      status: 502,
      message: 'Configured Gemini model was not found. Check GEMINI_MODEL on the server.',
    };
  }
  if (code === 503) {
    return {
      status: 503,
      message: 'Gemini is temporarily busy due to high demand. Please try again in a few seconds.',
    };
  }
  if (code === 400) {
    const msg = String(lastFailure.message || '').toLowerCase();
    const reason = String(lastFailure.reason || '').toUpperCase();
    if (reason.startsWith('API_KEY') || msg.includes('api key')) {
      return {
        status: 502,
        message:
          'Gemini API key is invalid or expired. Check GEMINI_API_KEY in your local .env or Netlify environment variables and redeploy.',
      };
    }
    if (msg.includes('user location is not supported')) {
      return {
        status: 502,
        message:
          'Gemini API is not available from this server region. Check Google AI Studio regional availability or your hosting region.',
      };
    }
    if (msg.includes('billing')) {
      return {
        status: 502,
        message: 'Gemini API billing is required for this project in Google AI Studio.',
      };
    }
    return {
      status: 502,
      message: 'Gemini rejected this request format. Please simplify your brief and try again.',
    };
  }
  if (code === 500 || code === 504) {
    return {
      status: 502,
      message: 'Gemini had a temporary hiccup even after retrying. Please try again.',
    };
  }

  return {
    status: 502,
    message: 'Could not generate release content right now. Please try again.',
  };
}

export async function POST({ request }) {
  let rawBody;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request payload.' }, 400);
  }

  const validated = validateAndNormalizeInput(rawBody);
  if (validated.error) {
    return jsonResponse({ error: validated.error }, 400);
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    return jsonResponse(
      {
        error:
          'Server Gemini API key is not configured. Add GEMINI_API_KEY to your local .env file or Netlify environment variables.',
      },
      500
    );
  }

  const models = getModelChain();
  const baseUrl = getBaseUrl();
  const prompt = buildPrompt(validated.data);
  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let lastFailure = null;

  for (let i = 0; i < models.length; i += 1) {
    const model = models[i];
    const remainingMs = deadline - Date.now();
    if (remainingMs < 1500) break;

    // Attempt 1: strict schema on this model
    const first = await callGeminiAttempt({
      model,
      baseUrl,
      apiKey,
      prompt,
      schema: RESPONSE_SCHEMA,
      timeoutMs: Math.min(ATTEMPT_TIMEOUT_MS, remainingMs),
    });

    if (first.ok) {
      return jsonResponse(
        {
          ...first.normalized,
          meta: {
            contentType: validated.data.contentType,
            tone: validated.data.tone,
            language: validated.data.language,
            model: first.model,
          },
        },
        200
      );
    }

    lastFailure = first;
    console.error('[storylab/generate] attempt failed', {
      model,
      attempt: 1,
      kind: first.kind,
      statusCode: first.statusCode,
      apiStatus: first.apiStatus,
      reason: first.reason,
      message: first.message,
    });

    // Never retry auth, invalid API key, region, billing, or safety blocks
    if (isFatalUpstreamError(first)) {
      break;
    }

    // If strict schema got 400, retry same model with relaxed schema
    if (first.kind === 'http' && first.statusCode === 400) {
      const retryLeft = deadline - Date.now();
      if (retryLeft >= 2000) {
        const relaxed = await callGeminiAttempt({
          model,
          baseUrl,
          apiKey,
          prompt,
          schema: RELAXED_RESPONSE_SCHEMA,
          timeoutMs: Math.min(ATTEMPT_TIMEOUT_MS, retryLeft),
        });
        if (relaxed.ok) {
          return jsonResponse(
            {
              ...relaxed.normalized,
              meta: {
                contentType: validated.data.contentType,
                tone: validated.data.tone,
                language: validated.data.language,
                model: relaxed.model,
              },
            },
            200
          );
        }
        lastFailure = relaxed;
        console.error('[storylab/generate] relaxed-schema retry failed', {
          model,
          kind: relaxed.kind,
          statusCode: relaxed.statusCode,
          apiStatus: relaxed.apiStatus,
          reason: relaxed.reason,
          message: relaxed.message,
        });
      }
      continue;
    }

    // Brief backoff before retrying on transient error or moving to fallback model
    const shouldBackoff =
      first.kind === 'timeout' ||
      first.kind === 'network' ||
      first.kind === 'empty' ||
      first.kind === 'bad_json' ||
      first.kind === 'incomplete' ||
      (first.kind === 'http' && isRetryableStatus(first.statusCode));

    if (shouldBackoff && i === 0 && models.length > 1) {
      const waitMs = RETRY_DELAY_MS + Math.floor(Math.random() * 200);
      if (deadline - Date.now() > waitMs + 2000) {
        await sleep(waitMs);
      }
    }
  }

  const mapped = buildUserError(lastFailure);
  return jsonResponse({ error: mapped.message }, mapped.status);
}

export async function GET() {
  return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405, { Allow: 'POST' });
}
