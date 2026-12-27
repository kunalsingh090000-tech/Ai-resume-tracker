"""
Matching Engine Module
Uses TF-IDF vectorization and Cosine Similarity to compute
match scores between job descriptions and resume text.
"""

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def calculate_match_score(resume_text: str, job_description: str) -> float:
    """
    Calculate match score between resume and job description.
    Returns score between 0 and 100.
    """
    if not resume_text or not job_description:
        return 0.0
    
    corpus = [resume_text, job_description]
    
    # TF-IDF Vectorization with English stop words removal
    vectorizer = TfidfVectorizer(
        stop_words='english',
        ngram_range=(1, 2),  # Unigrams and bigrams for better context
        max_features=5000,
        min_df=1
    )
    
    try:
        tfidf_matrix = vectorizer.fit_transform(corpus)
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
        score = round(float(similarity) * 100, 2)
        return min(score, 100.0)  # Cap at 100
    except ValueError:
        # Nothing left after stop word removal
        return 0.0

def batch_match(resume_text: str, job_descriptions: list) -> list:
    """
    Match one resume against multiple job descriptions.
    Returns sorted list of {job_id, score} dicts.
    """
    results = []
    for job in job_descriptions:
        score = calculate_match_score(resume_text, job.get("description", ""))
        results.append({
            "job_id": job.get("id"),
            "title": job.get("title"),
            "match_score": score
        })
    # Sort by score descending
    results.sort(key=lambda x: x["match_score"], reverse=True)
    return results
