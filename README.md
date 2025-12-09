# Personalized AI Assistant Prototype

## Overview
A minimal Node.js + Express prototype that collects user info, saves it to SQLite, generates personalized responses using an LLM (OpenAI compatible), and demonstrates a light "pseudo-training" flow that creates synthetic training examples and uses them to adapt outputs (few-shot).

This repo includes:
- Backend (Express) with endpoints: `/collect`, `/generate`, `/train`, `/generate-trained`, `/health-servercheck`
- SQLite DB stored locally at `$data/users.db`. Data can be set by updating the `DATA_DIR` in the `.env` file. 
- Simple frontend `public/index.html` with form and controls
- A pseudo-training pipeline that creates `trained_data.jsonl` (synthetic examples) and a flag file indicating training completed
- Minimal styling and clear README instructions

## Architecture
- `server.js` — main Express server, endpoints, LLM calls
- `db.js` — sqlite helper (initializes DB and creates migration for saving users)
- `public/index.html` — frontend form + JS to call backend endpoints
- `train.js` — pseudo-training utility used by `/train` endpoint to create synthetic training examples
- `data/` — contains `users.db`, `trained_data.jsonl`, and `trained.flag` after running `/train` or `npm run pseudo-train`

### High level
1. User fills form on frontend → POST `/collect` → saved to SQLite.
2. POST `/generate` → server calls base LLM (OpenAI ChatCompletion) with a templated prompt using the user's stored info and returns a personalized message.
3. POST `/train` → server generates synthetic examples based on user data or custom user data if no data exists in the database. It then writes the generated data to `trained_data.jsonl`. This simulates adapter/fine-tuning.
4. POST `/generate-trained` → server uses the synthetic examples as few-shot demonstrations and calls the same LLM, producing a "trained/adapted" output.
5. If no OpenAI API key is supplied, the server returns deterministic mock outputs so the prototype still functions offline.

## Models & Training approach
- **Base model**: Any OpenAI-compatible ChatCompletion model (set via `BASE_MODEL` env var, default `gpt-4.1-nano`). The code expects `OPENAI_API_KEY` env var to call the real API.
- **Trained/adapted model**: Pseudo-training — the app generates few-shot JSONL examples (`trained_data.jsonl`) and include them in prompt as demonstrations.
- Training script demonstrates the pipeline below:
  - Read user records from SQLite
  - Generate synthetic Q/A pairs that follow the assistant rules (address user by name, African diaspora framing, actionable steps, warm supportive tone, simple English or preferred language)
  - Save to `data/trained_data.jsonl`

## How to run (local)
1. Install Node.js (>=24) and npm.
2. Clone/unzip this project.
3. From project root:
```bash
copy .env.example .env 
# change `copy` to `cp` if running on a Mac/Linux
# update the content of .env with the values to use in the application
npm install

# ------------ optionally, run the command below to execute pseudo training. ------------
# npm run pseudo-train 

node server.js
```
4. Open `http://localhost:$PORT` in your browser. Replace `$PORT` with the value you used in `.env`
5. Use the form to create a user, then use the dropdown to choose model and generate responses. Click **Train** to create the synthetic training examples if you skipped running `npm run pseudo-train` as this would enable the `Trained Model` behavior.

## Endpoints
- `POST /collect` — Accepts JSON user object, saves to SQLite.
- `POST /generate` — `{ userId }` → returns personalized message from base model or mock.
- `POST /train` — triggers pseudo-training; produces `data/trained_data.jsonl` and `data/trained.flag`.
- `POST /generate-trained` — `{ userId }` → uses few-shot training examples to produce trained output.
- `GET /health-servercheck` — returns 200 and status JSON.

## Improvements
- Replace pseudo-training with real fine-tuning: OpenAI fine-tune API, HuggingFace PEFT, or Mini LoRA.
- Add authentication and user profiles.
- Persistent model metadata, more advanced retrieval for personalization (semantic search over user docs).
- Better frontend UX and input validation, file uploads for CV/resumes.

## Notes
- This is intentionally minimal and educational. The server will still work without an OpenAI key, responding with mock responses so you can test the flow end-to-end.
- OpenAI bills you per request or in batches so use the app, which is only a prototype, with caution one you decide to use an **OPENAI_KEY** key.
