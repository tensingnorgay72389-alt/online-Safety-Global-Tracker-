"""GovInfo annual Congressional Record census, with publisher MODS chamber evidence."""
from datetime import date
import re
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
BASE='https://www.govinfo.gov'
SITEMAP=BASE+'/sitemap/CREC_2026_sitemap.xml'
YEAR=re.compile(r'/sitemap/CREC_(\d{4})_sitemap\.xml')
PKG=r'CREC-(\d{4}-\d{2}-\d{2})(?:-[iv]\d+)?'
META=re.compile(r'/metadata/pkg/('+PKG+r')/mods\.xml')
PDF=re.compile(r'/content/pkg/('+PKG+r')/pdf/([^/]+)-(house|senate)\.pdf')
S='http://www.sitemaps.org/schemas/sitemap/0.9'
M='http://www.loc.gov/mods/v3'
def kind(url):
    p=urlsplit(url)
    if p.scheme!='https' or p.hostname!='www.govinfo.gov' or p.query:return None
    for typ,pattern in [('year',YEAR),('mods',META),('pdf',PDF)]:
        match=pattern.fullmatch(p.path)
        if match:return typ,match
    return None
def applicable(url):return kind(url) is not None
def is_source(url):return url==SITEMAP
def windows(url,since,until):
    if not is_source(url):return None
    return [BASE+f'/sitemap/CREC_{y}_sitemap.xml' for y in range(date.fromisoformat(since).year,date.fromisoformat(until).year+1)]
def mods_url(pkg):return BASE+f'/metadata/pkg/{pkg}/mods.xml'
def pdf_url(pkg,section):return BASE+f'/content/pkg/{pkg}/pdf/{pkg}-{section}.pdf'
def xml(data):
    if re.search(br'<!\s*(?:DOCTYPE|ENTITY)\b',data[:65536],re.I):raise ValueError('unexpected_xml_declaration')
    return ET.fromstring(data)
def extract_daily_pdf(data):
    """Read newspaper columns in natural order, preserve page boundaries and audit sparse pages."""
    from .official_records import pdf_text, blank_pgm
    from pypdf import PdfReader
    import io
    pages_count=len(PdfReader(io.BytesIO(data)).pages)
    with tempfile.TemporaryDirectory() as d:
        path=Path(d)/"daily.pdf";path.write_bytes(data)
        try:
            raw=subprocess.check_output(["pdftotext","-enc","UTF-8",str(path),"-"],timeout=90).decode("utf-8")
        except (OSError,subprocess.SubprocessError,UnicodeError):
            return pdf_text(data,"us")
        pages=raw.split("\f")
        if len(pages)==pages_count+1 and not pages[-1].strip():pages.pop()
        if len(pages)!=pages_count:return pdf_text(data,"us")
        for i,body in enumerate(pages,1):
            if len(re.findall(r"\b[A-Za-z]{2,}\b",body))>=30:continue
            try:
                raster=subprocess.check_output(["pdftoppm","-f",str(i),"-l",str(i),"-singlefile","-r","200","-gray",str(path)],timeout=45)
                if blank_pgm(raster):
                    pages[i-1]=body+"\n[Blank page verified from raster]"
                    continue
                png=subprocess.check_output(["pdftoppm","-f",str(i),"-l",str(i),"-singlefile","-r","200","-png",str(path)],timeout=45)
                ocr=subprocess.check_output(["tesseract","stdin","stdout","-l","eng"],input=png,timeout=90).decode().strip()
                pages[i-1]="[OCR] "+ocr if len(ocr.split())>=10 else "[OCR unresolved] "+body
            except (OSError,subprocess.SubprocessError,UnicodeError):
                pages[i-1]="[OCR unresolved] "+body
        return "\n".join(f"[page {i}]\n{body}" for i,body in enumerate(pages,1))
def response(url,data,since=None,until=None,extract=None):
    k=kind(url)
    if k is None:return None
    typ,m=k
    if typ=='year':
        root=xml(data)
        if root.tag!='{'+S+'}urlset':raise ValueError('index_layout_changed')
        out=[];seen=set()
        for loc in root.findall(f'{{{S}}}url/{{{S}}}loc'):
            x=re.fullmatch(re.escape(BASE)+r'/app/details/('+PKG+r')',loc.text or '')
            if not x:raise ValueError('index_layout_changed')
            pkg,day=x.groups()
            if date.fromisoformat(day).year!=int(m[1]) or pkg in seen:raise ValueError('index_layout_changed')
            seen.add(pkg)
            out.append(('metadata',loc.text,'Congressional Record publisher issue '+pkg,day,''))
            if (not since or since<=day) and (not until or day<=until):
                out.append(('doc',mods_url(pkg),'Congressional Record issue MODS '+pkg,day,''))
        if not seen:return [('scope_gap',url,'No publisher issue references; independent calendar confirmation needed',since or '', '')]
        return out
    pkg,day=m[1],m[2]
    date.fromisoformat(day)
    if typ=='mods':
        root=xml(data)
        if root.tag!='{'+M+'}mods':raise ValueError('index_layout_changed')
        dates={x.text for x in root.findall(f'./{{{M}}}originInfo/{{{M}}}dateIssued')}
        uris={x.text for x in root.findall(f'./{{{M}}}identifier') if x.get('type')=='uri'}
        if dates!={day} or BASE+'/app/details/'+pkg not in uris:raise ValueError('publication_date_conflict')
        refs=[x.get('ID','') for x in root.findall(f'.//{{{M}}}relatedItem') if x.get('type')=='constituent']
        if not refs or any(not re.fullmatch(r'id-CREC-'+re.escape(day)+r'-.+',x) for x in refs):
            return [('scope_gap',url,'Missing or unverified Congressional Record constituent identifiers',day,'')]
        out=[]
        for section,letter in [('house','H'),('senate','S')]:
            if any(re.search(r'-Pg'+letter+r'\d+',x) for x in refs):
                out.append(('doc',pdf_url(pkg,section),'Congressional Record '+pkg+' '+section,day,''))
            else:out.append(('metadata',url,section+' no numbered chamber granules in matching official issue MODS',day,''))
        return out
    if m[3]!=pkg or not data.startswith(b'%PDF'):raise ValueError('publication_date_conflict')
    section=m[4]
    if extract is None:extract=extract_daily_pdf
    body=extract(data)
    head=' '.join(body[:16000].lower().split())
    d=date.fromisoformat(day)
    token=d.strftime('%B').lower()+' '+str(d.day)+', '+str(d.year)
    title='house of representatives' if section=='house' else 'senate'
    if token not in head or title not in head or 'congressional record' not in head:
        raise ValueError('publication_date_conflict')
    return [('body',url,'Congressional Record '+pkg+' '+section,day,body)]
