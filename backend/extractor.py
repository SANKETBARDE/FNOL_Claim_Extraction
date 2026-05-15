import re
import fitz


def extract_text_from_pdf(file_path):
    text = ""
    doc = fitz.open(file_path)

    for page in doc:
        text += page.get_text()

    return text


def extract_text_from_txt(file_path):
    with open(file_path, "r", encoding="utf-8") as file:
        return file.read()


def extract_field(pattern, text):
    match = re.search(pattern, text, re.IGNORECASE)
    return match.group(1).strip() if match else None


def extract_fields(text):
    fields = {
        "policyNumber": extract_field(r"Policy Number[:\-]\s*(.+)", text),
        "policyholderName": extract_field(r"Policyholder Name[:\-]\s*(.+)", text),
        "effectiveDates": extract_field(r"Effective Dates[:\-]\s*(.+)", text),

        "incidentDate": extract_field(r"Incident Date[:\-]\s*(.+)", text),
        "incidentTime": extract_field(r"Incident Time[:\-]\s*(.+)", text),
        "location": extract_field(r"Location[:\-]\s*(.+)", text),
        "description": extract_field(r"Description[:\-]\s*(.+)", text),

        "claimant": extract_field(r"Claimant[:\-]\s*(.+)", text),
        "thirdParties": extract_field(r"Third Parties[:\-]\s*(.+)", text),
        "contactDetails": extract_field(r"Contact Details[:\-]\s*(.+)", text),

        "assetType": extract_field(r"Asset Type[:\-]\s*(.+)", text),
        "assetId": extract_field(r"Asset ID[:\-]\s*(.+)", text),
        "estimatedDamage": extract_field(r"Estimated Damage[:\-]\s*₹?\s*([0-9,]+)", text),

        "claimType": extract_field(r"Claim Type[:\-]\s*(.+)", text),
        "attachments": extract_field(r"Attachments[:\-]\s*(.+)", text),
        "initialEstimate": extract_field(r"Initial Estimate[:\-]\s*₹?\s*([0-9,]+)", text),
    }

    return fields