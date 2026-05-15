import os
import shutil
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

from extractor import extract_text_from_pdf, extract_text_from_txt, extract_fields
from validator import find_missing_fields
from router import route_claim

app = FastAPI(title="FNOL Claim Routing Agent")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/process-fnol")
async def process_fnol(file: UploadFile = File(...)):
    upload_dir = "uploads"
    os.makedirs(upload_dir, exist_ok=True)

    file_path = os.path.join(upload_dir, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    if file.filename.endswith(".pdf"):
        text = extract_text_from_pdf(file_path)
    elif file.filename.endswith(".txt"):
        text = extract_text_from_txt(file_path)
    else:
        return {"error": "Only PDF and TXT files are supported"}

    fields = extract_fields(text)
    missing_fields = find_missing_fields(fields)
    routing_result = route_claim(fields, missing_fields)

    return {
        "extractedFields": fields,
        "missingFields": missing_fields,
        "recommendedRoute": routing_result["route"],
        "reasoning": routing_result["reasoning"]
    }