# ResumeTracker AI

An applicant tracking system. Recruiters post jobs, upload resumes, add candidates to jobs with a computed match score, move applications through a hiring pipeline, and schedule interviews.

## Structure

| Folder | What it is | Port |
|---|---|---|
| `frontend/` | React 18, Tailwind CSS, Recharts | 3000 |
| `backend/` | Express API, MongoDB through Mongoose, JWT login | 5000 |
| `ai-service/` | FastAPI: reads resumes and scores them against jobs | 8000 |

The browser talks only to the backend. The backend calls the AI service.

## Run it

You need Node.js 20 or later, Python (tested with 3.14), and a MongoDB database (local or Atlas). Use one terminal per service.

```sh
# AI service
cd ai-service
python -m venv venv
venv\Scripts\activate          # macOS and Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --port 8000

# Backend
cd backend
npm install
copy .env.example .env         # macOS and Linux: cp. Then set JWT_SECRET and MONGODB_URI
npm run dev

# Frontend
cd frontend
npm install
copy .env.example .env
npm start
```

Open http://localhost:3000 and create an account. The first admin has to be set in the database: change that user's `role` to `admin`.

## How matching works

- **Reading a resume:** text comes from the PDF or DOCX. Skills are looked up in a fixed list in `ai-service/parser.py`. Email and phone are found by pattern. A scanned PDF has no text to read.
- **Scoring:** the resume and the job text are turned into TF-IDF vectors, and the score is their cosine similarity from 0 to 100. It measures shared wording, not meaning, so "Postgres" and "relational databases" do not match. Scores run low: 25 and above counts as strong, 10 and above as moderate. These cut-offs come from a few sample texts and need tuning on real hiring data.
- The score helps order a list. It should not decide who is rejected.

## Tests

```sh
cd backend && npm test
cd frontend && npm test -- --watchAll=false
cd ai-service && python -m unittest
```

No test needs a database.

## Known limits

- Every signed-in user can see and change everything. Roles are stored but not enforced.
- Lists are loaded whole, without paging.
- Only the resume's text is kept. The original file is not stored when a candidate is added in the app.
