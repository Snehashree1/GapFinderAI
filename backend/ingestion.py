
import os
import fitz
from pathlib import Path
from fastapi import UploadFile, HTTPException

STORAGE_DIR = Path("storage")
STORAGE_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {".pdf", ".txt"}

async def save_and_extract(file: UploadFile, doc_type: str):
    extension = Path(file.filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and TXT files are supported."
        )

    safe_name = os.path.basename(file.filename)
    file_path = STORAGE_DIR / safe_name

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    with open(file_path, "wb") as output:
        output.write(content)

    extracted_text = ""

    if extension == ".pdf":
        pdf = fitz.open(file_path)

        for page_number, page in enumerate(pdf, start=1):
            page_text = page.get_text()

            if page_text.strip():
                extracted_text += (
                    f"\n[Page {page_number}]\n{page_text}"
                )

        pdf.close()

    else:
        extracted_text = content.decode("utf-8", errors="replace")

    if not extracted_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found in this document."
        )

    return {
        "filename": safe_name,
        "doc_type": doc_type,
        "file_path": str(file_path),
        "extracted_text": extracted_text,
        "character_count": len(extracted_text)
    }