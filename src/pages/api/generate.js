export const prerender = false;

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const REQUEST_TIMEOUT_MS = 25000;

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

function getApiKey() {
  const fromMeta = import.meta.env?.GEMINI_API_KEY;
  const fromProcess = typeof process !== 'undefined' ? process.env?.GEMINI_API_KEY : undefined;
  return (fromMeta || fromProcess || '').trim();
}

function getModelId() {
  const fromMeta = import.meta.env?.GEMINI_MODEL;
  const fromProcess = typeof process !== 'undefined' ? process.env?.GEMINI_MODEL : undefined;
  const candidate = (fromMeta || fromProcess || DEFAULT_MODEL).trim();
  return /^[a-zA-Z0-9._-]+$/.test(candidate) ? candidate : DEFAULT_MODEL;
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

  const model = getModelId();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const prompt = buildPrompt(validated.data);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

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
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
      signal: controller.signal,
    });

    if (!upstream.ok) {
      if (upstream.status === 429) {
        return jsonResponse(
          { error: 'Gemini rate limit reached. Please wait a moment and try again.' },
          429
        );
      }
      if (upstream.status === 401 || upstream.status === 403) {
        return jsonResponse(
          { error: 'Gemini API authentication failed. Please verify your server GEMINI_API_KEY.' },
          502
        );
      }
      if (upstream.status === 404) {
        return jsonResponse(
          { error: 'Configured Gemini model was not found. Check GEMINI_MODEL on the server.' },
          502
        );
      }
      return jsonResponse(
        { error: 'The Gemini service returned an error. Please try again.' },
        502
      );
    }

    const data = await upstream.json();
    const candidate = data?.candidates?.[0];
    const finishReason = candidate?.finishReason;

    if (finishReason === 'SAFETY') {
      return jsonResponse(
        { error: 'The brief could not be processed due to safety filters. Please adjust your wording.' },
        422
      );
    }

    const textPart = candidate?.content?.parts?.find((part) => typeof part?.text === 'string')?.text;
    if (!textPart) {
      return jsonResponse(
        { error: 'Gemini returned an empty response. Please try generating again.' },
        502
      );
    }

    let parsed;
    try {
      parsed = JSON.parse(textPart);
    } catch {
      return jsonResponse(
        { error: 'Received an unexpected response format from Gemini. Please try again.' },
        502
      );
    }

    const normalized = normalizeModelOutput(parsed);
    if (!normalized) {
      return jsonResponse(
        { error: 'Gemini returned incomplete release content. Please try regenerating.' },
        502
      );
    }

    return jsonResponse(
      {
        ...normalized,
        meta: {
          contentType: validated.data.contentType,
          tone: validated.data.tone,
          language: validated.data.language,
          model,
        },
      },
      200
    );
  } catch (err) {
    if (err?.name === 'AbortError') {
      return jsonResponse(
        { error: 'Generation timed out. Please try again in a moment.' },
        504
      );
    }
    return jsonResponse(
      { error: 'Could not reach the Gemini service. Check your connection and try again.' },
      502
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function GET() {
  return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405, { Allow: 'POST' });
}
