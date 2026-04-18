# MarkiMark API Documentation

## Overview

MarkiMark has a single API endpoint: `POST /api/analyze`

This endpoint streams AI-generated analysis for a single startup idea dimension.

---

## Endpoint: POST /api/analyze

### Description
Analyzes a startup idea for a specific dimension and streams the AI response.

### URL
```
POST /api/analyze
```

### Headers
```
Content-Type: application/json
```

### Request Body

```typescript
{
  "idea": string,              // The startup idea (10–5000 chars)
  "dimensionId": string,       // Which dimension to analyze
  "config": {
    "provider": string,        // "openai" | "anthropic" | "ollama"
    "apiKey": string,          // User's API key for the provider
    "model": string,           // Model name (e.g., "gpt-4o")
    "baseUrl"?: string,        // Optional custom base URL (Ollama only)
    "temperature": number,     // 0–2, default 0.7
    "maxTokens": number,       // 256–4096, default 2048
    "topP": number,            // 0–1, default 1.0
  },
  "priorResults"?: object,     // Results from previous dimensions (optional)
}
```

### Request Examples

#### OpenAI Provider
```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "idea": "An app that uses AI to automatically optimize startup pitch decks",
    "dimensionId": "problem-validation",
    "config": {
      "provider": "openai",
      "apiKey": "sk-...",
      "model": "gpt-4o",
      "temperature": 0.7,
      "maxTokens": 2048,
      "topP": 1.0
    }
  }'
```

#### Anthropic Provider
```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "idea": "...",
    "dimensionId": "customer-definition",
    "config": {
      "provider": "anthropic",
      "apiKey": "sk-ant-...",
      "model": "claude-sonnet-4-5",
      "temperature": 0.7,
      "maxTokens": 2048,
      "topP": 0.9
    },
    "priorResults": {
      "problem-validation": {
        "content": "...",
        "isStreaming": false,
        "error": null,
        "completedAt": "2025-04-17T12:34:56.000Z"
      }
    }
  }'
```

#### Ollama Provider (Local)
```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "idea": "...",
    "dimensionId": "problem-validation",
    "config": {
      "provider": "ollama",
      "apiKey": "ollama",  # Ollama ignores this
      "model": "llama3.2",
      "baseUrl": "http://localhost:11434/v1",
      "temperature": 0.7,
      "maxTokens": 2048,
      "topP": 1.0
    }
  }'
```

### Valid Dimension IDs
```
"problem-validation"
"customer-definition"
"customer-discovery"
"market-size"
"competition"
"business-model"
"mvp-validation"
"founder-market-fit"
"kill-criteria"
"final-checklist"
```

### Response

#### Success: 200 OK
```
Content-Type: text/event-stream
Transfer-Encoding: chunked

[Streaming text chunks from the AI model]

Example:
"The pain point here is..."
"...and the market size could be..."
```

The response is a **streaming text response**. The client should:
1. Read the response as a stream
2. Accumulate chunks into the result
3. Display/update the UI as chunks arrive

#### Validation Error: 422 Unprocessable Entity
```json
{
  "error": "Invalid request",
  "details": {
    "fieldErrors": {
      "idea": ["Idea must be at least 10 characters"],
      "config.apiKey": ["API key is required"]
    }
  }
}
```

#### Server Error: 500 Internal Server Error
```json
{
  "error": "Analysis failed",
  "message": "Invalid API key for OpenAI"
}
```

---

## Response Streaming Format

The response uses Server-Sent Events (SSE) style streaming.

The client reads this with a `ReadableStream`:

```javascript
const response = await fetch('/api/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
})

const reader = response.body.getReader()
const decoder = new TextDecoder()

while (true) {
  const { done, value } = await reader.read()
  if (done) break

  const chunk = decoder.decode(value, { stream: true })
  console.log('Received chunk:', chunk)
}
```

---

## Rate Limiting & Timeouts

### Server Limits
- **Timeout**: 60 seconds per request (`maxDuration = 60`)
- **Max tokens**: 4096 per request
- **Max idea length**: 5000 characters

### Provider Limits
- **OpenAI**: Subject to your plan's rate limits
- **Anthropic**: Subject to your plan's rate limits
- **Ollama**: Limited by your local hardware

---

## Error Handling

### Common Errors

#### 1. Invalid API Key
```json
{
  "error": "Analysis failed",
  "message": "Invalid API key provided to OpenAI API"
}
```

**Solution**: Verify the API key is correct and hasn't expired.

#### 2. Model Not Found
```json
{
  "error": "Analysis failed",
  "message": "Model gpt-4-extreme does not exist"
}
```

**Solution**: Use a valid model name for your provider:
- OpenAI: `gpt-4o`, `gpt-4-turbo`, `gpt-3.5-turbo`
- Anthropic: `claude-sonnet-4-5`, `claude-opus-4-1`
- Ollama: `llama3.2`, `mistral`, etc.

#### 3. Ollama Not Running
```json
{
  "error": "Analysis failed",
  "message": "ECONNREFUSED: Connection refused (127.0.0.1:11434)"
}
```

**Solution**: Start Ollama:
```bash
ollama serve
```

#### 4. Request Validation Failed
```json
{
  "error": "Invalid request",
  "details": {
    "fieldErrors": {
      "idea": ["Idea must be at least 10 characters"],
      "dimensionId": ["Invalid enum value"]
    }
  }
}
```

**Solution**: Check all required fields are provided and valid.

---

## TypeScript Client Example

```typescript
import { runWorkflow } from '@/lib/ai/workflow-engine'
import type { ModelConfig } from '@/types/model-config'

const config: ModelConfig = {
  provider: 'openai',
  apiKey: 'sk-...',
  model: 'gpt-4o',
  temperature: 0.7,
  maxTokens: 2048,
  topP: 1.0,
}

const idea = 'My startup idea is...'
const abortSignal = new AbortController().signal

for await (const event of runWorkflow(idea, config, abortSignal)) {
  if (event.status === 'streaming') {
    console.log('Chunk:', event.chunk)
  } else if (event.status === 'complete') {
    console.log('Dimension complete:', event.dimensionId)
  } else if (event.status === 'error') {
    console.error('Dimension error:', event.error)
  }
}
```

---

## Security

### API Key Handling
- Keys are **never stored** on the server
- Keys only exist in memory during a single request
- Keys are passed in the request body (for transparency)
- Use HTTPS in production to encrypt the request body

### Self-Hosted Deployments
If running MarkiMark on your own infrastructure:

1. **Use HTTPS/TLS** to encrypt API keys in transit
2. **Authenticate requests** with a gateway or proxy
3. **Monitor logs** for unauthorized access attempts
4. **Isolate the deployment** to a trusted network

---

## Rate Limiting (Recommended for Production)

Consider implementing rate limiting when self-hosting:

```typescript
// Example: 10 requests per minute per IP
import rateLimit from 'express-rate-limit'

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Too many requests, please try again later',
})

app.post('/api/analyze', limiter, analyzeHandler)
```

---

## Changelog

### v0.1.0 (Initial Release)
- Single `/api/analyze` endpoint
- Support for OpenAI, Anthropic, Ollama
- Streaming responses
- 10 analysis dimensions
