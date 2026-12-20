"""Print every link annotation in the résumé PDF with the text it sits on.
Usage: PYTHONPATH=<dir with pypdf> python3 scripts/extract-resume-links.py public/resume.pdf
"""
import sys
from pypdf import PdfReader

r = PdfReader(sys.argv[1])
for page in r.pages:
    words = []
    def visit(text, cm, tm, fd, fs):
        if text.strip():
            words.append((tm[4], tm[5], text.strip()))
    page.extract_text(visitor_text=visit)
    for a in page.get("/Annots") or []:
        a = a.get_object()
        uri = (a.get("/A") or {}).get("/URI")
        if not uri:
            continue
        x0, y0, x1, y1 = [float(v) for v in a["/Rect"]]
        near = [w for (x, y, w) in words if y0 - 3 <= y <= y1 + 3 and x0 - 40 <= x <= x1]
        print(f"{uri}\t{' '.join(near)[:90]}")
