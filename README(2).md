# FinBase – AI-Powered FinTech Customer Support Assistant

A Python full-stack Retrieval-Augmented Generation (RAG) application for answering customer questions from FinBase financial policy PDFs. It uses FastAPI, PyMuPDF, Sentence Transformers, ChromaDB, Gemini, and React.

## Features

- Ingests multiple financial PDFs and preserves filename/page/section metadata.
- Cleans and chunks text before indexing.
- Generates semantic embeddings using `all-MiniLM-L6-v2`.
- Stores vectors persistently in ChromaDB.
- Retrieves relevant context for customer questions.
- Uses Gemini to generate answers grounded only in retrieved context.
- Attaches citations from actual retrieved metadata (not citations invented by the LLM).
- Abstains when retrieval confidence is insufficient.
- React chat interface with source cards and suggested questions.
- Basic preprocessing tests.

## Architecture

```mermaid
flowchart TD
  A[Six FinBase PDF documents] --> B[PyMuPDF extraction]
  B --> C[Text cleaning and section metadata]
  C --> D[Chunking with overlap]
  D --> E[Sentence Transformer embeddings]
  E --> F[(ChromaDB vector store)]
  G[Customer question] --> H[Query embedding]
  H --> I[Similarity retrieval]
  F --> I
  I --> J[Relevance threshold]
  J --> K[Gemini grounded prompt]
  K --> L[Answer + backend-generated citations]
  L --> M[FastAPI]
  M --> N[React customer support UI]
```

## Dataset setup

The assignment guide expects six separate PDFs. Copy the actual files into `backend/data/` using these names:

| File | Subject |
|---|---|
| `sample_1.pdf` | Fixed Deposits & Wealth Products |
| `sample_2.pdf` | Payments, UPI & Refund Settlement |
| `sample_3.pdf` | Credit Cards |
| `sample_4.pdf` | Savings Accounts & Banking Operations |
| `sample_5.pdf` | Personal Loans |
| `sample_6.pdf` | KYC, Compliance & Security |

**Important:** Do not replace these source datasets with made-up financial rules. This repository does not include the six PDFs because they were not part of the uploaded assignment-guide file.

## Requirements

- Python 3.11+
- Node.js LTS and npm
- Gemini API key
- Internet access on first run to download the embedding model and install packages

## Run the backend

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env
```

Edit `backend/.env` and add your Gemini API key:

```env
GEMINI_API_KEY=your_actual_key
GEMINI_MODEL=gemini-2.5-flash
FRONTEND_URL=http://localhost:5173
```

Put the six PDFs in `backend/data/`, then start the API from the `backend` directory:

```bash
uvicorn app.main:app --reload
```

Open `http://localhost:8000/docs`, then run `POST /api/ingest` once. The first indexing run downloads the embedding model and can take some time. The vector database is persisted in `backend/vector_store/`.

## Run the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

For a deployed frontend, set `VITE_API_URL` to the public backend URL before building. Also set `FRONTEND_URL` on the backend to the deployed frontend origin.

## API

### `GET /`
Health-style welcome response.

### `GET /api/health`
Returns API status and indexed chunk count.

### `POST /api/ingest`
Extracts, chunks, embeds, and indexes PDFs from `backend/data/`. Re-running ingestion replaces the collection to avoid duplicate chunks.

### `POST /api/chat`

Request:

```json
{
  "question": "What are the personal loan foreclosure charges?",
  "conversation_id": "demo-session"
}
```

Response:

```json
{
  "answer": "Answer based on retrieved source text...",
  "sources": [
    {
      "document": "sample_5.pdf",
      "page": 21,
      "section": "Master Schedule of Personal Loan Fees",
      "category": "personal_loans",
      "distance": 0.21
    }
  ],
  "grounded": true,
  "conversation_id": "demo-session"
}
```

The page and section shown are generated from the actual retrieved chunk metadata.

## Evaluation

The assignment asks for around 20–30 test questions covering all six categories, including factual, numerical, conditional, comparison, paraphrased, cross-document, and unanswerable questions.

For each question, record:
- Expected answer and critical numerical values.
- Expected source PDF and section.
- Whether the correct source appears in Top-K retrieval.
- Answer correctness, groundedness, completeness, and citation accuracy.
- Whether an unsupported question is safely declined.

Suggested retrieval metrics:

- Precision@K = relevant retrieved chunks / total retrieved chunks.
- Recall@K = relevant retrieved chunks / total relevant chunks.
- MRR = mean reciprocal rank of the first relevant chunk.

Do not report sample metrics as actual results. Run the tests against the supplied PDFs and document the measured results.

Run unit tests from `backend`:

```bash
pytest ../tests -q
```

## Deployment notes

Deploy the React frontend to Vercel or Netlify and the FastAPI backend to a Python-compatible host. Configure environment variables on both services. ChromaDB needs persistent storage; otherwise its index may disappear after a host restart. Verify the current hosting provider's storage and free-tier limits before deployment.

## Security and limitations

- Never commit `.env` or API keys.
- Restrict CORS to the production frontend origin.
- The relevance threshold is configurable and must be calibrated against the supplied PDFs.
- PDF table extraction can be imperfect. Visually verify important financial tables against the original PDFs.
- The current starter keeps chat history in the browser only; server-side persistent conversation memory is not implemented.
- This project is an informational support assistant, not a substitute for official financial advice.

## Five-minute demo outline

1. Explain the six-document FinBase support problem.
2. Show ingestion, chunking, embeddings, and ChromaDB.
3. Explain retrieval and the grounded Gemini prompt.
4. Demonstrate questions from different PDF categories with citations.
5. Demonstrate an unsupported question and explain the abstention safeguard.
6. Show measured evaluation results and deployment links.
