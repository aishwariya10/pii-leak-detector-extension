RISK_WEIGHTS = {
    "NAME":    0.3,
    "EMAIL":   0.5,
    "PHONE":   0.5,
    "ADDRESS": 0.6,
    "CITY":    0.2,
    "ACCOUNT": 0.8,
    "CARD":    0.9,
    "AADHAAR": 1.0,
}

def score_risk(entities):
    if not entities:
        return {
            "level":   "SAFE",
            "score":   0.0,
            "details": []
        }

    details = []
    total = 0.0
    seen_types = set()

    for e in entities:
        etype  = e["type"]
        weight = RISK_WEIGHTS.get(etype, 0.3)

        # Combination bonus — more entity types = higher risk
        if etype in seen_types:
            weight *= 0.5  # reduce duplicate penalty
        else:
            seen_types.add(etype)

        total += weight
        details.append({
            "text":   e["text"],
            "type":   etype,
            "weight": weight
        })

    # Combination multiplier
    if len(seen_types) >= 3:
        total *= 1.5
    elif len(seen_types) == 2:
        total *= 1.2

    # Determine risk level
    if total >= 2.0:
        level = "CRITICAL"
    elif total >= 1.0:
        level = "HIGH"
    elif total >= 0.5:
        level = "MEDIUM"
    else:
        level = "LOW"

    return {
        "level":   level,
        "score":   round(total, 2),
        "details": details
    }

if __name__ == "__main__":
    # Test
    test_entities = [
        {"text": "John Smith", "type": "NAME"},
        {"text": "john@gmail.com", "type": "EMAIL"},
        {"text": "653-998-1614",   "type": "PHONE"},
    ]
    result = score_risk(test_entities)
    print(f"Risk Level: {result['level']}")
    print(f"Risk Score: {result['score']}")
    print(f"Details:")
    for d in result['details']:
        print(f"  {d['type']:10} → {d['text']:20} weight: {d['weight']}")