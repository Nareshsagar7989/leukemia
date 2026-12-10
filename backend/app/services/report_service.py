import base64
from io import BytesIO
from typing import Any

from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas


def generate_prediction_pdf(prediction_doc: dict[str, Any], user_email: str) -> bytes:
    """Generate a downloadable PDF diagnostic report for a prediction."""
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    y = height - 60
    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(50, y, "Leukemia Detection Diagnostic Report")

    y -= 25
    pdf.setFont("Helvetica", 10)
    pdf.drawString(50, y, f"Generated for: {user_email}")
    y -= 15
    pdf.drawString(50, y, f"Report ID: {prediction_doc['_id']}")
    y -= 15
    pdf.drawString(50, y, f"Scan Filename: {prediction_doc['filename']}")
    y -= 15
    pdf.drawString(50, y, f"Timestamp (UTC): {prediction_doc['created_at'].isoformat()}")

    y -= 30
    pdf.setFont("Helvetica-Bold", 13)
    pdf.drawString(50, y, "Prediction Summary")

    y -= 20
    pdf.setFont("Helvetica", 11)
    pdf.drawString(
        50,
        y,
        f"Stage 1 (Detection): {prediction_doc['stage1_prediction']} "
        f"({prediction_doc['stage1_confidence'] * 100:.2f}% confidence)",
    )

    if prediction_doc.get("subtype_prediction"):
        y -= 18
        pdf.drawString(
            50,
            y,
            f"Stage 2 (Sub-type): {prediction_doc['subtype_prediction']} "
            f"({prediction_doc['subtype_confidence'] * 100:.2f}% confidence)",
        )

    gradcam_b64 = prediction_doc.get("gradcam_base64")
    if gradcam_b64:
        y -= 35
        pdf.setFont("Helvetica-Bold", 13)
        pdf.drawString(50, y, "Grad-CAM Visualization")
        y -= 235
        img_bytes = base64.b64decode(gradcam_b64)
        img_reader = ImageReader(BytesIO(img_bytes))
        pdf.drawImage(img_reader, 50, y, width=220, height=220)

    pdf.showPage()
    pdf.save()
    return buffer.getvalue()
