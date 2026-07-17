# Street Vendor Digitalization Agent
## IBM Granite + watsonx.ai Powered AI Advisor

### Overview
A full-stack AI-powered business digitalization advisor for Indian street vendors and micro-entrepreneurs. Powered by IBM Granite through watsonx.ai with a practical RAG (Retrieval-Augmented Generation) pipeline.

---

### Architecture

```
Frontend (HTML/CSS/JS)
    ↓ HTTP API calls
Express.js Backend
    ↓
RAG Pipeline
    ├── Document Loader (knowledge base)
    ├── Text Chunker
    ├── TF-IDF Similarity Search
    └── Context Builder
    ↓
IBM Granite via watsonx.ai
    ↓
Structured JSON Response
    ↓
Frontend Cards / Display
```

---

### Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| AI Model | IBM Granite (ibm/granite-3-3-8b-instruct) |
| AI Platform | watsonx.ai |
| RAG Retrieval | TF-IDF (natural.js) — modular, replaceable |
| Knowledge Base | Plain text documents |
| Security | Helmet, CORS, Rate Limiting |

---

### Local Setup

**Prerequisites**
- Node.js >= 18.0.0
- npm >= 8.0.0
- IBM watsonx.ai account with Granite model access

**Steps**

```bash
# 1. Clone the repository
git clone <repo-url>
cd street-vendor-digitalization-agent

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env with your actual credentials (see below)

# 4. Start the server
npm run dev   # development (with nodemon)
npm start     # production
```

Open `http://localhost:3000` in your browser.

---

### Environment Variable Configuration

Edit `.env` with your credentials:

```
WATSONX_API_KEY=your_ibm_cloud_api_key
WATSONX_PROJECT_ID=your_watsonx_project_id
WATSONX_URL=https://us-south.ml.cloud.ibm.com
PORT=3000
NODE_ENV=development
```

**Where to find credentials:**
1. `WATSONX_API_KEY` — IBM Cloud → Manage → Access (IAM) → API Keys
2. `WATSONX_PROJECT_ID` — watsonx.ai → Your Project → Manage → General → Project ID
3. `WATSONX_URL` — Region-specific: `https://us-south.ml.cloud.ibm.com` (Dallas), `https://eu-de.ml.cloud.ibm.com` (Frankfurt), etc.

**Security Notes:**
- Never commit `.env` to version control (already in `.gitignore`)
- Never expose credentials in frontend JavaScript
- API keys are only used in the backend service module

---

### Demo Mode

If watsonx.ai credentials are not configured, the app runs in **Demo Mode** automatically.

Demo mode returns sample responses so the UI is fully demonstrable without AI credentials. A "Demo Mode" label is shown in the UI whenever fallback content is used.

---

### Knowledge Base Documents

Located in `server/knowledge-base/`. Plain `.txt` files covering:

- `government-schemes.txt` — PM SVANidhi, MUDRA loan, state schemes
- `pm-svanidhi.txt` — Detailed PM SVANidhi information
- `msme-udyam.txt` — MSME and Udyam registration guidance
- `digital-payments.txt` — UPI onboarding, digital payment guide
- `qr-payment-safety.txt` — QR payment safety tips
- `local-seo.txt` — Local SEO strategies for street vendors
- `business-listing.txt` — Google Maps, Justdial listing guidance
- `customer-engagement.txt` — Customer engagement strategies
- `seasonal-marketing.txt` — Festival and seasonal marketing ideas
- `record-keeping.txt` — Basic business record-keeping guidance

**Adding new documents:**
1. Create a `.txt` file in `server/knowledge-base/`
2. Restart the server — documents are loaded on startup
3. The RAG pipeline will automatically index and search new content

---

### RAG Workflow

```
User Query
→ Text preprocessing & tokenization
→ TF-IDF vectorization of query
→ Cosine similarity search across all document chunks
→ Top-K most relevant chunks retrieved
→ Context string assembled from retrieved chunks
→ Grounded prompt built with vendor context + RAG context
→ IBM Granite generates structured JSON response
→ Response validated and parsed
→ Structured cards returned to frontend
```

The retrieval layer (`server/rag/retriever.js`) is modular and can be replaced with:
- IBM Watson Discovery
- Chroma / Pinecone vector database
- IBM Cloud Object Storage + embeddings
- Any other retrieval service

---

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check, config status |
| POST | `/api/advisor` | AI business advice (main RAG flow) |
| POST | `/api/business-profile` | Generate business profile |
| POST | `/api/schemes/search` | Search government schemes |
| POST | `/api/marketing/generate` | Generate marketing content |
| POST | `/api/customer-message` | Generate customer messages |
| POST | `/api/translate` | Translate text |

---

### Running Frontend and Backend

Both are served from the same Express server:
- Frontend: `public/` directory → served at `/`
- Backend APIs: `server/routes/` → served at `/api/`

```bash
npm start
# Visit http://localhost:3000
```

---

### Deployment Instructions

**Environment Variables:**
Set all variables from `.env.example` in your hosting platform's environment configuration. Do not use a `.env` file in production.

**Platforms:**
- **IBM Code Engine**: Set env vars in the application configuration
- **Heroku**: `heroku config:set WATSONX_API_KEY=...`
- **Railway / Render**: Set in the dashboard Environment section
- **Docker**: Pass via `--env-file` or `-e` flags

**Production Checklist:**
- [ ] Set `NODE_ENV=production`
- [ ] Set `WATSONX_API_KEY`, `WATSONX_PROJECT_ID`, `WATSONX_URL`
- [ ] Configure CORS origins if frontend/backend are on different domains
- [ ] Set `FRONTEND_URL` env var for CORS whitelist
- [ ] Verify `/api/health` returns `granite_configured: true`

---

### Security Notes

- API keys are read exclusively from environment variables
- Keys are never logged, returned in responses, or sent to the frontend
- Helmet middleware adds security headers
- Rate limiting prevents API abuse
- Input validation on all endpoints
- CORS restricted to configured origins in production
