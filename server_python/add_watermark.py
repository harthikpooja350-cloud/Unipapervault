
import sys
import os
import io
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.units import inch
from reportlab.lib.colors import Color

def create_watermark(content):
    """Creates a watermark PDF in memory."""
    packet = io.BytesIO()
    # Create a new PDF with Reportlab
    can = canvas.Canvas(packet, pagesize=A4)
    can.setFont("Helvetica-Bold", 50)
    # Light grey, transparent
    fill_color = Color(0.7, 0.7, 0.7, alpha=0.3)
    can.setFillColor(fill_color)
    
    # Rotate and draw text
    can.saveState()
    can.translate(300, 400)
    can.rotate(45)
    can.drawCentredString(0, 0, content)
    can.restoreState()
    
    can.save()
    packet.seek(0)
    return packet

def add_watermark(input_pdf_path, watermark_text="UniPaper Vault"):
    try:
        # Create watermark
        watermark_pdf = create_watermark(watermark_text)
        watermark_reader = PdfReader(watermark_pdf)
        watermark_page = watermark_reader.pages[0]
        
        # Read input PDF
        reader = PdfReader(input_pdf_path)
        writer = PdfWriter()
        
        # Merge watermark with each page
        for page in reader.pages:
            page.merge_page(watermark_page)
            writer.add_page(page)
            
        # Write output
        # We will write to a temp file then rename
        output_path = input_pdf_path + ".temp.pdf"
        with open(output_path, "wb") as output_file:
            writer.write(output_file)
            
        # Replace original
        os.replace(output_path, input_pdf_path)
        print(f"Success: Watermark added to {os.path.basename(input_pdf_path)}")
        return True
    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python add_watermark.py <pdf_path> [text]")
        sys.exit(1)
        
    pdf_path = sys.argv[1]
    text = sys.argv[2] if len(sys.argv) > 2 else "UniPaper Vault"
    
    add_watermark(pdf_path, text)
