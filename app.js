const DEFAULTS = {
  endpoint: 'https://openrouter.ai/api/v1/chat/completions',
  modelPreset: 'balanced',
  model: 'google/gemini-3.1-flash-lite',
  maxTokens: 1800,
  temperature: 0.2,
  useWebSearch: true,
  rememberKey: true,
};

const MODEL_PRESETS = [
  {
    id: 'balanced',
    label: 'Balanced research - low cost',
    model: 'google/gemini-3.1-flash-lite',
    maxTokens: 1800,
    temperature: 0.2,
    advice: 'Recommended default: strong enough for cited case search and research notes, with low token cost.',
  },
  {
    id: 'openai-budget',
    label: 'OpenAI budget review',
    model: 'openai/gpt-5-mini',
    maxTokens: 2000,
    temperature: 0.2,
    advice: 'Use when you specifically want an OpenAI model while keeping cost moderate.',
  },
  {
    id: 'deep',
    label: 'Deep review - higher cost',
    model: 'openai/gpt-5.2',
    maxTokens: 2600,
    temperature: 0.1,
    advice: 'Use for difficult legal questions, citation verification, or final review where higher cost is acceptable.',
  },
  {
    id: 'auto',
    label: 'OpenRouter auto routing',
    model: 'openrouter/auto',
    maxTokens: 1800,
    temperature: 0.2,
    advice: 'Lets OpenRouter pick a model. Useful for experimentation, less predictable for cost planning.',
  },
  {
    id: 'custom',
    label: 'Custom model',
    model: '',
    maxTokens: null,
    temperature: null,
    advice: 'Enter any OpenRouter or OpenAI-compatible model ID manually.',
  },
];

const UP_DISTRICTS = [
  'Agra', 'Aligarh', 'Ambedkar Nagar', 'Amethi', 'Amroha', 'Auraiya', 'Ayodhya',
  'Azamgarh', 'Baghpat', 'Bahraich', 'Ballia', 'Balrampur', 'Banda', 'Barabanki',
  'Bareilly', 'Basti', 'Bhadohi', 'Bijnor', 'Budaun', 'Bulandshahr', 'Chandauli',
  'Chitrakoot', 'Deoria', 'Etah', 'Etawah', 'Farrukhabad', 'Fatehpur',
  'Firozabad', 'Gautam Buddha Nagar', 'Ghaziabad', 'Ghazipur', 'Gonda',
  'Gorakhpur', 'Hamirpur', 'Hapur', 'Hardoi', 'Hathras', 'Jalaun', 'Jaunpur',
  'Jhansi', 'Kannauj', 'Kanpur Dehat', 'Kanpur Nagar', 'Kasganj', 'Kaushambi',
  'Kheri', 'Kushinagar', 'Lalitpur', 'Lucknow', 'Maharajganj', 'Mahoba',
  'Mainpuri', 'Mathura', 'Mau', 'Meerut', 'Mirzapur', 'Moradabad',
  'Muzaffarnagar', 'Pilibhit', 'Pratapgarh', 'Prayagraj', 'Rae Bareli',
  'Rampur', 'Saharanpur', 'Sambhal', 'Sant Kabir Nagar', 'Shahjahanpur',
  'Shamli', 'Shravasti', 'Siddharthnagar', 'Sitapur', 'Sonbhadra', 'Sultanpur',
  'Unnao', 'Varanasi',
];

const OFFICIAL_SOURCE_HOSTS = [
  'sci.gov.in',
  'www.sci.gov.in',
  'main.sci.gov.in',
  'api.sci.gov.in',
  'scr.sci.gov.in',
  'judgments.ecourts.gov.in',
];

const SECONDARY_SOURCE_HOSTS = [
  'indiankanoon.org',
  'www.indiankanoon.org',
];

const QUICK_PROMPTS = [
  {
    label: 'Bail after long custody',
    text: 'Find binding Supreme Court cases on bail where the accused has spent a long period in custody and trial is delayed. Focus on principles useful before a Sessions Court.',
  },
  {
    label: 'Quashing under Section 482',
    text: 'Find Supreme Court authorities on quashing criminal proceedings under Section 482 CrPC / BNSS equivalent, especially where allegations do not disclose basic ingredients of the offence.',
  },
  {
    label: 'Delay in FIR',
    text: 'Research Supreme Court cases on delay in lodging FIR and how courts assess prejudice, explanation, and reliability in criminal trials.',
  },
  {
    label: 'Civil injunction test',
    text: 'Find Supreme Court cases explaining prima facie case, balance of convenience, and irreparable injury for temporary injunctions.',
  },
  {
    label: 'Maintenance principles',
    text: 'Research Supreme Court cases on interim and final maintenance, income assessment, and practical directions for family court matters.',
  },
];

const MODE_HELP = {
  search: 'Return a ranked list of Supreme Court cases with why each case matters.',
  memo: 'Prepare a short research memo with issue, rule, application, and authorities.',
  verify: 'Check whether the supplied case names, citations, and propositions are accurate.',
  draft: 'Draft concise argument points grounded only in cited Supreme Court authority.',
};

const els = {
  connectionPanel: document.querySelector('#connectionPanel'),
  settingsForm: document.querySelector('#settingsForm'),
  toggleSettings: document.querySelector('#toggleSettings'),
  connectionSummary: document.querySelector('#connectionSummary'),
  endpoint: document.querySelector('#endpoint'),
  apiKey: document.querySelector('#apiKey'),
  modelPreset: document.querySelector('#modelPreset'),
  model: document.querySelector('#model'),
  modelAdvice: document.querySelector('#modelAdvice'),
  maxTokens: document.querySelector('#maxTokens'),
  temperature: document.querySelector('#temperature'),
  useWebSearch: document.querySelector('#useWebSearch'),
  rememberKey: document.querySelector('#rememberKey'),
  saveSettings: document.querySelector('#saveSettings'),
  loadModels: document.querySelector('#loadModels'),
  connectionBadge: document.querySelector('#connectionBadge'),
  district: document.querySelector('#district'),
  practiceArea: document.querySelector('#practiceArea'),
  query: document.querySelector('#query'),
  sourceText: document.querySelector('#sourceText'),
  runResearch: document.querySelector('#runResearch'),
  clearOutput: document.querySelector('#clearOutput'),
  copyAnswer: document.querySelector('#copyAnswer'),
  statusText: document.querySelector('#statusText'),
  answer: document.querySelector('#answer'),
  citationAudit: document.querySelector('#citationAudit'),
  requestDetails: document.querySelector('#requestDetails'),
  quickPrompts: document.querySelector('#quickPrompts'),
  modeTabs: [...document.querySelectorAll('.mode-tab')],
};

let currentMode = 'search';
let lastAnswerText = '';

init();

function init() {
  populateDistricts();
  populateQuickPrompts();
  populateModelPresets();
  loadSettings();
  bindEvents();
}

function populateDistricts() {
  els.district.innerHTML = UP_DISTRICTS.map((district) => {
    return `<option value="${escapeHtml(district)}">${escapeHtml(district)}</option>`;
  }).join('');
  els.district.value = 'Lucknow';
}

function populateQuickPrompts() {
  els.quickPrompts.innerHTML = QUICK_PROMPTS.map((prompt, index) => {
    return `<button type="button" data-index="${index}">${escapeHtml(prompt.label)}</button>`;
  }).join('');
}

function populateModelPresets() {
  els.modelPreset.innerHTML = MODEL_PRESETS.map((preset) => {
    return `<option value="${escapeHtml(preset.id)}">${escapeHtml(preset.label)}</option>`;
  }).join('');
}

function bindEvents() {
  els.saveSettings.addEventListener('click', saveSettings);
  els.toggleSettings.addEventListener('click', toggleConnectionSettings);
  els.runResearch.addEventListener('click', runResearch);
  els.clearOutput.addEventListener('click', clearOutput);
  els.copyAnswer.addEventListener('click', copyAnswer);
  els.loadModels.addEventListener('click', loadModels);
  els.modelPreset.addEventListener('change', applySelectedModelPreset);
  els.model.addEventListener('input', markCustomModelIfNeeded);

  els.modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      currentMode = tab.dataset.mode;
      els.modeTabs.forEach((item) => item.classList.toggle('active', item === tab));
      setStatus(MODE_HELP[currentMode]);
    });
  });

  els.quickPrompts.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-index]');
    if (!button) return;
    const prompt = QUICK_PROMPTS[Number(button.dataset.index)];
    els.query.value = prompt.text;
    els.query.focus();
  });
}

function loadSettings() {
  const stored = readJson(localStorage.getItem('nyayaSearchSettings')) || {};
  const connectionReady = localStorage.getItem('nyayaSearchConnectionReady') === 'true';
  els.endpoint.value = stored.endpoint || DEFAULTS.endpoint;
  els.modelPreset.value = stored.modelPreset || inferPresetId(stored.model) || DEFAULTS.modelPreset;
  els.model.value = stored.model || getPreset(els.modelPreset.value).model || DEFAULTS.model;
  els.maxTokens.value = stored.maxTokens || DEFAULTS.maxTokens;
  els.temperature.value = stored.temperature ?? DEFAULTS.temperature;
  els.useWebSearch.checked = stored.useWebSearch ?? DEFAULTS.useWebSearch;
  els.rememberKey.checked = stored.rememberKey ?? DEFAULTS.rememberKey;
  updateModelAdvice();

  const storedKey = localStorage.getItem('nyayaSearchApiKey') || sessionStorage.getItem('nyayaSearchApiKey');
  if (storedKey) {
    els.apiKey.value = storedKey;
  }

  setConnectionPanelExpanded(!(connectionReady && storedKey));
  refreshConnectionSummary(connectionReady && storedKey);
}

async function saveSettings() {
  const settings = getSettings();
  if (!settings.apiKey) {
    setBadge('Missing key', 'error');
    setStatus('Add your API key before testing the connection.');
    setConnectionPanelExpanded(true);
    els.apiKey.focus();
    return;
  }

  persistSettings(settings, { includeKey: false });
  setSettingsTesting(true);

  try {
    const testData = await testConnection(settings);
    persistSettings(settings);
    localStorage.setItem('nyayaSearchConnectionReady', 'true');
    setBadge('Working', 'ok');
    setStatus('Connection tested successfully. Settings saved.');
    refreshConnectionSummary(true, testData?.model || settings.model);
    setConnectionPanelExpanded(false);
  } catch (error) {
    localStorage.removeItem('nyayaSearchConnectionReady');
    localStorage.removeItem('nyayaSearchApiKey');
    sessionStorage.removeItem('nyayaSearchApiKey');
    setBadge('Test failed', 'error');
    setStatus(`Connection test failed: ${error.message}`);
    refreshConnectionSummary(false);
    setConnectionPanelExpanded(true);
  } finally {
    setSettingsTesting(false);
  }
}

function persistSettings(settings, options = {}) {
  const includeKey = options.includeKey !== false;

  localStorage.setItem('nyayaSearchSettings', JSON.stringify({
    endpoint: settings.endpoint,
    modelPreset: settings.modelPreset,
    model: settings.model,
    maxTokens: settings.maxTokens,
    temperature: settings.temperature,
    useWebSearch: settings.useWebSearch,
    rememberKey: settings.rememberKey,
  }));

  localStorage.removeItem('nyayaSearchApiKey');
  sessionStorage.removeItem('nyayaSearchApiKey');
  if (includeKey && settings.apiKey) {
    const storage = settings.rememberKey ? localStorage : sessionStorage;
    storage.setItem('nyayaSearchApiKey', settings.apiKey);
  }
}

async function testConnection(settings) {
  const response = await fetch(settings.endpoint, {
    method: 'POST',
    headers: buildHeaders(settings),
    body: JSON.stringify({
      model: settings.model,
      messages: [
        {
          role: 'user',
          content: 'Reply with OK only.',
        },
      ],
      temperature: 0,
      max_tokens: 5,
    }),
  });

  const raw = await response.text();
  const data = readJson(raw);

  if (!response.ok) {
    const message = data?.error?.message || data?.message || raw || `HTTP ${response.status}`;
    throw new Error(message);
  }

  return data || {};
}

function getSettings() {
  return {
    endpoint: els.endpoint.value.trim() || DEFAULTS.endpoint,
    apiKey: els.apiKey.value.trim(),
    modelPreset: els.modelPreset.value || DEFAULTS.modelPreset,
    model: els.model.value.trim() || DEFAULTS.model,
    maxTokens: clamp(Number(els.maxTokens.value) || DEFAULTS.maxTokens, 600, 6000),
    temperature: clamp(Number(els.temperature.value) || 0, 0, 1),
    useWebSearch: els.useWebSearch.checked,
    rememberKey: els.rememberKey.checked,
  };
}

function applySelectedModelPreset() {
  const preset = getPreset(els.modelPreset.value);
  if (preset.id !== 'custom' && preset.model) {
    els.model.value = preset.model;
  }
  if (preset.maxTokens) {
    els.maxTokens.value = preset.maxTokens;
  }
  if (preset.temperature !== null && preset.temperature !== undefined) {
    els.temperature.value = preset.temperature;
  }
  updateModelAdvice();
}

function markCustomModelIfNeeded() {
  const inferredPreset = inferPresetId(els.model.value.trim());
  els.modelPreset.value = inferredPreset || 'custom';
  updateModelAdvice();
}

function updateModelAdvice() {
  const preset = getPreset(els.modelPreset.value);
  els.modelAdvice.textContent = preset.advice;
}

function getPreset(id) {
  return MODEL_PRESETS.find((preset) => preset.id === id) || MODEL_PRESETS[0];
}

function inferPresetId(model) {
  if (!model) return '';
  const preset = MODEL_PRESETS.find((item) => item.model === model);
  return preset?.id || '';
}

async function loadModels() {
  const endpoint = els.endpoint.value.trim() || DEFAULTS.endpoint;
  if (!endpoint.includes('openrouter.ai')) {
    setStatus('Model loading is available only for OpenRouter endpoints.');
    return;
  }

  try {
    setStatus('Loading OpenRouter model list...');
    const response = await fetch('https://openrouter.ai/api/v1/models');
    if (!response.ok) throw new Error(`Model list failed with HTTP ${response.status}`);

    const data = await response.json();
    const models = (data.data || [])
      .filter((model) => model.id && model.architecture?.output_modalities?.includes('text'))
      .sort((a, b) => a.id.localeCompare(b.id));

    const listId = 'modelOptions';
    let datalist = document.querySelector(`#${listId}`);
    if (!datalist) {
      datalist = document.createElement('datalist');
      datalist.id = listId;
      document.body.appendChild(datalist);
      els.model.setAttribute('list', listId);
    }

    datalist.innerHTML = models.map((model) => {
      const price = describePrice(model.pricing);
      return `<option value="${escapeHtml(model.id)}" label="${escapeHtml(price)}"></option>`;
    }).join('');

    setBadge('Model list loaded', 'ok');
    setStatus(`Loaded ${models.length} text models. Start typing in the model field.`);
  } catch (error) {
    setBadge('Load failed', 'error');
    setStatus(error.message);
  }
}

async function runResearch() {
  const settings = getSettings();
  const query = els.query.value.trim();
  const sourceText = els.sourceText.value.trim();

  if (!settings.apiKey) {
    setBadge('Missing key', 'error');
    setStatus('Add your API key first.');
    setConnectionPanelExpanded(true);
    els.apiKey.focus();
    return;
  }

  if (!query) {
    setStatus('Enter a legal research query first.');
    els.query.focus();
    return;
  }

  persistSettings(settings);
  setLoading(true);
  clearOutput(false);

  try {
    const requestBody = buildRequestBody(settings, query, sourceText);
    const response = await fetch(settings.endpoint, {
      method: 'POST',
      headers: buildHeaders(settings),
      body: JSON.stringify(requestBody),
    });

    const raw = await response.text();
    const data = readJson(raw);

    if (!response.ok) {
      const message = data?.error?.message || data?.message || raw || `HTTP ${response.status}`;
      throw new Error(message);
    }

    const answerText = extractAnswer(data);
    lastAnswerText = answerText;
    els.answer.classList.remove('empty');
    els.answer.innerHTML = renderMarkdown(answerText);
    renderCitationAudit(data, answerText);
    renderRequestDetails(data, settings);
    localStorage.setItem('nyayaSearchConnectionReady', 'true');
    setBadge('Connected', 'ok');
    refreshConnectionSummary(true, data.model || settings.model);
    setStatus('Research complete. Check citations before using in court.');
  } catch (error) {
    els.answer.classList.remove('empty');
    els.answer.innerHTML = `<p><strong>Request failed:</strong> ${escapeHtml(error.message)}</p>`;
    els.citationAudit.textContent = 'No citation audit available.';
    setBadge('Error', 'error');
    setStatus('Request failed.');
  } finally {
    setLoading(false);
  }
}

function toggleConnectionSettings() {
  setConnectionPanelExpanded(els.connectionPanel.classList.contains('is-collapsed'));
}

function setConnectionPanelExpanded(isExpanded) {
  els.connectionPanel.classList.toggle('is-collapsed', !isExpanded);
  els.settingsForm.hidden = !isExpanded;
  els.toggleSettings.setAttribute('aria-expanded', String(isExpanded));
}

function refreshConnectionSummary(isReady, testedModel) {
  const settings = getSettings();
  const endpointHost = sourceHost(settings.endpoint) || settings.endpoint;
  const model = testedModel || settings.model;

  if (isReady) {
    els.connectionSummary.textContent = `Ready: ${model} via ${endpointHost}`;
    return;
  }

  els.connectionSummary.textContent = 'Add your OpenRouter key, then save and test the connection.';
}

function setSettingsTesting(isTesting) {
  els.saveSettings.disabled = isTesting;
  els.saveSettings.textContent = isTesting ? 'Testing...' : 'Save and test';
}

function buildHeaders(settings) {
  const headers = {
    Authorization: `Bearer ${settings.apiKey}`,
    'Content-Type': 'application/json',
  };

  if (settings.endpoint.includes('openrouter.ai')) {
    headers['HTTP-Referer'] = window.location.href;
    headers['X-OpenRouter-Title'] = 'NyayaSearch';
  }

  return headers;
}

function buildRequestBody(settings, query, sourceText) {
  const messages = [
    { role: 'system', content: buildSystemPrompt() },
    { role: 'user', content: buildUserPrompt(query, sourceText) },
  ];

  const body = {
    model: settings.model,
    messages,
    temperature: settings.temperature,
    max_tokens: settings.maxTokens,
  };

  if (settings.useWebSearch && settings.endpoint.includes('openrouter.ai')) {
    body.tools = [
      {
        type: 'openrouter:web_search',
        parameters: {
          engine: 'auto',
          max_results: 4,
          max_total_results: 8,
          search_context_size: 'low',
          allowed_domains: [
            'sci.gov.in',
            'www.sci.gov.in',
            'main.sci.gov.in',
            'api.sci.gov.in',
            'scr.sci.gov.in',
            'judgments.ecourts.gov.in',
            'indiankanoon.org',
          ],
        },
      },
    ];
  }

  return body;
}

function buildSystemPrompt() {
  return [
    'You are a careful Indian Supreme Court legal research assistant for small district-court lawyers in Uttar Pradesh.',
    'You are not a substitute for an advocate. Give research help, not final legal advice.',
    'Hard rules:',
    '1. Do not invent case names, citations, paragraph numbers, facts, holdings, or URLs.',
    '2. A citation is not complete unless it includes a clickable source link in Markdown format. Example: [Case name, citation](https://...).',
    '3. Prefer official Supreme Court sources first: sci.gov.in, scr.sci.gov.in, api.sci.gov.in, main.sci.gov.in, or judgments.ecourts.gov.in. Link directly to the judgment page, SCR entry, or PDF when available.',
    '4. Indian Kanoon and similar sites are secondary discovery sources. Use them only when an official source is not found, label them "secondary source", and add "official link not verified".',
    '5. Every legal proposition must have a linked authority, supplied-source support, or an explicit "citation/link needed" warning.',
    '6. If web search or source text does not verify a case, say "not verified in available sources" and do not present it as an authority.',
    '7. Prefer concise, practical output that can help with bail applications, objections, written submissions, or case-law notes before district and sessions courts.',
    '8. Mention whether an authority appears binding, distinguishable, fact-sensitive, overruled, or requiring further verification when the available material supports that assessment.',
    'Output format:',
    '- Start with "Source warning" in one short paragraph.',
    '- Then provide the requested research in clear headings.',
    '- Include a "Citation table" with columns: Case, Linked official source, Reported citation, Point of law, Usefulness.',
    '- In the Linked official source column, use a Markdown hyperlink to the official Supreme Court source when found. If not found, write "Official link not verified" and do not rely on that case strongly.',
    '- End with "Court-use checklist" containing practical verification steps.',
  ].join('\n');
}

function buildUserPrompt(query, sourceText) {
  const parts = [
    `Mode: ${currentMode} - ${MODE_HELP[currentMode]}`,
    `District context: ${els.district.value}, Uttar Pradesh`,
    `Practice area: ${els.practiceArea.value}`,
    `User query: ${query}`,
  ];

  if (sourceText) {
    parts.push(
      'Supplied source text starts below. Rely on this first and cite it as "supplied source text" when no URL is available.',
      sourceText,
    );
  } else {
    parts.push('No source text was supplied. Use web-search citations if available. If web search is unavailable, give search strategy and clearly mark any unverified points.');
  }

  return parts.join('\n\n');
}

function extractAnswer(data) {
  const choice = data?.choices?.[0];
  const content = choice?.message?.content ?? choice?.text ?? data?.output_text;

  if (typeof content === 'string') return content.trim();
  if (Array.isArray(content)) {
    return content.map((part) => part.text || part.content || '').join('\n').trim();
  }

  if (Array.isArray(data?.output)) {
    return data.output
      .flatMap((item) => item.content || [])
      .map((part) => part.text || '')
      .join('\n')
      .trim();
  }

  return JSON.stringify(data, null, 2);
}

function renderCitationAudit(data, answerText) {
  const annotations = findUrlCitations(data);
  const answerUrls = findUrlsInText(answerText);
  const combinedUrls = dedupeByUrl([...annotations, ...answerUrls]);
  const officialUrls = combinedUrls.filter((citation) => isOfficialSource(citation.url));
  const secondaryUrls = combinedUrls.filter((citation) => isSecondarySource(citation.url));
  const otherUrls = combinedUrls.filter((citation) => {
    return !isOfficialSource(citation.url) && !isSecondarySource(citation.url);
  });
  const legalCitations = findLegalCitations(answerText);
  const cards = [];

  if (officialUrls.length) {
    cards.push(renderSourceGroup('Official Supreme Court / court portal links', officialUrls, 'official'));
  }

  if (secondaryUrls.length) {
    cards.push(renderSourceGroup('Secondary discovery links', secondaryUrls, 'secondary'));
  }

  if (otherUrls.length) {
    cards.push(renderSourceGroup('Other links - verify before use', otherUrls, 'other'));
  }

  if (legalCitations.length) {
    const warning = officialUrls.length
      ? 'Check that each citation below appears in the linked official source before filing.'
      : 'No official Supreme Court link was detected. Treat these citations as incomplete.';
    cards.push(`
      <div class="citation-card ${officialUrls.length ? '' : 'warning'}">
        <strong>Detected legal citations</strong>
        <p>${escapeHtml(warning)}</p>
        ${legalCitations.map((item) => `<div>${escapeHtml(item)}</div>`).join('')}
      </div>
    `);
  }

  if (!cards.length) {
    els.citationAudit.classList.add('empty');
    els.citationAudit.textContent = 'No hyperlinks or recognizable legal citations detected. Treat the answer as unusable for court until sources are linked and verified.';
    return;
  }

  els.citationAudit.classList.remove('empty');
  els.citationAudit.innerHTML = cards.join('');
}

function renderSourceGroup(title, citations, kind) {
  return `
    <div class="citation-card ${kind}">
      <strong>${escapeHtml(title)}</strong>
      ${citations.slice(0, 12).map((citation) => {
        const label = citation.title && citation.title !== citation.url ? citation.title : sourceHost(citation.url);
        return `<a href="${escapeAttribute(citation.url)}" target="_blank" rel="noreferrer">${escapeHtml(label || citation.url)}</a>`;
      }).join('')}
    </div>
  `;
}

function findUrlCitations(value, output = []) {
  if (!value || typeof value !== 'object') return output;

  if (Array.isArray(value)) {
    value.forEach((item) => findUrlCitations(item, output));
    return dedupeByUrl(output);
  }

  if (value.type === 'url_citation' && value.url) {
    output.push({
      url: value.url,
      title: value.title || value.url,
    });
  }

  Object.values(value).forEach((item) => findUrlCitations(item, output));
  return dedupeByUrl(output);
}

function findUrlsInText(text) {
  const urls = new Set();
  const markdownPattern = /\[[^\]]+\]\((https?:\/\/[^)]+)\)/g;
  const plainPattern = /(https?:\/\/[^\s<)]+)/g;

  [...text.matchAll(markdownPattern)].forEach((match) => urls.add(cleanUrl(match[1])));
  [...text.matchAll(plainPattern)].forEach((match) => urls.add(cleanUrl(match[1])));

  return [...urls].filter(Boolean).map((url) => ({
    url,
    title: sourceHost(url) || url,
  }));
}

function cleanUrl(url) {
  return String(url).replace(/[.,;:]+$/, '');
}

function dedupeByUrl(citations) {
  const seen = new Set();
  return citations.filter((citation) => {
    if (!citation.url || seen.has(citation.url)) return false;
    seen.add(citation.url);
    return true;
  });
}

function isOfficialSource(url) {
  const host = sourceHost(url);
  return OFFICIAL_SOURCE_HOSTS.some((officialHost) => {
    return host === officialHost || host.endsWith(`.${officialHost}`);
  });
}

function isSecondarySource(url) {
  const host = sourceHost(url);
  return SECONDARY_SOURCE_HOSTS.some((secondaryHost) => {
    return host === secondaryHost || host.endsWith(`.${secondaryHost}`);
  });
}

function sourceHost(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
}

function findLegalCitations(text) {
  const patterns = [
    /\b\d{4}\s*SCC\s*OnLine\s*SC\s*\d+\b/gi,
    /\(\d{4}\)\s*\d+\s*SCC\s*\d+\b/gi,
    /\bAIR\s*\d{4}\s*SC\s*\d+\b/gi,
    /\b\d{4}\s*\(\d+\)\s*SCR\s*\d+\b/gi,
    /\b\d{4}\s*INSC\s*\d+\b/gi,
  ];

  const found = new Set();
  patterns.forEach((pattern) => {
    [...text.matchAll(pattern)].forEach((match) => found.add(match[0]));
  });
  return [...found].slice(0, 30);
}

function renderRequestDetails(data, settings) {
  const model = data.model || settings.model;
  const usage = data.usage || {};
  const tokenText = [
    usage.prompt_tokens ?? usage.input_tokens,
    usage.completion_tokens ?? usage.output_tokens,
  ].filter((item) => item !== undefined).join(' in/out ');
  const webSearches = usage.server_tool_use?.web_search_requests ?? usage.web_search_requests ?? '-';

  els.requestDetails.innerHTML = `
    <dt>Model</dt>
    <dd>${escapeHtml(model || '-')}</dd>
    <dt>Tokens</dt>
    <dd>${escapeHtml(tokenText || '-')}</dd>
    <dt>Web searches</dt>
    <dd>${escapeHtml(String(webSearches))}</dd>
  `;
}

function renderMarkdown(markdown) {
  const escaped = escapeHtml(markdown);
  const lines = escaped.split('\n');
  const html = [];
  let listType = null;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];
    const trimmed = line.trim();

    if (!trimmed) {
      closeList();
      continue;
    }

    if (isTableRow(trimmed)) {
      closeList();
      const renderedTable = renderMarkdownTable(lines, lineIndex);
      html.push(renderedTable.html);
      lineIndex = renderedTable.nextIndex;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      closeList();
      html.push(`<h3>${inlineMarkdown(trimmed.slice(4))}</h3>`);
      continue;
    }

    if (trimmed.startsWith('## ')) {
      closeList();
      html.push(`<h2>${inlineMarkdown(trimmed.slice(3))}</h2>`);
      continue;
    }

    if (trimmed.startsWith('# ')) {
      closeList();
      html.push(`<h1>${inlineMarkdown(trimmed.slice(2))}</h1>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      openList('ul');
      html.push(`<li>${inlineMarkdown(trimmed.replace(/^[-*]\s+/, ''))}</li>`);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      openList('ol');
      html.push(`<li>${inlineMarkdown(trimmed.replace(/^\d+\.\s+/, ''))}</li>`);
      continue;
    }

    closeList();
    html.push(`<p>${inlineMarkdown(trimmed)}</p>`);
  }

  closeList();
  return html.join('');

  function openList(type) {
    if (listType === type) return;
    closeList();
    listType = type;
    html.push(`<${type}>`);
  }

  function closeList() {
    if (!listType) return;
    html.push(`</${listType}>`);
    listType = null;
  }
}

function isTableRow(line) {
  return line.startsWith('|') && line.endsWith('|') && line.split('|').length >= 4;
}

function renderMarkdownTable(lines, startIndex) {
  const rows = [];
  let index = startIndex;

  while (index < lines.length && isTableRow(lines[index].trim())) {
    rows.push(lines[index].trim().split('|').slice(1, -1).map((cell) => cell.trim()));
    index += 1;
  }

  const separatorIndex = rows.findIndex((row) => {
    return row.every((cell) => /^:?-{3,}:?$/.test(cell));
  });

  const header = rows[0] || [];
  const bodyRows = separatorIndex === 1 ? rows.slice(2) : rows.slice(1);
  const headHtml = header.map((cell) => `<th>${inlineMarkdown(cell)}</th>`).join('');
  const bodyHtml = bodyRows.map((row) => {
    return `<tr>${row.map((cell) => `<td>${inlineMarkdown(cell)}</td>`).join('')}</tr>`;
  }).join('');

  return {
    html: `<div class="table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`,
    nextIndex: index - 1,
  };
}

function inlineMarkdown(text) {
  const links = [];
  const withPlaceholders = text.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, (_, label, url) => {
    const index = links.length;
    links.push(`<a href="${escapeAttribute(url)}" target="_blank" rel="noreferrer">${label}</a>`);
    return `%%LINK_${index}%%`;
  });

  return withPlaceholders
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noreferrer">$1</a>')
    .replace(/%%LINK_(\d+)%%/g, (_, index) => links[Number(index)] || '');
}

function clearOutput(resetText = true) {
  if (resetText) {
    els.query.value = '';
    els.sourceText.value = '';
    lastAnswerText = '';
  }

  els.answer.classList.add('empty');
  els.answer.textContent = 'Your answer will appear here with citations, source warnings, and practical points for district-court use.';
  els.citationAudit.classList.add('empty');
  els.citationAudit.textContent = 'No citations yet.';
  els.requestDetails.innerHTML = `
    <dt>Model</dt>
    <dd>-</dd>
    <dt>Tokens</dt>
    <dd>-</dd>
    <dt>Web searches</dt>
    <dd>-</dd>
  `;
}

async function copyAnswer() {
  if (!lastAnswerText) {
    setStatus('No answer to copy yet.');
    return;
  }

  if (!navigator.clipboard) {
    setStatus('Clipboard access is unavailable in this browser context.');
    return;
  }

  await navigator.clipboard.writeText(lastAnswerText);
  setStatus('Answer copied.');
}

function setLoading(isLoading) {
  els.runResearch.disabled = isLoading;
  els.runResearch.textContent = isLoading ? 'Researching...' : 'Run research';
  if (isLoading) setStatus('Calling the configured model. Legal web search may take a little longer.');
}

function setStatus(message) {
  els.statusText.textContent = message;
}

function setBadge(text, state) {
  els.connectionBadge.textContent = text;
  els.connectionBadge.className = `badge ${state === 'error' ? 'error' : state === 'ok' ? '' : 'muted'}`;
}

function describePrice(pricing = {}) {
  const prompt = Number(pricing.prompt);
  const completion = Number(pricing.completion);
  if (!Number.isFinite(prompt) || !Number.isFinite(completion)) return '';
  const perMillionInput = prompt * 1_000_000;
  const perMillionOutput = completion * 1_000_000;
  return `$${perMillionInput.toFixed(2)} in / $${perMillionOutput.toFixed(2)} out per 1M tokens`;
}

function readJson(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll('`', '&#096;');
}
