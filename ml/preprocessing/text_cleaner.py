import re
import string

def clean_text(text: str) -> str:
    """
    Standardize complaint text for NLP classification.
    Removes extraneous URLs, formatting artefacts, and normalizes spacing
    while preserving domain-specific complaint terminology.
    """
    if not text or not isinstance(text, str):
        return ""
    
    # Lowercase
    cleaned = text.lower()
    
    # Remove URLs
    cleaned = re.sub(r'https?://\S+|www\.\S+', '', cleaned)
    
    # Remove email addresses
    cleaned = re.sub(r'\S+@\S+', '', cleaned)
    
    # Normalize multiple punctuation marks (e.g. "!!!" -> "!")
    cleaned = re.sub(r'([!?.])\1+', r'\1', cleaned)
    
    # Remove special control characters
    cleaned = re.sub(r'[\x00-\x1f\x7f-\x9f]', ' ', cleaned)
    
    # Replace non-alphanumeric chars (except standard punctuation) with spaces
    cleaned = re.sub(r'[^a-zA-Z0-9\s.,!?\'"-]', ' ', cleaned)
    
    # Collapse multiple whitespaces
    cleaned = re.sub(r'\s+', ' ', cleaned).strip()
    
    return cleaned
