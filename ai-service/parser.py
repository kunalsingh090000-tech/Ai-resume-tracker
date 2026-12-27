"""
Resume Parser Module
Extracts text, skills, email, and phone from PDF/DOCX files.
Skills are found by keyword lookup, email and phone by regex.
"""

import io
import re
from pypdf import PdfReader
from docx import Document

SKILLS_DB = [
    "python", "javascript", "java", "c++", "c#", "react", "node.js", 
    "express", "mongodb", "sql", "mysql", "postgresql", "aws", "docker",
    "kubernetes", "git", "machine learning", "deep learning", "nlp",
    "data analysis", "excel", "tableau", "powerbi", "html", "css",
    "typescript", "angular", "vue", "django", "flask", "fastapi",
    "spring boot", "php", "laravel", "ruby", "rails", "go", "rust",
    "scala", "kotlin", "swift", "flutter", "react native", "android",
    "ios", "linux", "ubuntu", "tensorflow", "pytorch", "keras",
    "pandas", "numpy", "scipy", "matplotlib", "seaborn", "scikit-learn",
    "opencv", "computer vision", "data science", "big data",
    "hadoop", "spark", "kafka", "redis", "elasticsearch", "graphql",
    "rest api", "microservices", "ci/cd", "jenkins", "github actions",
    "terraform", "ansible", "prometheus", "grafana", "agile", "scrum",
    "jira", "confluence", "figma", "ui/ux", "bootstrap", "tailwind",
    "sass", "less", "webpack", "vite", "jest", "cypress", "selenium",
    "junit", "mocha", "chai", "postman", "swagger", "openapi"
]

# Skills that are also ordinary words ("go to market", "less"): these must be capitalised in the resume.
AMBIGUOUS_SKILLS = {"go", "less", "express", "swift", "rust", "spark", "excel", "flask", "sass", "chai", "ruby", "rails"}

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF using pypdf."""
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        return text
    except Exception as e:
        raise ValueError(f"PDF parsing error: {str(e)}")

def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract text from DOCX using python-docx."""
    try:
        doc = Document(io.BytesIO(file_bytes))
        lines = [para.text for para in doc.paragraphs]
        # Many resume templates lay out skills in tables.
        lines += [cell.text for table in doc.tables for row in table.rows for cell in row.cells]
        return "\n".join(lines)
    except Exception as e:
        raise ValueError(f"DOCX parsing error: {str(e)}")

def extract_skills(text: str) -> list:
    """Extract skills using keyword matching against skills database."""
    text_lower = text.lower()
    found_skills = []
    for skill in SKILLS_DB:
        # \b fails after the symbols in "c++" and "c#", so check the neighbours instead.
        pattern = r'(?<!\w)' + re.escape(skill) + r'(?![\w+#])'
        if skill in AMBIGUOUS_SKILLS:
            found = re.search(pattern.replace(skill, f"(?:{skill.capitalize()}|{skill.upper()})"), text)
        else:
            found = re.search(pattern, text_lower)
        if found:
            found_skills.append(skill)
    return found_skills

def extract_email(text: str) -> str:
    """Extract email address using regex."""
    pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b'
    matches = re.findall(pattern, text)
    return matches[0] if matches else None

def extract_phone(text: str) -> str:
    """Extract the first phone number: 10 to 15 digits, so "2018 - 2022" is not one."""
    for candidate in re.findall(r'[+(]?\d[\d .\-()]{8,}\d', text):
        if 10 <= len(re.sub(r'\D', '', candidate)) <= 15:
            return candidate
    return None

def parse_resume(file_bytes: bytes, filename: str) -> dict:
    """
    Main parsing function. Detects file type and extracts all relevant info.
    Returns structured data for the backend.
    """
    filename_lower = filename.lower()
    
    if filename_lower.endswith('.pdf'):
        text = extract_text_from_pdf(file_bytes)
    elif filename_lower.endswith('.docx'):
        text = extract_text_from_docx(file_bytes)
    else:
        raise ValueError("Unsupported file format. Only PDF and DOCX are supported.")
    
    skills = extract_skills(text)
    email = extract_email(text)
    phone = extract_phone(text)
    
    return {
        "raw_text": text,
        "text_preview": text[:1500] + "..." if len(text) > 1500 else text,
        "skills": skills,
        "email": email,
        "phone": phone,
        "word_count": len(text.split()),
        "filename": filename
    }
