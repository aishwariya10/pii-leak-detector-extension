from transformers import pipeline
import os
MODEL_PATH = "model/saved_model"

# Load model (uses saved model if exists, else fallback to rule-based)
def load_detector():
    if os.path.exists(MODEL_PATH):
        print("Loading fine-tuned model...")
        return pipeline("ner", model=MODEL_PATH, aggregation_strategy="simple")
    else:
        print("No trained model found — using rule-based fallback")
        return None

detector = load_detector()

def detect_pii(text):
    entities = []

    # If trained model exists use it
    if detector:
        results = detector(text)
        for r in results:
            entities.append({
                "text":  r["word"],
                "type":  r["entity_group"],
                "score": round(r["score"], 3),
                "start": r["start"],
                "end":   r["end"]
            })

    # Rule-based fallback (always runs as safety net)
    import re
    patterns = {
    "EMAIL": r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}',
    "PHONE": r'(\+?[\d]?[\-\s]?[\d]{3}[\(\)]?[\-\s]?[\d]{3}[\-\s]?[\d]{4,6})',
    "CARD": r'\b(?:\d[ -]?){13,16}\b',
    "ACCOUNT": r'\b\d{9,12}\b',

    "AADHAAR": r'\b\d{4}\s?\d{4}\s?\d{4}\b',
    "PAN": r'\b[A-Z]{5}[0-9]{4}[A-Z]\b'
}
    found_texts = [e["text"] for e in entities]
    for etype, pattern in patterns.items():
        for match in re.finditer(pattern, text):
            if match.group() not in found_texts:
                entities.append({
                    "text":  match.group(),
                    "type":  etype,
                    "score": 1.0,
                    "start": match.start(),
                    "end":   match.end()
                })

    return entities

if __name__ == "__main__":
    test = "My name is John, email is john@gmail.com and phone is 653-998-1614"
    results = detect_pii(test)
    print("Detected entities:")
    for e in results:
        print(f"  {e['type']:10} → {e['text']}")