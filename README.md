# 🛡️ PII Leak Detector for LLM Prompts

A risk-aware middleware that intercepts ChatGPT prompts, 
detects sensitive personal information (PII), scores the 
risk level, and replaces real data with fake anonymised 
values — before the prompt reaches the LLM server.

## 🔍 What it detects
- NAME, EMAIL, PHONE, ACCOUNT, CARD, ADDRESS, CITY
- Indian PII: AADHAAR, PAN, UPI

## ⚡ Risk Levels
- LOW / MEDIUM / HIGH / CRITICAL
- Mosaic effect multiplier for combined PII

## 🚀 How it works
1. User types prompt in ChatGPT
2. Extension scans it via Flask API
3. PII detected using fine-tuned deBERTa-v3 NER model
4. Risk scored and prompt rewritten with fake values
5. Safe prompt replaces original in ChatGPT

## 🌐 Live Demo
👉 https://huggingface.co/spaces/aishwariya-m/PII-leak-detector

## 🛠️ Tech Stack
- deBERTa-v3 (HuggingFace Transformers)
- Flask REST API
- Chrome Extension (Manifest V3)
- Chart.js Dashboard
- Faker for anonymisation

## 📦 How to install extension
1. Download this repository as ZIP
2. Extract it
3. Open Chrome/Edge → Extensions → Developer Mode ON
4. Click Load Unpacked → select the extracted folder
5. Open ChatGPT and click the extension icon!
