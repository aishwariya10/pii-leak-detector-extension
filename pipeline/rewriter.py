from faker import Faker
import random

fake = Faker()

def generate_fake_value(entity_type, original_text):
    """
    Generates a realistic fake replacement for a given PII entity type.
    """
    if entity_type == "NAME":
        return fake.name()
    elif entity_type == "EMAIL":
        return fake.email()
    elif entity_type == "PHONE":
        return fake.phone_number()
    elif entity_type == "ADDRESS":
        return fake.address().replace('\n', ', ')
    elif entity_type == "CITY":
        return fake.city()
    elif entity_type == "ACCOUNT":
        return str(random.randint(1000000000, 9999999999))
    elif entity_type == "CARD":
        return fake.credit_card_number()
    elif entity_type == "AADHAAR":
        return f"{random.randint(1000,9999)} {random.randint(1000,9999)} {random.randint(1000,9999)}"
    elif entity_type == "PAN":
         letters1 = ''.join(random.choices('ABCDEFGHIJKLMNOPQRSTUVWXYZ', k=5))
         digits = ''.join(random.choices('0123456789', k=4))
         letters2 = random.choice('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
         return f"{letters1}{digits}{letters2}"
    else:
        return f"[{entity_type}]"


def rewrite_prompt(text, entities):
    """
    Replaces detected PII entities with realistic fake values.
    e.g. aishu@gmail.com → carolyn@example.org
    """
    if not entities:
        return text

    sorted_entities = sorted(entities, key=lambda x: len(x["text"]), reverse=True)

    rewritten = text
    for e in sorted_entities:
        fake_value = generate_fake_value(e["type"], e["text"])
        rewritten = rewritten.replace(e["text"], fake_value, 1)

    return rewritten


def rewrite_prompt_with_placeholders(text, entities):
    """
    Replaces detected PII entities with [TYPE] placeholders.
    e.g. aishu@gmail.com → [EMAIL]
    """
    if not entities:
        return text

    sorted_entities = sorted(entities, key=lambda x: len(x["text"]), reverse=True)

    rewritten = text
    for e in sorted_entities:
        placeholder = f"[{e['type']}]"
        rewritten = rewritten.replace(e["text"], placeholder, 1)

    return rewritten


if __name__ == "__main__":
    text = "My name is John Smith, email is john@gmail.com, phone is 653-998-1614"
    entities = [
        {"text": "John Smith",     "type": "NAME",  "start": 11},
        {"text": "john@gmail.com", "type": "EMAIL", "start": 31},
        {"text": "653-998-1614",   "type": "PHONE", "start": 50},
    ]

    result_fake        = rewrite_prompt(text, entities)
    result_placeholder = rewrite_prompt_with_placeholders(text, entities)

    print("Original:         ", text)
    print("Fake value mode:  ", result_fake)
    print("Placeholder mode: ", result_placeholder)