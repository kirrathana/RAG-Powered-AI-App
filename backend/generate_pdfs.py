"""
PDF Generator for Nexus AI Technical Knowledge Base.
Generates multi-page PDF documents from the Markdown knowledge base files
with styled headings, code blocks, tables, and page numbers.
"""

import os
import re
from pathlib import Path
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Preformatted, PageBreak
)
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    """Canvas that adds running header and footer with total page count."""
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#71717A"))
        
        # Header
        self.drawString(54, 750, "Nexus AI – Intelligent Knowledge Assistant | Enterprise Architecture Guide")
        self.setStrokeColor(colors.HexColor("#3F3F46"))
        self.setLineWidth(0.5)
        self.line(54, 744, 558, 744)
        
        # Footer
        self.line(54, 45, 558, 45)
        self.drawString(54, 32, "Confidential & Proprietary – AI Engineering Knowledge Base (KB-2026)")
        self.drawRightString(558, 32, f"Page {self._pageNumber} of {page_count}")
        self.restoreState()

def build_pdf_from_markdown(md_path: Path, output_pdf_path: Path):
    text = md_path.read_text(encoding="utf-8")
    
    doc = SimpleDocTemplate(
        str(output_pdf_path),
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=64,
        bottomMargin=54
    )
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor("#1E1B4B"),
        spaceAfter=12
    )
    h2_style = ParagraphStyle(
        'H2',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=colors.HexColor("#4338CA"),
        spaceBefore=14,
        spaceAfter=6
    )
    h3_style = ParagraphStyle(
        'H3',
        parent=styles['Heading3'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=14,
        textColor=colors.HexColor("#312E81"),
        spaceBefore=10,
        spaceAfter=4
    )
    body_style = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor("#27272A"),
        spaceAfter=6
    )
    code_style = ParagraphStyle(
        'Code',
        parent=styles['Code'],
        fontName='Courier',
        fontSize=8,
        leading=10.5,
        textColor=colors.HexColor("#0F172A"),
        backColor=colors.HexColor("#F1F5F9"),
        borderPadding=6,
        spaceBefore=6,
        spaceAfter=8
    )

    story = []
    lines = text.split("\n")
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        if not line:
            i += 1
            continue
            
        if line.startswith("# "):
            story.append(Paragraph(line[2:], title_style))
        elif line.startswith("## "):
            story.append(Paragraph(line[3:], h2_style))
        elif line.startswith("### "):
            story.append(Paragraph(line[4:], h3_style))
        elif line.startswith("```"):
            code_lines = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            code_block = "\n".join(code_lines)
            story.append(Preformatted(code_block, code_style))
        elif line.startswith("- ") or line.startswith("* "):
            story.append(Paragraph(f"&bull; {line[2:]}", body_style))
        elif line.startswith("---"):
            story.append(Spacer(1, 8))
        else:
            # Clean math brackets if any
            clean_line = re.sub(r'\\\[(.*?)\\\]', r'\1', line)
            clean_line = re.sub(r'\\\((.*?)\\\)', r'\1', clean_line)
            clean_line = clean_line.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            story.append(Paragraph(clean_line, body_style))
        i += 1

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Generated PDF: {output_pdf_path.name}")

def main():
    kb_dir = Path(__file__).parent / "knowledge_base"
    pdf_dir = Path(__file__).parent / "knowledge_base" / "pdfs"
    pdf_dir.mkdir(parents=True, exist_ok=True)
    
    md_files = sorted(kb_dir.glob("*.md"))
    print(f"Found {len(md_files)} markdown documents to compile to PDF...")
    for md in md_files:
        pdf_name = md.stem + ".pdf"
        out_path = pdf_dir / pdf_name
        build_pdf_from_markdown(md, out_path)
    print("All PDFs successfully compiled!")

if __name__ == "__main__":
    main()
