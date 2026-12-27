"""
AI Microservice - FastAPI Application
Provides endpoints for resume parsing and job matching.
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from pydantic import BaseModel
from typing import List
import uvicorn

from parser import parse_resume
from matcher import calculate_match_score, batch_match

app = FastAPI(
    title="Resume AI Engine",
    description="Resume parsing and job matching service",
    version="1.0.0"
)

class MatchRequest(BaseModel):
    resume_text: str
    job_description: str

class BatchMatchRequest(BaseModel):
    resume_text: str
    jobs: List[dict]

class MatchResponse(BaseModel):
    match_score: float
    status: str

@app.get("/")
async def root():
    return {"message": "Resume AI Engine is running", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    """Health check endpoint for monitoring."""
    return {"status": "healthy", "service": "ai-engine"}

@app.post("/parse-resume")
# Plain def: FastAPI runs it in a thread, so one slow PDF does not block other requests.
def parse_resume_endpoint(file: UploadFile = File(...)):
    """
    Upload and parse a resume file (PDF or DOCX).
    Returns extracted text, skills, email, phone.
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")
    
    allowed_extensions = ('.pdf', '.docx')
    if not file.filename.lower().endswith(allowed_extensions):
        raise HTTPException(
            status_code=400, 
            detail=f"Unsupported file type. Allowed: {allowed_extensions}"
        )
    
    try:
        return {"success": True, "data": parse_resume(file.file.read(), file.filename)}
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

@app.post("/match", response_model=MatchResponse)
def match_endpoint(request: MatchRequest):
    """
    Calculate match score between a resume text and job description.
    """
    score = calculate_match_score(request.resume_text, request.job_description)

    # Cosine scores between two short texts run low: a close fit lands around 30, an unrelated one under 5.
    # Keep in step with scoreTone() in frontend/src/constants.js.
    if score >= 25:
        status = "strong_match"
    elif score >= 10:
        status = "moderate_match"
    else:
        status = "weak_match"

    return MatchResponse(match_score=score, status=status)

@app.post("/batch-match")
def batch_match_endpoint(request: BatchMatchRequest):
    """
    Match one resume against multiple job descriptions.
    Returns ranked list of matches.
    """
    return {"success": True, "matches": batch_match(request.resume_text, request.jobs)}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
