from flask import Flask, request, jsonify, render_template
from flask_cors import CORS

from pipeline.detector import detect_pii
from pipeline.risk_scorer import score_risk
from pipeline.rewriter import rewrite_prompt

app = Flask(__name__)
CORS(app)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "No JSON body received"}), 400

        prompt = data.get("prompt", "").strip()

        if not prompt:
            return jsonify({"error": "Prompt is empty"}), 400

        print("Received prompt:", prompt)  # DEBUG

        # Step 1 — Detect PII
        entities = detect_pii(prompt)
        print("Detected entities:", entities)  # DEBUG

        # Step 2 — Score risk
        risk = score_risk(entities)
        print("Risk:", risk)  # DEBUG

        # Step 3 — Rewrite prompt with fake values
        safe_prompt = rewrite_prompt(prompt, entities)
        print("Safe prompt:", safe_prompt)  # DEBUG

        return jsonify({
            "entities":        entities,
            "risk":            risk,
            "safe_prompt":     safe_prompt,   # ← fake values e.g. carolyn@example.org
            "original_prompt": prompt         # ← original with real PII
        })

    except Exception as e:
        import traceback
        print("ERROR:", traceback.format_exc())
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=7860)