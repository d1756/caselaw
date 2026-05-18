# NyayaSearch

NyayaSearch is a static HTML/CSS/JavaScript prototype for researching Indian Supreme Court cases with configurable OpenRouter or OpenAI-compatible endpoints.

## Run

Open `index.html` in a browser, or serve this folder with any static server.

## Configuration

- Default endpoint: `https://openrouter.ai/api/v1/chat/completions`
- Default model: `google/gemini-3.1-flash-lite`
- Use-case presets are included for low-cost default research, OpenAI budget review, deeper GPT-5.2 review, OpenRouter auto routing, and custom model IDs.
- The API key is stored in `sessionStorage` unless "Remember key on this device" is enabled.
- On first use, the connection settings panel stays open so the user can add an API key. The "Save and test" button saves settings and makes a tiny model request to verify the endpoint/key. After a successful test, later visits show a compact connection summary; users can reopen settings from the edit control.
- OpenRouter web search is enabled by default and restricted to Supreme Court and Indian Kanoon domains.
- Custom OpenAI-compatible endpoints can be used by changing the endpoint URL, key, and model.

## Legal Reliability Notes

This app is designed to reduce hallucinated legal research, not eliminate verification duties. It prompts the model to avoid invented authorities and to treat a citation as incomplete unless it includes a hyperlink. It prefers official Supreme Court and court portals such as `sci.gov.in`, `scr.sci.gov.in`, `api.sci.gov.in`, `main.sci.gov.in`, and `judgments.ecourts.gov.in`. Secondary sites such as Indian Kanoon are treated as discovery sources and should be verified against an official source before use in court.

## Cost Controls

- Uses a configurable `max_tokens` limit.
- Keeps temperature low.
- Caps OpenRouter web search at four results per search and eight total results.
- Supports pasted source text so users can rely on known material without broad web search.
