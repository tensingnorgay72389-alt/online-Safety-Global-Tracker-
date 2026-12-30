"""Public index enumeration and full-text retrieval for the weekly archive."""
import io
import os
import json
import re
import subprocess
import tempfile
import time
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import parse_qs, quote, urlencode, urljoin, urlsplit, urldefrag
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from bs4 import BeautifulSoup
from dateutil.parser import parse
from pypdf import PdfReader

from .official_intake import parse_feed_items
from . import request_budget

NEXT = re.compile(r"^(next( page)?|older|suivant|siguiente|próxim[oa]|seguinte|weiter|次へ|次|다음|ถัดไป|अर्को|tiếp|berikutnya|seterusnya|التالي|›|»|→)$", re.I)
RECORD = re.compile(r"20[12]\d|[?&](id|no|seq|doc|bill)=|\.pdf\b|news|press|release|speech|debate|question|statement|consult|draft|regulat|bill|meeting|committee|hearing|議事|会議|報道|회의|ข่าว|ประชุม|กระทู้ถาม|รับฟัง|ร่างกฎหมาย|กฎหมาย|विधेयक|समिति|बैठक|प्रश्न|सूचना|मस्यौदा|berita|tin-tuc|noticias|notícias|جلسة|أخبار", re.I)
SKIP = re.compile(r"\.(?:mp[34]|zip|jpe?g|gif|png|svg|css|js|xlsx?|webp|woff2?)(?:\?|$)", re.I)
LANG = dict(jp="jpn", kr="kor", th="tha", np="nep", vn="vie", br="por", mx="spa", ae="ara", sa="ara",
            la="lao", kh="khm", pk="urd", my="msa", id="ind", ca="fra", tr="tur", **{"in":"hin"})


def day(value):
    if not value:
        return ""
    try:
        parsed = parse(str(value), default=datetime(1900, 1, 1))
        if parsed.year > 2400:
            parsed = parsed.replace(year=parsed.year - 543)
        return parsed.date().isoformat() if parsed.year >= 1901 else ""
    except (ValueError, OverflowError):
        return ""


def request_url(url):
    """Encode only on the wire so old checkpoint keys and existing escapes survive."""
    parts = urlsplit(url)
    return parts._replace(netloc=parts.netloc.encode("idna").decode(),
                          path=quote(parts.path, safe="/%:@!$&'()*+,;="),
                          query=quote(parts.query, safe="/%?:@!$&'()*+,;="), fragment="").geturl()


def fetch(url, *, deadline=None):
    with request_budget.bound(deadline):
        request_budget.timeout(18)
        return _fetch(url)


def _fetch(url):
    from .my_written_answers import special_fetch as my_written_fetch
    written = my_written_fetch(url)
    if written is not None: return written
    from .kh_trc import special_fetch as trc_fetch
    trc = trc_fetch(url)
    if trc is not None: return trc
    from .id_jdih import special_fetch as jdih_fetch
    jdih = jdih_fetch(url)
    if jdih is not None: return jdih
    from .mx_legal_mirror import special_fetch as mx_mirror_fetch
    mx_mirror = mx_mirror_fetch(url)
    if mx_mirror is not None: return mx_mirror
    from .th_ops import special_fetch as ops_fetch
    ops = ops_fetch(url)
    if ops is not None: return ops
    from .us_hhs_fcc import hhs_fetch
    hhs = hhs_fetch(url)
    if hhs is not None: return hhs
    from .id_batang import special_fetch as batang_fetch
    batang = batang_fetch(url)
    if batang is not None: return batang
    # Public endpoints are opt-in, publisher-advertised and metadata-only.
    # Never fall through to a generic requester on a denied or malformed URL.
    from .public_endpoints import endpoint_for_url
    if endpoint_for_url(url) is not None:
        from .kh_pru import fetch as public_fetch
        from .paths import repo_root
        return public_fetch(repo_root(),url)
    from .ph_quezon import special_fetch as quezon_fetch
    quezon=quezon_fetch(url)
    if quezon is not None:return quezon
    from .sg_hansard import special_fetch as sg_fetch
    singapore=sg_fetch(url)
    if singapore is not None:return singapore
    from .th_house import special_fetch as house_fetch
    thai_house=house_fetch(url)
    if thai_house is not None:return thai_house
    from .ca_questions import special_fetch as ca_fetch
    canadian=ca_fetch(url)
    if canadian is not None:return canadian
    from .kh_assembly import special_fetch as kh_assembly_fetch, article_alias as kh_article_alias
    kh_assembly = kh_assembly_fetch(url)
    if kh_assembly is not None:return kh_assembly
    from .ae_kh_la import uae_public_list
    special=uae_public_list(url)
    if special is not None:
        return special
    from .th_senate import sanitize as senate_sanitize, key as senate_key, PERIODS as senate_periods
    th_senate_index=url==senate_periods or senate_key(url) is not None
    headers={"User-Agent": "OnlineSafetyPolicyMonitor/1.0 (weekly research)"}
    if urlsplit(url).hostname=="elibrary.sansad.in" and urlsplit(url).path.startswith("/server/api/") and not urlsplit(url).path.endswith("/content"):
        headers["Accept"]="application/hal+json"
    from .mx_sources import key as mx_key
    mx_record=mx_key(url)
    if mx_record is not None:
        headers["Accept"]="application/json, */*;q=0.8"  # verified public SIDOF content negotiation
    from .np_government_portal import feed_key as np_portal_key
    if np_portal_key(url) is not None:
        headers["Accept"] = "application/json"
    from .np_parliament import key as np_meeting_key
    if np_meeting_key(url) is not None:
        headers.update({"Accept":"application/json","X-Requested-With":"XMLHttpRequest","Referer":"https://digital.parliament.gov.np/baithak"})
    if th_senate_index:
        headers.update({"Accept":"application/json","Referer":"https://lis.senate.go.th/dashboards/internet2s"})
    elif urlsplit(url).netloc=="lis.senate.go.th" and urlsplit(url).path.startswith(("/api/download/2/","/api/download-int-followup/")):
        headers.update({"Referer":"https://lis.senate.go.th/dashboards/internet2s"})
    from .my_kpwkm import fetch_headers as kpwkm_headers
    kpwkm=kpwkm_headers(url)
    if kpwkm is not None:headers.update(kpwkm)
    from .eu_cellar import fetch_headers as cellar_headers
    cellar=cellar_headers(url)
    if cellar is not None:headers.update(cellar)
    from .ep_politics import recognized as ep_api, empty_response as ep_empty
    if ep_api(url):headers["Accept"]="application/ld+json"
    from .sa_pk import pakistan_senate_alias, NA_HOSTS, NA_SELECT
    if urlsplit(url).hostname in NA_HOSTS and urlsplit(url).path==NA_SELECT:
        headers.update({'X-Requested-With':'XMLHttpRequest','Referer':f'https://{urlsplit(url).hostname}/en/questions.php'})
    from .np_verbatims import key as verbatim_key, alias as verbatim_alias, attachment as verbatim_attachment, API as verbatim_api
    np_verbatim = verbatim_key(url)
    np_alias = verbatim_alias(url)
    if np_verbatim and np_verbatim[1] == verbatim_api:
        headers["Accept"] = "application/json"
    alias=pakistan_senate_alias(url)
    kh_alias=kh_article_alias(url)
    # Recover any durable checkpoint for the original Turkey newsroom root.
    # The actual publisher-advertised JSON URL is also the new seed.
    from .tr_pk_native import TR_NEWS, TR_DATA
    current=TR_DATA if url==TR_NEWS else url
    if current==TR_DATA:headers["Accept"]="application/json"
    for attempt in range(3):
        try:
            request = Request(request_url(current), headers=headers)
            with urlopen(request, timeout=request_budget.timeout(18)) as response:
                if mx_record and mx_key(response.geturl()) != mx_record:
                    raise ValueError("index_layout_changed")
                if response.status==204 and ep_empty(url):
                    return response.geturl(), b'{"data":[]}', "application/json"
                data = response.read(24_000_001)
                if len(data) > 24_000_000:
                    raise ValueError("large_file")
                if alias and current==alias:
                    final=urlsplit(response.geturl());expected=urlsplit(url)
                    if final.hostname not in ('senate.gov.pk','www.senate.gov.pk') or final.path!=expected.path or final.query or not data.startswith(b"%PDF"):
                        raise ValueError("index_layout_changed")
                if kh_alias and current==kh_alias:
                    final=urlsplit(response.geturl());expected=urlsplit(url)
                    if final.hostname not in ("en.nac.org.kh","www.en.nac.org.kh") or final.path!=expected.path or final.query or response.headers.get_content_type()!="text/html":
                        raise ValueError("index_layout_changed")
                if np_verbatim and verbatim_key(response.geturl()) != verbatim_key(current):
                    raise ValueError("index_layout_changed")
                if verbatim_attachment(url) and response.geturl() != url:
                    raise ValueError("index_layout_changed")
                if th_senate_index:
                    if response.geturl()!=url:raise ValueError("index_layout_changed")
                    return url,senate_sanitize(url,data),"application/json"
                from .np_broadcaster import key as radio_key, envelope as radio_envelope
                if radio_key(url) is not None:
                    if radio_key(response.geturl())!=radio_key(url):raise ValueError("index_layout_changed")
                    return response.geturl(), radio_envelope(url,data,response.headers), "application/json"
                return response.geturl(), data, response.headers.get_content_type()
        except HTTPError as exc:
            if exc.code not in (429, 500, 502, 503, 504) or attempt == 2:
                raise
            delay = exc.headers.get("Retry-After", "")
            if delay and (not delay.isdigit() or int(delay) > 30):
                raise
            # Verified same publisher alias for transient service failure only;
            # never retry another host on 401/403/429 or unrelated record paths.
            if alias and exc.code in (500,502,503,504):current=alias if current==url else url
            if kh_alias and exc.code in (500,502,503,504):current=kh_alias if current==url else url
            if np_alias and exc.code in (500,502,503,504):
                current = np_alias if current == url else url
                headers["Accept"] = "text/html" if current == np_alias else "application/json"
            request_budget.sleep(int(delay) if delay else 2 ** (attempt + 1))
        except (URLError, TimeoutError):
            if attempt == 2:
                raise
            request_budget.sleep(2 ** (attempt + 1))


def ocr_languages():
    """Do not treat Tesseract's silent fallback to English as local OCR success."""
    try:
        lines=subprocess.check_output(["tesseract","--list-langs"],timeout=10,stderr=subprocess.DEVNULL).decode().splitlines()
    except (OSError,subprocess.SubprocessError,UnicodeError):
        return set()
    return {v.strip() for v in lines if re.fullmatch(r"[a-zA-Z0-9_/-]+",v.strip())}


def blank_pgm(image):
    # Poppler emits a binary P5 PGM with a tiny ASCII header. A near-white
    # raster can establish a truly blank scanned page, unlike empty OCR text.
    match=re.match(rb"P5\s+(\d+)\s+(\d+)\s+255\s",image)
    if not match:return False
    pixels=image[match.end():]
    if len(pixels)!=int(match[1])*int(match[2]):return False
    return len(pixels.translate(None,bytes(range(200,256))))<=len(pixels)*0.0001


def pakistan_native_urdu_fragmented(value):
    """Quality heuristic, not proof of corruption: flag fragmented Arabic-script words.

    Actual Dec 1, 2026 Pakistani National Assembly native extraction contains
    disconnected words and ~38 to 52% short tokens, compared with 21.5% in a
    readable official Urdu HTML statement. Conservative >=44% boundary plus
    min token/letter counts reduces OCR on short/healthy Urdu passages.
    """
    import unicodedata
    normalized=unicodedata.normalize("NFKC",value)
    normalized="".join(c for c in normalized if unicodedata.category(c) not in ("Mn","Me","Cf"))
    words=re.findall(r"[\u0621-\u064a\u066e-\u06d3\u06fa-\u06fc]+",normalized)
    letters=sum(map(len,words))
    return len(words)>=50 and letters>=100 and sum(len(w)<=2 for w in words)/len(words)>=.44


def thai_gazette_native_header(body):
    """Preserve only the legible, labeled native Gazette footer.

    Legacy Thai PDF fonts often corrupt the body but leave the printed
    issue/page/date metadata intact. OCR text is never used as this header.
    """
    match=re.search(r"(?m)^หน้า[ \t]+[๐-๙0-9]+[ \t]*\n"
                    r"เล่ม[ \t]+[๐-๙0-9]+[^\x00-\x1f]*?ราชกิจจานุเบกษา[ \t]+"
                    r"[๐-๙0-9]{1,2}[ \t]+[ก-๎]+[ \t]+[๐-๙0-9]{4}[ \t]*$",body)
    return match.group(0).strip() if match else ""


def thai_gazette_native_publication(body):
    headers=re.findall(r"(?m)^\[Native Gazette header\] (หน้า[^\n]*\nเล่ม[^\n]*ราชกิจจานุเบกษา[^\n]*)$",body)
    dates={thai_date(h.split("ราชกิจจานุเบกษา",1)[1]) for h in headers}
    if len(dates)>1:
        raise ValueError("publication_date_conflict")
    return next(iter(dates),"") if headers else ""


def pdf_text(data, market, *, force_ocr=False, vertical_jp=False):
    pages = []
    available=None
    # At most three NEW native-Urdu quality OCR attempts per PDF. Existing
    # scanned-image/replacement/empty-page OCR remains unchanged. The cap
    # bounds extra work to 3 * (20s raster + 35s OCR), excluding overhead.
    pk_extra_attempts=0
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "source.pdf"
        path.write_bytes(data)
        for number, page in enumerate(PdfReader(io.BytesIO(data)).pages, 1):
            body = page.extract_text() or ""
            if market=="th":
                from .th_house import normalize_thai_text
                body=normalize_thai_text(body)
            if vertical_jp:
                from .jp_sources import compact_vertical
                body=compact_vertical(body)
            # Thai Gazette and Philippine House journal legacy fonts can
            # extract control characters and corrupt English. OCR those pages.
            controls = len(re.findall(r"[\x00-\x08\x0b\x0e-\x1f]", body))
            corrupt_legacy = (market=="th" and controls>=4 and controls>=len(body)*.02
                              or market=="ph" and controls>=4)
            thai_header=thai_gazette_native_header(body) if market=="th" and corrupt_legacy else ""
            from .sa_pk import pakistan_image_ocr_needed
            pk_image=market=="pk" and pakistan_image_ocr_needed(page)
            tr_scan=market=="tr" and len(body.strip())<150 and pakistan_image_ocr_needed(page)
            pk_corrupt=market=="pk" and body.count("\ufffd")>=4 and body.count("\ufffd")>=len(body)*.01
            pk_urdu=market=="pk" and pakistan_native_urdu_fragmented(body)
            pk_extra=pk_urdu and not (force_ocr or pk_image or pk_corrupt or len(body.strip())<20)
            if pk_extra and pk_extra_attempts>=3:
                pages.append(f"[page {number}]\n[OCR unresolved] Native Urdu fragmentation; bounded quality OCR pending.\n{body}")
                continue
            if force_ocr or corrupt_legacy or pk_image or pk_corrupt or pk_urdu or tr_scan or len(body.strip()) < 20:
                try:
                    lang = LANG.get(market,"eng")
                    if available is None:
                        available=ocr_languages()
                    if lang not in available or "eng" not in available:
                        raise OSError("OCR language unavailable")
                    if pk_extra:pk_extra_attempts+=1
                    if vertical_jp:
                        image=subprocess.check_output(["pdftoppm","-f",str(number),"-l",str(number),
                            "-singlefile","-r","230","-gray",str(path)],timeout=45)
                        if blank_pgm(image):
                            pages.append(f"[page {number}]\n[Blank page verified from raster]")
                            continue
                        if "jpn_vert" not in available:raise OSError("Vertical Japanese OCR unavailable")
                        cmd=["tesseract","stdin","stdout","-l","jpn_vert","--psm","5"]
                    else:
                        image = subprocess.check_output(["pdftoppm", "-f", str(number), "-l", str(number),
                                                         "-singlefile", "-r", "250" if pk_image or pk_corrupt or pk_urdu or tr_scan or (market=="th" and corrupt_legacy) else "160", "-png", str(path)], timeout=20 if pk_extra else 45)
                        cmd=["tesseract", "stdin", "stdout", "-l", lang + "+eng" if lang!="eng" else "eng"]
                    text = subprocess.check_output(cmd,input=image,timeout=35 if pk_extra else 90,stderr=subprocess.DEVNULL,
                                                   env=dict(os.environ,OMP_THREAD_LIMIT="1")).decode().strip()
                    if pk_extra:
                        # Avoid duplicate native/OCR text in the classifier.
                        # Keep the native layer marked unresolved if OCR lacks
                        # a meaningful amount of Arabic-script output or
                        # continues to trigger the fragmentation heuristic.
                        sufficient=len(re.findall(r"[\u0621-\u064a\u066e-\u06d3\u06fa-\u06fc]",text))>=40
                        body = "[OCR] "+text if sufficient and not pakistan_native_urdu_fragmented(text) else "[OCR unresolved] "+body
                    elif (pk_image or pk_corrupt) and len(body.strip())>=20:
                        # Mixed page: keep native question and separately OCR
                        # scanned reply; a failed or short scan stays a gap.
                        body += "\n[OCR supplement] " + text if len(text.strip())>=20 else "\n[OCR unresolved] " + text
                    else:
                        body = "[OCR] " + text if text and (not tr_scan or len(text)>=20) else "[OCR unresolved] " + body
                    if market=="th":
                        body=normalize_thai_text(body)
                        if thai_header and text and len(re.findall(r"[ก-๎]",text))>=40:
                            body=("[Native Gazette header] "+thai_header.strip()+"\n"
                                  "[OCR unresolved] Thai OCR body: numeric dates and provision numbers require visual review.\n"+body)

                except (OSError, subprocess.SubprocessError, UnicodeError):
                    body = "[OCR unresolved] " + body
            pages.append(f"[page {number}]\n{body}")
    if not any(("[OCR unresolved]" not in page and "[Blank page verified from raster]" not in page) or ("[Native Gazette header]" in page and "[OCR] " in page) for page in pages):
        raise ValueError("unreadable_page")
    return "\n".join(pages)


def index_url(source, since, until=None):
    url = source.url
    from .ae_fnc import ROOT as ae_fnc_root, SITEMAP as ae_fnc_sitemap
    if url == ae_fnc_root:
        return ae_fnc_sitemap
    from .india_korea import LS_UI, LS_SESSIONS, RS_UI, RS_SESSIONS
    if url == LS_UI:
        return LS_SESSIONS
    if url == RS_UI:
        return RS_SESSIONS
    today = until or datetime.now(timezone.utc).date().isoformat()
    if "kokkai.ndl.go.jp/api/meeting" in url:
        params = {"from": since, "until": today, "maximumRecords": 10, "recordPacking": "json"}
    elif url.endswith("/api/v2/eventos"):
        params = {"dataInicio": since, "dataFim": today, "itens": 100}
    elif url.endswith("/api/v2/proposicoes"):
        params = {"dataApresentacaoInicio": since, "dataApresentacaoFim": today,
                  "itens": 100, "ordem":"DESC", "ordenarPor":"id"}
    elif "hansard-api.parliament.uk/search/" in url:
        params = {"startDate": since, "endDate": today, "take":100, "skip":0}
    elif "questions-statements-api.parliament.uk/api/writtenquestions/questions" in url:
        parts = urlsplit(url)
        selector = parse_qs(parts.query, keep_blank_values=True)
        mode = next((x for x in ("tabledWhen", "answeredWhen", "correctedWhen") if x+"From" in selector), "tabledWhen")
        params = {mode+"From":since, mode+"To":today, "take":100, "skip":0,
                  "expandMember":"true", "includeWithdrawn":"true", "includeTotalResults":"true"}
        return parts._replace(query=urlencode(params)).geturl()
    elif "questions-statements-api.parliament.uk/api/writtenstatements/statements" in url:
        parts=urlsplit(url)
        params={"madeWhenFrom":since,"madeWhenTo":today,"take":100,"skip":0,"expandMember":"true","includeTotalResults":"true"}
        return parts._replace(query=urlencode(params)).geturl()
    elif "bills-api.parliament.uk/api/" in url:
        params = {"SortOrder":"DateUpdatedDescending","Take":100,"Skip":0}
    elif url.endswith("federalregister.gov/api/v1/documents.json"):
        params = {"conditions[publication_date][gte]":since, "conditions[publication_date][lte]":today, "per_page":100, "order":"newest",
                  "conditions[agencies][]":["federal-trade-commission","federal-communications-commission",
                    "national-telecommunications-and-information-administration","justice-department",
                    "executive-office-of-the-president","national-institute-of-standards-and-technology"]}
    else:
        return url
    return url + "?" + urlencode(params, doseq=True)


def index_urls(source, since, until):
    """Pre-queue every independently addressed gazette issue.

    A failed day or edition must not stop discovery of the next day. The
    archive applies the exact rolling cutoff to the resulting documents.
    """
    from .kh_trc import windows as trc_windows
    trc = trc_windows(source.url,since,until)
    if trc is not None:return trc
    from .tr_pk_native import seeds as tr_pk_seeds
    tr_pk = tr_pk_seeds(source.url)
    if tr_pk is not None:return tr_pk
    from .ph_quezon import windows as quezon_windows
    quezon=quezon_windows(source.url,since,until)
    if quezon is not None:return quezon
    from .br_speech_archive import windows as br_speech_windows
    br_seeds=br_speech_windows(source.url,since,until)
    if br_seeds is not None:return br_seeds
    from .india_sansad_library import windows as sansad_library_windows
    sansad_seeds=sansad_library_windows(source.url,since,until)
    if sansad_seeds is not None:return sansad_seeds
    from .uk_committees import windows as uk_committee_windows
    uk_committee_seeds=uk_committee_windows(source.url,since,until)
    if uk_committee_seeds is not None:return uk_committee_seeds
    from .western_native import windows as western_windows
    western=western_windows(source.url,since,until)
    if western is not None:return western
    from .kh_pru import windows as pru_windows
    pru=pru_windows(source.url,since,until)
    if pru is not None:
        return pru
    u=urlsplit(source.url)
    ed=parse_qs(u.query).get("edicion",[""])[0]
    if u.hostname in ("dof.gob.mx","www.dof.gob.mx") and u.path=="/index.php" and ed in ("MAT","VES"):
        start=datetime.strptime(since,"%Y-%m-%d").date()
        current=datetime.strptime(until,"%Y-%m-%d").date()
        result=[]
        while current>=start:
            result.append(u._replace(query=urlencode(dict(day=current.day,month=current.month,year=current.year,edicion=ed))).geturl())
            current-=timedelta(days=1)
        return result
    from .tr_parliament import gazette_windows as tr_gazette_windows
    tr_issues=tr_gazette_windows(source.url,since,until)
    if tr_issues is not None:return tr_issues
    from .th_house import windows as th_house_windows
    th_house_seeds=th_house_windows(source.url,since,until)
    if th_house_seeds is not None:return th_house_seeds
    from .ftc_native import windows as ftc_windows
    ftc_months=ftc_windows(source.url,since,until)
    if ftc_months is not None:return ftc_months
    from .np_parliament import windows as np_parliament_windows
    np_meetings=np_parliament_windows(source.url,since,until)
    if np_meetings is not None:return np_meetings
    from .us_crec_daily import windows as crec_windows
    crec=crec_windows(source.url,since,until)
    if crec is not None:return crec
    from .uk_hansard_daily import windows as uk_hansard_windows
    daily_hansard=uk_hansard_windows(source.url,since,until)
    if daily_hansard is not None:return daily_hansard
    from .eu_cellar import windows as cellar_windows
    cellar=cellar_windows(source.url,since,until)
    if cellar is not None:return cellar
    from .ep_politics import windows as ep_windows
    ep=ep_windows(source.url,since,until)
    if ep is not None:return ep
    from .uk_legislation import windows as uk_windows
    uk=uk_windows(source.url,since,until)
    if uk is not None:return uk
    from .mx_sources import windows as mx_windows
    mx_sidof=mx_windows(source.url,since,until)
    if mx_sidof is not None:return mx_sidof
    from .jp_sources import egov_windows
    jp_egov=egov_windows(source.url,since,until)
    if jp_egov is not None:return jp_egov
    from .ph_sources import lawphil_windows
    ph_mirror=lawphil_windows(source.url,since,until)
    if ph_mirror is not None:return ph_mirror
    from .th_senate import windows as senate_windows
    senate=senate_windows(source.url,since,until)
    if senate is not None:return senate
    from .np_press import windows as press_windows
    press=press_windows(source.url,since,until)
    if press is not None:return press
    from .np_broadcaster import windows as radio_windows
    radio=radio_windows(source.url,since,until)
    if radio is not None:return radio
    from .ca_questions import windows as ca_windows
    canadian=ca_windows(source.url,since,until)
    if canadian is not None:return canadian
    from .ae_kh_la import uae_windows
    uae=uae_windows(source.url,since,until)
    if uae is not None:
        return uae
    from .kr_policy_briefing import windows as korea_policy_windows
    policy=korea_policy_windows(source.url,since,until)
    if policy is not None:return policy
    from .kr_regulators import kftc_windows,grac_windows,agenda_windows
    agenda=agenda_windows(source.url,since,until)
    if agenda is not None:return agenda
    grac=grac_windows(source.url)
    if grac is not None:return grac
    kftc=kftc_windows(source.url,since,until)
    if kftc is not None:return kftc
    from .kr_bills import windows as kr_windows
    korea=kr_windows(source.url,since,until)
    return korea if korea is not None else [index_url(source,since,until)]


def dof_index(url,soup):
    """Official date- and edition-addressed Mexican gazette, no topic filter."""
    u=urlsplit(url)
    if u.hostname not in ("dof.gob.mx","www.dof.gob.mx") or u.path!="/index.php":
        return None
    params=parse_qs(u.query)
    ed=params.get("edicion",[""])[0]
    if ed not in ("MAT","VES") or not all(k in params for k in ("day","month","year")):
        return None
    try:
        stamp=datetime(int(params["year"][0]),int(params["month"][0]),int(params["day"][0])).date().isoformat()
    except (ValueError,TypeError):
        raise ValueError("index_layout_changed")
    # The official page explicitly reports no issue for selected dates. An
    # absent list, HTTP error, or a layout change is not an empty edition.
    text=soup.get_text(" ",strip=True)
    if "No hay datos para la fecha seleccionada" in text:
        if soup.select('a[href*="/nota_detalle.php?codigo="]'):
            raise ValueError("index_layout_changed")
        return [("empty",url,"","","")]
    edition="Matutina" if ed=="MAT" else "Vespertina"
    headers=[]
    for field in soup.select("span"):
        match=re.fullmatch(r"Fecha:\s*(\d{1,2}/\d{1,2}/\d{4})\s*-\s*Edición\s+(Matutina|Vespertina)",field.get_text(" ",strip=True))
        if match:
            try:
                headers.append((datetime.strptime(match[1],"%d/%m/%Y").date().isoformat(),match[2]))
            except ValueError:
                continue
    if set(headers)!={(stamp,edition)}:
        raise ValueError("index_layout_changed")
    rows={}
    for anchor in soup.select('a[href*="nota_detalle.php?codigo="]'):
        target=urlsplit(urljoin(url,anchor["href"]))
        q=parse_qs(target.query)
        if target.hostname!=u.hostname or target.path!="/nota_detalle.php" or not q.get("codigo",[""])[0].isdigit():
            continue
        try:
            date=datetime.strptime(q.get("fecha",[""])[0],"%d/%m/%Y").date().isoformat()
        except ValueError:
            continue
        title=anchor.get_text(" ",strip=True)
        if date==stamp and title:
            link=target._replace(query=urlencode({"codigo":q["codigo"][0],"fecha":q["fecha"][0]}),fragment="").geturl()
            rows[link]=("doc",link,title,stamp,"")
    if not rows:
        raise ValueError("index_layout_changed")
    return list(rows.values())


def next_uk(url, rows, total):
    match = re.search(r"[?&]skip=(\d+)", url, re.I)
    if match and rows:
        skip = int(match.group(1)) + len(rows)
        if skip < total:
            return url[:match.start(1)] + str(skip) + url[match.end(1):]


def uk_written_question(row, *, listing=False, requested_url=""):
    """Retain the dated question AND separately dated actual government answer.

    The full answer body contains older question context so a late reply is
    actionable in the seven-day window without redating the original question.
    """
    qid = str(row.get("id") or "")
    uin = str(row.get("uin") or "")
    tabled = day(row.get("dateTabled"))
    if not qid.isdigit() or not uin or not tabled:
        raise ValueError("index_layout_changed")
    heading = str(row.get("heading") or "Written question")
    canonical = "https://questions-statements.parliament.uk/written-questions/detail/" + tabled + "/" + quote(uin,safe="")
    detail = "https://questions-statements-api.parliament.uk/api/writtenquestions/questions/" + qid + "?expandMember=true"
    def plain(value):
        return BeautifulSoup(value or "", "html.parser").get_text(" ", strip=True)
    def member(role):
        value = row.get(role+"Member") or {}
        mid = row.get(role+"MemberId")
        return str(value.get("name") or ("Member ID "+str(mid) if mid else "Unresolved member"))
    question=plain(row.get("questionText"))
    answer=plain(row.get("answerText"))
    answered=day(row.get("dateAnswered"))
    corrected=day(row.get("dateAnswerCorrected"))
    holding=day(row.get("dateHoldingAnswer")) if row.get("answerIsHolding") else ""
    state="withdrawn" if row.get("isWithdrawn") else "holding reply" if row.get("answerIsHolding") else "answered" if answered else "unanswered"
    label=f"{heading} · written question {uin}"
    content=f"Written question {uin} | {member('asking')} | tabled {tabled} | {state}\n{question}"
    question_partial=not question or question.endswith(("...", "…"))
    answer_partial=bool(answered or corrected or holding) and (not answer or answer.endswith(("...", "…")))
    if question_partial or answer_partial:
        if listing:
            # Only fetch a detail page if the listing does not contain full text.
            mode = parse_qs(urlsplit(requested_url).query)
            stamp = corrected if "correctedWhenFrom" in mode else (answered or holding) if "answeredWhenFrom" in mode else tabled
            yield "doc",detail,label,stamp,""
            return
        raise ValueError("partial_question_answer")
    yield "body",canonical+"#question",label,tabled,content
    original=plain(row.get("originalAnswerText"))
    if corrected and original and answered:
        yield "body",canonical+"#original-answer",label+" · original government response",answered,(
            content+f"\nOriginal government response | {member('answering')} | {row.get('answeringBodyName') or ''} | {answered}\n"+original)
    if answer and (corrected or answered or holding):
        stamp=corrected or answered or holding
        kind="Correction" if corrected or row.get("answerIsCorrection") else "Holding reply" if row.get("answerIsHolding") else "Government response"
        speaker=member("correcting") if corrected and row.get("correctingMemberId") else member("answering")
        yield "body",canonical+"#answer",label+" · "+kind,stamp,(
            content+f"\n{kind} | {speaker} | {row.get('answeringBodyName') or ''} | {stamp}\n"+answer)
    elif answer:
        yield "undated",canonical+"#answer",label+" · undated response","",""


def uk_written_statement(row, *, listing=False):
    sid=str(row.get("id") or "")
    stamp=day(row.get("dateMade"))
    uin=str(row.get("uin") or "")
    if not sid.isdigit() or not stamp or not uin:
        raise ValueError("index_layout_changed")
    title=str(row.get("title") or "Written ministerial statement")
    detail="https://questions-statements-api.parliament.uk/api/writtenstatements/statements/"+sid+"?expandMember=true"
    text=BeautifulSoup(row.get("text") or "","html.parser").get_text(" ",strip=True)
    if not text or text.endswith(("...","…")):
        if listing:
            yield "doc",detail,title,stamp,""
            return
        raise ValueError("partial_question_answer")
    member=(row.get("member") or {}).get("name") or ("Member ID "+str(row["memberId"]) if row.get("memberId") else "Unresolved member")
    canonical="https://questions-statements.parliament.uk/written-statements/detail/"+stamp+"/"+quote(uin,safe="")
    yield "body",canonical,title,stamp,(f"Written ministerial statement {uin} | {member} | {row.get('memberRole') or ''} | {row.get('answeringBodyName') or ''}\n"+text)


def govinfo_publication(url):
    """Federal Register package ID encodes the official issue date."""
    p=urlsplit(url)
    if p.hostname not in ("govinfo.gov","www.govinfo.gov"):
        return ""
    m=re.match(r"/content/pkg/FR-(\d{4}-\d{2}-\d{2})(?:/|$)",p.path)
    if m:
        try:
            return datetime.strptime(m.group(1),"%Y-%m-%d").date().isoformat()
        except ValueError:
            pass
    return ""


def sansad_question_header(url, body):
    """The official PDF heading dates the answer/sitting, not the filing date.

    Preserve the complete question and answer in one source document. Never
    take a date from a cited law or later answer paragraph.
    """
    u=urlsplit(url)
    if u.hostname not in ("sansad.in","www.sansad.in") or not re.match(r"/getFile/(?:lsapps/)?(?:loksabhaquestions/annex/|annex/)\d+/",u.path,re.I):
        return "", ""
    heading=body.split("[page 2]",1)[0][:1600]
    house=re.search(r"\b(LOK\s+SABHA|RAJYA\s*SABHA)\b",heading,re.I)
    question=re.search(r"\b(?:UNSTARRED|STARRED)\s+QUESTION\s*\.?\s*(?:NO\.?|NUMBER)\s*[-:]?\s*\*?\s*(\d+)\b",heading,re.I)
    months=r"(?:January|February|March|April|May|June|July|August|September|October|November|December)"
    numeric=r"\d{1,2}[./-]\d{1,2}[./-]\d{4}"
    dmy=r"\d{1,2}(?:ST|ND|RD|TH)?\s+"+months+r",?\s+\d{4}"
    mdy=months+r"\s+\d{1,2}(?:ST|ND|RD|TH)?,?\s+\d{4}"
    answers=re.findall(r"\b(?:TO\s+BE\s+ANSWERED|ANSWERED)\s+ON\s*[.:-]?\s*(?:THE\s+)?(?:MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|SUNDAY)?\s*,?\s*("+
                       numeric+"|"+dmy+"|"+mdy+r")\b",heading,re.I)
    if not house or not question or not answers:
        return "", ""
    stamps=set()
    try:
        for value in answers:
            if re.fullmatch(numeric,value):
                stamp=datetime.strptime(re.sub(r"[./-]","/",value),"%d/%m/%Y").date().isoformat()
            else:
                value=re.sub(r"(\d)(?:ST|ND|RD|TH)\b",r"\1",value,re.I).replace(",","")
                value=" ".join(value.split())
                stamp=datetime.strptime(value,"%d %B %Y" if value[0].isdigit() else "%B %d %Y").date().isoformat()
            stamps.add(stamp)
    except ValueError:
        return "", ""
    if len(stamps)!=1:
        return "", ""
    stamp=next(iter(stamps))
    name="Rajya Sabha" if house[1].upper().startswith("RAJYA") else "Lok Sabha"
    return f"{name} · question {question[1]} · answer date {stamp}", stamp


def dof_publication(url, soup):
    """Read the document's printed DOF date, not an arbitrary body date."""
    u=urlsplit(url)
    if u.hostname not in ("dof.gob.mx","www.dof.gob.mx") or u.path!="/nota_detalle.php":
        return ""
    dates=set()
    for field in soup.select("b,strong"):
        match=re.fullmatch(r"DOF:\s*(\d{1,2}/\d{1,2}/\d{4})",field.get_text(" ",strip=True))
        if match:
            try:
                dates.add(datetime.strptime(match[1],"%d/%m/%Y").date().isoformat())
            except ValueError:
                continue
    if len(dates)!=1:
        return ""
    return dates.pop()


def api_records(url, data, until=None):
    payload = json.loads(data)
    if "questions-statements-api.parliament.uk/api/writtenquestions/questions" in url:
        if "results" in payload:
            rows = payload["results"]
            total = payload.get("totalResults")
            if not isinstance(rows,list) or not isinstance(total,int):
                raise ValueError("index_layout_changed")
            if not rows and total == 0:
                yield "empty",url,"","",""
            for item in rows:
                yield from uk_written_question(item["value"],listing=True,requested_url=url)
            link=next_uk(url,rows,total)
            if link:
                yield "page",link,"","",""
        elif "value" in payload:
            yield from uk_written_question(payload["value"],requested_url=url)
        else:
            raise ValueError("unsupported_api")
    elif "questions-statements-api.parliament.uk/api/writtenstatements/statements" in url:
        if "results" in payload:
            rows = payload["results"]
            total = payload.get("totalResults")
            if not isinstance(rows,list) or not isinstance(total,int):
                raise ValueError("index_layout_changed")
            if not rows and total == 0:
                yield "empty",url,"","",""
            for item in rows:
                yield from uk_written_statement(item["value"],listing=True)
            link=next_uk(url,rows,total)
            if link:
                yield "page",link,"","",""
        elif "value" in payload:
            yield from uk_written_statement(payload["value"])
        else:
            raise ValueError("unsupported_api")
    elif "kokkai.ndl.go.jp/api/meeting" in url:
        rows=payload.get("meetingRecord") or []
        total=payload.get("numberOfRecords")
        returned=payload.get("numberOfReturn")
        if type(total) is not int or type(returned) is not int or returned!=len(rows) or total<returned:
            raise ValueError("index_layout_changed")
        if not rows:
            if total!=0 or payload.get("nextRecordPosition"):raise ValueError("index_layout_changed")
            # Empty publication corpus is not absence of sittings. The
            # December 23 publisher bulletin independently proved this gap.
            stamp=parse_qs(urlsplit(url).query).get("from",[""])[0] or until
            yield "scope_gap",url,"No published NDL transcripts in window; verify independent House/Senate sitting records",stamp,""
        seen=set()
        for meeting in rows:
            speeches=meeting.get("speechRecord")
            if not isinstance(speeches,list) or not speeches:raise ValueError("missing_speech_records")
            for speech in speeches:
                if speech["speechID"] in seen:raise ValueError("index_layout_changed")
                seen.add(speech["speechID"])
                title=f"{meeting.get('nameOfHouse') or ''} · {meeting['nameOfMeeting']} · {speech.get('speaker') or ''}"
                yield "body",speech["speechURL"],title,meeting["date"],(
                    f"{speech.get('speaker') or ''} {speech.get('speakerPosition') or ''} {speech.get('speakerGroup') or ''}\n{speech['speech']}")
        if payload.get("nextRecordPosition"):
            yield "page", url.split("&startRecord=")[0] + "&startRecord=" + str(payload["nextRecordPosition"]), "", "", ""
    elif "hansard-api.parliament.uk/search/" in url:
        for item in payload["Results"]:
            link = "https://hansard-api.parliament.uk/debates/debate/" + item["DebateSectionExtId"] + ".json"
            yield "doc", link, item["Title"], item["SittingDate"], ""
        link = next_uk(url, payload["Results"], payload["TotalResultCount"])
        if link:
            yield "page", link, "", "", ""
    elif "hansard-api.parliament.uk/debates/" in url:
        info = payload["Overview"]
        for turn in payload["Items"]:
            content = BeautifulSoup(turn.get("Value") or "", "html.parser").get_text(" ",strip=True)
            if content:
                yield "body", url + "#" + str(turn["ItemId"]), info["Title"], info["Date"], (
                    (turn.get("AttributedTo") or "") + "\n" + content)
    elif "bills-api.parliament.uk/" in url:
        for row in payload["items"]:
            link = "https://bills.parliament.uk/bills/" + str(row["billId"])
            yield "body", link, row["shortTitle"], row["lastUpdate"], json.dumps(row, ensure_ascii=False)
            yield "doc", link, row["shortTitle"], row["lastUpdate"], ""
        link = next_uk(url,payload["items"],payload["totalResults"])
        if link:
            yield "page", link, "", "", ""
    elif "parl.ca/legisinfo/en/bills/json" in url.lower():
        for row in payload:
            link = "https://www.parl.ca/legisinfo/en/bill/{}-{}/{}".format(
                row["ParliamentNumber"],row["SessionNumber"],row["NumberCode"])
            text = "\n".join(str(row.get(k) or "") for k in ("NumberCode","LongTitleEn","LongTitleFr",
                "SponsorPersonName","StatusName","LatestBillEventTypeName","ShortLegislativeSummary"))
            # Ignore planned sittings and preserve timestamp precision.
            cutoff = until or datetime.now(timezone.utc).date().isoformat()
            milestone = max((value for key, value in row.items()
                             if key.endswith("DateTime") and isinstance(value, str)
                             and day(value) and day(value) <= cutoff), default="")
            yield "body", link, row["LongTitle"], milestone, text
            yield "doc", link, row["LongTitle"], milestone, ""
    elif "federalregister.gov/api/v1/documents" in url:
        if payload["results"] == [] and payload.get("count") == 0:
            yield "empty", url, "", "", ""
        for row in payload["results"]:
            link = row["html_url"]
            yield "body", link, row["title"], row["publication_date"], row["title"] + "\n" + (row.get("abstract") or "")
            yield "doc", row.get("pdf_url") or link, row["title"], row["publication_date"], ""
        if payload.get("next_page_url"):
            yield "page",payload["next_page_url"],"","",""
    elif "dadosabertos.camara.leg.br" in url:
        for item in payload["dados"]:
            if "/proposicoes" in url:
                link = "https://www.camara.leg.br/propostas-legislativas/" + str(item["id"])
                title = f"{item['siglaTipo']} {item['numero']}/{item['ano']}"
                stamp = item["dataApresentacao"]
                yield "body",link,title,stamp,title + "\n" + (item.get("ementa") or "")
            else:
                link = item.get("urlRegistro") or "https://www.camara.leg.br/evento-legislativo/" + str(item["id"])
                title, stamp = item.get("descricao",""), item.get("dataHoraInicio","")
            yield "doc",link,title,stamp,""
        for link in payload["links"]:
            if link["rel"] == "next":
                yield "page",link["href"],"","",""
    else:
        raise ValueError("unsupported_api")



def publication_time(container):
    """Avoid mistaking a response deadline or a linked story for a publication date."""
    if container is None:
        return ""
    stamp = container.select_one('time[itemprop="dateModified"], time.updated, time.last-updated')
    if not stamp:
        stamp = container.select_one('time[itemprop="datePublished"], time[pubdate], time.published')
    if not stamp:
        times = container.select("time[datetime]")
        if len(times) != 1:
            return ""
        stamp = times[0]
        label = " ".join(stamp.get("class", [])) + " " + stamp.parent.get_text(" ", strip=True)
        if re.search(r"deadline|clos(?:es|ing)|respond by|due by|expires|sitting date", label, re.I):
            return ""
    return stamp.get("datetime", "")



def thai_date(text):
    """Only full, labelled Thai Buddhist calendar dates. Never assume a document year."""
    months = "มกราคม กุมภาพันธ์ มีนาคม เมษายน พฤษภาคม มิถุนายน กรกฎาคม สิงหาคม กันยายน ตุลาคม พฤศจิกายน ธันวาคม".split()
    m = re.search(r"(\d{1,2})(?:/|\s+)(\d{1,2}|[ก-๎]+)(?:/|\s+)(\d{4})(?!\d)", text)
    if not m:
        return ""
    try:
        month = months.index(m[2]) + 1 if m[2] in months else int(m[2])
        year = int(m[3])
        return datetime(year - 543, month, int(m[1])).date().isoformat() if 2500 <= year < 2600 else ""
    except ValueError:
        return ""


def etda_card_date(text):
    """ETDA explicitly abbreviates Buddhist era dates (e.g. 22 ธ.ค. 69)."""
    months = ("ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
              "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.")
    m = re.fullmatch(r"(\d{1,2})\s+(\S+)\s+(\d{2})", text.strip())
    if not m or m[2] not in months:
        return ""
    try:
        return datetime(2500 + int(m[3]) - 543, months.index(m[2]) + 1, int(m[1])).date().isoformat()
    except ValueError:
        return ""


def ministry_date(text):
    """B.S. 2082–83 subset. Verified against https://dor.gov.np/index.php/mabhpd/calendar/ad
    for Mar 2026 through Feb 2027. Never extrapolate to another year or month.
    """
    periods = {
        "बैशाख": (1, 31, "2026-04-14"), "जेठ": (1, 31, "2026-05-15"),
        "असार": (1, 32, "2026-06-15"), "साउन": (1, 31, "2026-07-17"), "भदौ": (1, 31, "2026-08-17"),
        "असोज": (1, 31, "2026-09-17"), "कार्तिक": (1, 30, "2026-10-18"),
        "मंसिर": (1, 29, "2026-11-17"), "पुष": (1, 30, "2026-12-16"),
        "माघ": (1, 29, "2027-01-15"), "फागुन": (1, 16, "2027-02-13")
    }
    text = text.replace("आश्विन","असोज").replace("भाद्र","भदौ").replace("श्रावण","साउन")
    match = re.fullmatch(r"(\d{1,2})\s+(\S+?),?\s+(\d{4})", text.strip())
    if match and int(match[3]) == 2082:
        periods = {"फागुन": (17,30,"2026-03-01"), "चैत": (1,30,"2026-03-15")}
    if not match or int(match[3]) not in (2082,2083) or match[2] not in periods:
        return ""
    from datetime import date, timedelta
    first, last, anchor = periods[match[2]]
    n = int(match[1])
    return (date.fromisoformat(anchor) + timedelta(days=n-first)).isoformat() if first <= n <= last else ""


def ministry_attachment(soup):
    """Return an evidence lead only. Require separate host policy check before retrieval."""
    for script in soup.select("script:not([src])"):
        match = re.search(r"""\bvar\s+pdf\s*=\s*['"](https://giwmscdnone\.gov\.np/media/pdf_upload/[a-zA-Z0-9_%.-]+\.pdf)['"]""", script.get_text())
        if match and not re.search(r"%(?:2f|5c|2e|00)",match[1],re.I):
            return match[1]
    return ""


def senate_committee(url, soup):
    """Read only validated literal story links. Do not run click/analytics handlers."""
    parsed = urlsplit(url)
    fragment = "/news_module/loaddata/42/419/1"
    first = parsed.path.rstrip("/") == "/view/419/commission-news/TH-TH"
    page = "1" if first else parse_qs(parsed.query).get("page42", [""])[0]
    if not page.isdecimal() or int(page) < 1:
        raise ValueError("index_layout_changed")
    items = {}
    listing = soup.select_one("#myDataContent42") if first else soup
    if listing:
        for row in listing.select("li.list-news"):
            a = row.select_one("a[onclick]")
            field = row.select_one("p .fa-calendar")
            if not a:
                continue
            m = re.match(r"^(?:javascript:)?addclick_new\('(https://www\.senate\.go\.th/view/419/news-details/(?:[ก-๎]+/)?([0-9]+)/TH-TH)','\2',", a["onclick"])
            if m:
                items[m[2]] = ("doc", m[1], a.get_text(" ",strip=True),
                               thai_date(field.parent.get_text(" ",strip=True)) if field else "", "")
    if not items:
        raise ValueError("index_layout_changed")
    upcoming = str(int(page)+1)
    if any(parse_qs(urlsplit(a["href"]).query) == {"page42":[upcoming]}
           for a in soup.select('a[href*="page42="]')):
        link = urljoin(url, fragment + "?catid=2&page42=" + upcoming)
        items["next"] = ("page",link,"","","")
    return list(items.values())


def digital_parliament(url, soup, next_page=None):
    """Explicit month groups only. A bill registration cannot date subsequent amendments."""
    rows = {}
    base = "https://digital.parliament.gov.np"
    bills = urlsplit(url).path.rstrip("/") == "/bills"
    prefix = base + ("/bills/" if bills else "/baithak-detail/")
    period = ""
    for node in soup.select("a.bills-demo-card[href]" if bills else ".cal-sep-v2, a.cal-row-v2[href]"):
        if node.name != "a":
            period = node.get_text(" ",strip=True)
            continue
        link = urljoin(base,node["href"])
        if not link.startswith(prefix) or not re.fullmatch("[0-9a-f-]{36}",link[len(prefix):]):
            continue
        title = node.select_one(".bills-demo-card-title" if bills else ".cal-row-v2__name")
        field = node.select_one(".cal-row-v2__badge-day")
        stamp = ministry_date(field.get_text(strip=True)+" "+period) if field else ""
        rows[link] = ("doc",link,(title or node).get_text(" ",strip=True),stamp,"")
    if not rows:
        raise ValueError("index_layout_changed")
    button = soup.select_one("#baithakLoadMoreBtn[data-next-page]")
    if button:
        next_page = int(button["data-next-page"])
    if next_page is not None:
        page = int(parse_qs(urlsplit(url).query).get("page",["1"])[0])
        if next_page != page + 1:
            raise ValueError("index_layout_changed")
        link = base + "/portal/baithak-meetings?page=" + str(next_page)
        rows[link] = ("page",link,"","","")
    return list(rows.values())


def regional_index(url, soup, since):
    """Explicit listing layouts. Never promote navigation or response deadlines to events."""
    parsed = urlsplit(url)
    host, path = parsed.hostname, parsed.path.rstrip("/")
    rows = {}
    def record(anchor, title, stamp=""):
        if not anchor:
            return
        link = urljoin(url, anchor["href"].strip())
        target = urlsplit(link)
        if target.scheme == "https" and target.hostname == host and link != url:
            rows[link] = ("doc", link, title, stamp, "")

    paginate = False
    if host == "digital.parliament.gov.np" and path in ("/baithak","/bills"):
        return digital_parliament(url,soup)
    if host == "nta.gov.np" and path in ("/page/consultations", "/page/directives", "/page/acts", "/page/regulation"):
        for tr in soup.select("tr"):
            cells = [cell.get_text(" ", strip=True) for cell in tr.select("td")]
            consult = path.endswith("consultations")
            if len(cells) < (6 if consult else 4):
                continue
            # Fiscal year, consultation deadline and directive enforcement are not publication dates.
            stamp = day(cells[3]) if consult and re.fullmatch(r"20[0-9]{2}-[0-9]{2}-[0-9]{2}", cells[3]) else ""
            record(tr.select_one('a[href]'), cells[2 if consult else 1], stamp)
    elif host in ("moic.gov.np","mocit.gov.np") and path in ("/category/239","/category/240","/category/243","/category/242"):
        # Scope to the category itself. Related cards can recur on every page.
        paginate = True
        for tr in soup.select("tr"):
            cells = tr.select("td")
            if len(cells) >= 2:
                record(tr.select_one('a[href*="/content/"]'), cells[1].get_text(" ",strip=True))
        if not rows and path != "/category/239":
            for card in soup.select(".grid__card"):
                if card.find_parent(class_="detail__related-news"):
                    continue
                a = card.select_one('.card__title a[href*="/content/"]')
                stamp = card.select_one(".post__meta .post__date")
                if a:
                    record(a, a.get_text(" ",strip=True), ministry_date(stamp.get_text(" ",strip=True)) if stamp else "")
    elif host in ("www.mdes.go.th","mdes.go.th") and path in ("/news/119","/news/3"):
        paginate = True
        for card in soup.select(".card-news"):
            a = card.select_one('.card-title-news a[href*="/news/detail/"]')
            date = card.select_one(".date-news")
            if a:
                record(a, a.get_text(" ",strip=True), thai_date(date.get_text(strip=True)) if date else "")
    elif host == "www.etda.or.th" and path in ("/th/newsevents/pr-news/Digital-Platform-Services.aspx", "/th/newsevents/pr-news/Digital-ID.aspx"):
        paginate = True
        for card in soup.select(".box-article-des2f"):
            a = card.select_one(".title2f a[href]")
            stamp = card.select_one("ul.list-inline > li") or card.parent.select_one("ul.list-inline > li")
            if a and "/pr-news/" in urlsplit(urljoin(url,a["href"])).path:
                record(a, a.get_text(" ",strip=True), etda_card_date(stamp.get_text(" ",strip=True)) if stamp else "")
    elif host in ("www.mdes.go.th","mdes.go.th") and path == "/law":
        # Actual statutory consultation panel; notices may have no listing date. Fetch the primary PDF.
        panel = soup.select_one("#panel-118 .act5")
        if not panel:
            raise ValueError("index_layout_changed")
        for a in panel.select('a[href*="/law/detail/"]'):
            record(a,a.get_text(" ",strip=True))
    elif host == "www.parliament.go.th" and path == "/section77":
        for a in soup.select('a[href*="survey_detail.php?id="]'):
            title = a.select_one("h1")
            text = a.get_text(" ",strip=True)
            # Start is a dated consultation development. Closing date must never re-date it.
            opening = re.search(r"รับฟังตั้งแต่\s*วันที่\s*(.*?)\s*ถึงวันที่",text)
            record(a, title.get_text(" ",strip=True) if title else text, thai_date(opening[1]) if opening else "")
    elif host=="www.parliament.go.th" and path.startswith("/view/") and soup.select_one(".tabnewsdata .imageload"):
        raise ValueError("javascript_required")
    elif host == "www.senate.go.th" and path in ("/view/419/commission-news/TH-TH", "/news_module/loaddata/42/419/1"):
        return senate_committee(url, soup)
    elif host=="www.senate.go.th" and path.startswith("/view/419/") and soup.select_one("#loading, .contentnews"):
        raise ValueError("javascript_required")
    else:
        return None
    if not rows:
        raise ValueError("index_layout_changed")
    if paginate:
        page = parse_qs(parsed.query).get("page", ["1"])[0]
        # Stop only a descending dated index entirely before the window.
        old = since and all(r[3] and r[3] < since for r in rows.values())
        for a in soup.select('a[href*="page="]'):
            link = urljoin(url,a["href"].strip())
            target = urlsplit(link)
            if not old and page.isdecimal() and target.scheme=="https" and target.netloc==parsed.netloc and target.path==parsed.path and parse_qs(target.query)=={"page":[str(int(page)+1)]}:
                rows[link] = ("page",link,"","","")
                break
    return list(rows.values())


def official_index(url, soup, since):
    """Return None for ordinary pages. Fail closed if an expected layout changes."""
    host, path = urlsplit(url).hostname, urlsplit(url).path.rstrip("/")
    rows = []
    if host in {"ncpcr.gov.in", "www.ncpcr.gov.in"} and path in {
            "/public/guidelines", "/public/whats-new"}:
        for row in soup.select("tr"):
            anchor = row.select_one("a[href]")
            if not anchor:
                continue
            link = urljoin(url, anchor["href"])
            if urlsplit(link).hostname not in {"ncpcr.gov.in", "www.ncpcr.gov.in"}:
                continue
            fields = [x.get_text(" ", strip=True) for x in row.select("td, a span")]
            raw = next((x for x in fields if re.fullmatch(r"\d\d-\d\d-(?:20)?\d\d", x)), "")
            stamp = ""
            if raw:
                d, m, y = raw.split("-")
                stamp = day(f"{'20' + y if len(y) == 2 else y}-{m}-{d}")
            title = (anchor.select_one("span") or anchor).get_text(" ", strip=True)
            rows.append(("doc", link, title, stamp, ""))
    elif host == "apps.legislature.ky.gov" and path == "/publicservices/pio/release.html":
        for post in soup.select(".blog-post"):
            heading = post.select_one(".blog-post-title")
            if not heading or heading.select_one("a[href='OlderRelease.html']"):
                continue
            stamp = post.select_one(".blog-post-meta")
            iso = stamp.select_one("time[datetime]") if stamp else None
            published = iso["datetime"] if iso else day(stamp.get_text(strip=True) if stamp else "")
            bookmark = post.select_one("a[id], a[name]")
            link = url + "#" + (bookmark.get("id") or bookmark["name"]) if bookmark else url
            rows.append(("body", link, heading.get_text(strip=True),
                         published, post.get_text("\n", strip=True)))
    elif host == "www.doj.state.or.us" and path.startswith("/media/news-media-releases"):
        for post in soup.select(".results-item"):
            anchor = post.select_one("h3 a[href]")
            meta = post.select_one(".posted-in")
            match = meta and re.search(r" on ([A-Za-z]+ \d{1,2}, \d{4})$", meta.get_text(" ", strip=True))
            if anchor and urlsplit(urljoin(url, anchor["href"])).hostname == host:
                rows.append(("doc", urljoin(url, anchor["href"]), anchor.get_text(" ", strip=True),
                             day(match[1]) if match else "", ""))
        # The releases are newest first. Continue through the boundary page.
        if rows and (not since or any(not r[3] or r[3] >= since for r in rows)):
            for a in soup.select('a[href*="sf_paged="]'):
                link = urljoin(url, a["href"])
                if urlsplit(link).hostname == host and "Prior News" in a.get_text():
                    rows.append(("page", link, "", "", ""))
    elif host == "www.ofcom.org.uk" and path == "/consultations-and-statements":
        for anchor in soup.select(".search-results-block a[href]"):
            title = anchor.select_one(".info-card-header")
            link = urljoin(url, anchor["href"])
            if not title or urlsplit(link).hostname != host:
                continue
            dates = re.findall(r"(?:Published|Last updated):\s*(\d{1,2} [A-Za-z]+ \d{4})",
                               anchor.get_text(" ", strip=True))
            rows.append(("doc", link, title.get_text(" ", strip=True), max(map(day, dates), default=""), ""))
    else:
        return None
    if not rows:
        raise ValueError("index_layout_changed")
    return rows


def depa_news(url,soup,since=None):
    """Public Thai depa cards use literal click destinations, not anchor hrefs."""
    u=urlsplit(url)
    if u.hostname not in ("depa.or.th","www.depa.or.th") or u.path.rstrip("/")!="/th/all-news/news":
        return None
    abbreviations="ม.ค. ก.พ. มี.ค. เม.ย. พ.ค. มิ.ย. ก.ค. ส.ค. ก.ย. ต.ค. พ.ย. ธ.ค.".split()
    rows=[]
    for card in soup.select(".card-block[onclick]"):
        link=re.fullmatch(r"window\.location\.href=['\"](https://(?:www\.)?depa\.or\.th/th/article-view/\d{8}_\d+)['\"];?",card.get("onclick","").strip())
        title=card.select_one(".card-content")
        icon=card.select_one('img[alt="icon calendar"]')
        if not link or not title or not icon:
            raise ValueError("index_layout_changed")
        date=re.fullmatch(r"(\d{1,2})\s+(\S+)\s+(\d{4})",icon.parent.get_text(" ",strip=True))
        if not date or date[2] not in abbreviations:
            stamp=""
        else:
            try:
                year=int(date[3])
                if 2500<=year<2600:
                    year-=543
                stamp=datetime(year,abbreviations.index(date[2])+1,int(date[1])).date().isoformat() if 2000<=year<2100 else ""
            except ValueError:
                stamp=""
        rows.append(("doc",link[1],title.get_text(" ",strip=True),stamp,""))
    if not rows:
        raise ValueError("index_layout_changed")
    # The visible first page is not proof of completeness. If it has not
    # crossed the cutoff and old-page controls are not enumerated, retain a
    # visible audit gap instead of a false complete result.
    if since and not any(x[3] and x[3]<since for x in rows):
        rows.append(("undated",url,"Additional news pages not verified","",""))
    return rows


def contentforum_consultations(url, soup):
    """CMCF consultation paper and report have different publication semantics.

    The opening date is stated by the consultation organiser. Never transfer
    that date to the later feedback report, or infer a day from an upload path.
    """
    parts = urlsplit(url)
    if parts.hostname not in ("contentforum.my", "www.contentforum.my") or parts.path.rstrip("/") not in ("/content-code", "/resource-hub"):
        return None
    rows = []
    for heading in soup.find_all("h2"):
        title = heading.get_text(" ", strip=True)
        if not re.search(r"Public (?:Consultation|Review):", title, re.I):
            continue
        wrapper = heading.parent
        period = next((n.get_text(" ", strip=True) for n in wrapper.find_all(["h3","p"])
                       if re.search(r"Public (?:consultation|review) period:",n.get_text(" ", strip=True),re.I)), "")
        match = re.search(r"period:\s*(\d{1,2}\s+[A-Za-z]+(?:\s+\d{4})?)\s*[–—-]\s*(\d{1,2}\s+[A-Za-z]+\s+\d{4})",period,re.I)
        opened = closed = ""
        if match:
            left,right=match.groups()
            explicit = bool(re.search(r"\d{4}$",left))
            opened=day(left if explicit else left+" "+right[-4:])
            closed=day(right)
            # Cross-year start without an explicit year is ambiguous; do not invent it.
            if opened and closed and opened>closed:
                opened=""
        for anchor in wrapper.select("a[href]"):
            label=anchor.get_text(" ",strip=True)
            link=urldefrag(urljoin(url,anchor["href"]))[0]
            dest=urlsplit(link)
            if dest.scheme != "https" or dest.hostname not in ("contentforum.my","www.contentforum.my"):
                continue
            if not dest.path.lower().endswith(".pdf"):
                continue
            if re.search(r"Public (?:Consultation|Review) Paper",label,re.I):
                desc=title + (f" · consultation opens {opened}, closes {closed}" if opened and closed else " · dates unresolved")
                rows.append(("doc",link,desc,opened,""))
            elif re.search(r"Public Consultation Report",label,re.I):
                # Retrieve and verify report date independently; its opening/closing dates refer to the earlier process.
                rows.append(("doc",link,title+" · feedback report (publication date unverified)","",""))
    # Final codes and guidance are image-only links on the official index;
    # the resource hub has additional report PDFs. A filename or upload month
    # is discovery evidence, never an asserted publication date.
    seen={row[1] for row in rows}
    for anchor in soup.select("a[href]"):
        link=urldefrag(urljoin(url,anchor["href"]))[0]
        dest=urlsplit(link)
        if (link in seen or dest.scheme!="https" or dest.hostname not in ("contentforum.my","www.contentforum.my")
            or not dest.path.startswith("/wp-content/uploads/") or not dest.path.lower().endswith(".pdf")):
            continue
        label=anchor.get_text(" ",strip=True)
        if not label or label.lower() in ("download here","english","bahasa melayu","mandarin"):
            label=dest.path.rsplit("/",1)[-1].removesuffix(".pdf").replace("-"," ").replace("_"," ")
        rows.append(("doc",link,label+" · publication date unverified","",""))
        seen.add(link)
    if not rows:
        raise ValueError("index_layout_changed")
    return rows


def contentforum_pdf_date(url, body):
    """Read an explicit signed/registered or release date on final covers only."""
    parts=urlsplit(url)
    if parts.hostname not in ("contentforum.my","www.contentforum.my"):
        return "", ""
    header=body[:1800]
    name=parts.path.rsplit("/",1)[-1]
    if re.fullmatch(r"Content-Code-[0-9]+(?:st|nd|rd|th)-Edition[.]pdf",name,re.I):
        found=re.search(r"Registered on\s+(\d{1,2}\s+[A-Za-z]+\s+20\d{2})",header,re.I)
        if found:
            return "Content Code · registered "+found[1],day(found[1])
    if re.fullmatch(r"(?:Influencer-Guidelines|[0-9]+(?:st|nd|rd|th)-Edition-OCC-Guidelines)[.]pdf",name,re.I):
        found=re.search(r"Release date\s*:\s*(\d{1,2}\s+[A-Za-z]+\s+20\d{2})",header,re.I)
        if found:
            return ("Online Curated Content Guidelines" if "OCC" in name.upper() else "Influencer Guidelines")+" · released "+found[1],day(found[1])
    return "", ""


def feed_publication(value):
    """Normalize explicitly formatted RFC 822/2822 dates, including 2-digit
    years used by the Canadian OPC feed. Preserve offset and never assume one."""
    value=str(value or "").strip()
    if re.fullmatch(r"(?:[A-Za-z]{3},\s*)?\d{1,2}\s+[A-Za-z]{3}\s+(?:\d{2}|\d{4})\s+\d{2}:\d{2}(?::\d{2})?\s+(?:[+-]\d{4}|UT|UTC|GMT|EST|EDT|CST|CDT|MST|MDT|PST|PDT)",value,re.I):
        try:
            stamp=parsedate_to_datetime(value)
            if stamp.tzinfo is not None:
                return stamp.isoformat()
        except (ValueError,TypeError,OverflowError):
            return ""
    return value


def parse_page(url, data, mime, source, detail=False, until=None, *, since=None, listing_title="", listing_published=""):
    from .kh_trc import response as trc_response
    trc = trc_response(source.url,url,data,detail,since,until,listing_published)
    if trc is not None:
        if mime != "text/html":raise ValueError("public_endpoint_unverified")
        yield from trc
        return
    from .id_formation import parse as formation_parse
    formation = formation_parse(source.url,url,data,since)
    if formation is not None:
        if detail or mime != "text/html":raise ValueError("public_endpoint_unverified")
        yield from formation
        return
    from .public_endpoints import endpoint_for_url
    endpoint=endpoint_for_url(url)
    if endpoint is not None:
        if (source.url!=endpoint.url or source.market!=endpoint.market or detail
                or mime!="application/json"):
            raise ValueError("public_endpoint_unverified")
        from .kh_pru import rows as pru_rows
        yield from pru_rows(url,data)
        return
    if source.market=="ph":
        from .ph_quezon import rows as quezon_rows, attachment as quezon_attachment
        quezon=quezon_rows(url,data,since,until)
        if quezon is not None:
            yield from quezon
            return
        if quezon_attachment(url) and detail:
            if not data.startswith(b"%PDF") or not listing_published:
                raise ValueError("index_layout_changed")
            body=pdf_text(data,source.market)
            yield "body",url,listing_title,listing_published,("[Regional education repository posting date, not signing or commencement date: "+listing_published+"]\n"+body)
            return
    if data.startswith(b"\x1f\x8b"):
        import gzip
        with gzip.GzipFile(fileobj=io.BytesIO(data)) as stream:
            data=stream.read(24_000_001)
        if len(data)>24_000_000:
            raise ValueError("large_file")
    if source.market in {"tr", "pk"}:
        from .tr_pk_native import response as tr_pk_response
        native = tr_pk_response(url,data,source,detail,listing_title,listing_published,pdf_text,since)
        if native is not None:
            yield from native
            return
    if source.market=="jp":
        from .jp_native_regulators import response as native_jp_response
        native_jp = native_jp_response(url,data,source,detail,listing_title,listing_published,pdf_text,since)
        if native_jp is not None:
            yield from native_jp
            return
    if source.market=="us" and urlsplit(url).hostname=="www.ftc.gov" and not data.startswith(b"%PDF"):
        from .ftc_native import listing as ftc_listing, detail as ftc_detail
        ftc_soup=BeautifulSoup(data,"html.parser")
        ftc_rows=ftc_listing(url,ftc_soup)
        if ftc_rows is None:ftc_rows=ftc_detail(url,ftc_soup,listing_published)
        if ftc_rows is not None:
            yield from ftc_rows
            return
    if source.market=="my":
        from .my_written_answers import response as my_written_response
        my_written = my_written_response(url,data,source,detail,listing_title,since,until)
        if my_written is not None:
            yield from my_written
            return
        from .my_kpwkm import response as kpwkm_response
        kpwkm=kpwkm_response(url,data,source,detail,listing_title,listing_published,pdf_text,since,until)
        if kpwkm is not None:
            yield from kpwkm
            return
        from .my_agc_onsa import response as my_onsa_response
        my_onsa=my_onsa_response(url,data,source,detail,listing_title,listing_published,pdf_text,since,until)
        if my_onsa is not None:
            yield from my_onsa
            return
    if source.market=="br":
        from .br_legal_catalogue import response as br_legal_response
        br_legal=br_legal_response(url,data,source,since,until,listing_title,listing_published)
        if br_legal is not None:
            yield from br_legal
            return
        from .br_speech_archive import response as br_plenary_response
        br_plenary=br_plenary_response(url,data,source,listing_title,listing_published)
        if br_plenary is not None:
            yield from br_plenary
            return
    from .india_sansad_library import is_source as sansad_library_source
    if source.market=="in" and sansad_library_source(source.url):
        from .india_sansad_library import response as sansad_library_response
        sansad_library=sansad_library_response(url,data,since,until,listing_title,listing_published)
        if sansad_library is not None:
            yield from sansad_library
            return
    from .uk_committees import response as uk_committee_response
    uk_committee=uk_committee_response(url,data,since,until,listing_title,listing_published)
    if uk_committee is not None:
        yield from uk_committee
        return
    from .western_native import response as western_response
    western=western_response(url,data,since,until)
    if western is not None:
        yield from western
        return
    if source.market=="tr" and not data.startswith(b"%PDF") and mime!="application/pdf":
        from .tr_parliament import index as tr_index, detail as tr_detail
        tr_soup=BeautifulSoup(data,"html.parser")
        tr_records=tr_detail(url,tr_soup,listing_title,listing_published)
        if tr_records is None:tr_records=tr_index(url,tr_soup,since,until)
        if tr_records is not None:
            yield from tr_records
            return
    if source.market=="ae" and urlsplit(url).hostname=="www.mfnca.gov.ae":
        from .ae_fnc import detail as fnc_detail, listing as fnc_listing
        fnc = fnc_detail(url, BeautifulSoup(data, "html.parser"), listing_published) if detail else fnc_listing(url,data,since,until)
        if fnc is not None:
            yield from fnc
            return
    if source.market=="ae" and source.kind=="news" and urlsplit(url).hostname=="www.emaratalyoum.com":
        from .ae_media import listing as news_listing, detail as news_detail
        report = news_detail(url, BeautifulSoup(data, "html.parser")) if detail else news_listing(url, data, since, until)
        if report is not None:
            yield from report
            return
    if source.market=="th" and urlsplit(url).hostname=="www.obec.go.th":
        from .th_obec import parse as obec_parse
        obec=obec_parse(url,BeautifulSoup(data,"html.parser"),detail,listing_published)
        if obec is not None:
            yield from obec
            return
    if source.market=="th" and urlsplit(url).hostname=="www.tpchannel.org":
        from .th_house import tp_news
        parliamentary_news=tp_news(url,BeautifulSoup(data,"html.parser"),detail,listing_published)
        if parliamentary_news is not None:
            yield from parliamentary_news
            return
    if source.market=="np" and urlsplit(url).hostname=="risingnepaldaily.com":
        from .np_public_news import detail as rising_detail, listing as rising_listing
        newspaper=BeautifulSoup(data,"html.parser")
        rising=rising_detail(url,newspaper,listing_published) if detail else rising_listing(url,newspaper,since)
        if rising is not None:
            yield from rising
            return
    from .executive_releases import th_prd_response
    th_prd=th_prd_response(url,data,since,until)
    if th_prd is not None:
        yield from th_prd
        return
    if source.market == 'kh':
        from .kh_assembly import listing as kh_assembly_list, detail as kh_assembly_detail
        kh = kh_assembly_detail(url, BeautifulSoup(data,'html.parser'),listing_published,listing_title) if detail else kh_assembly_list(url,data,since,until)
        if kh is not None:
            yield from kh
            return
    from .np_government_portal import SEED as np_portal_seed, feed as np_portal_feed, pdf_body as np_portal_pdf
    if source.market == "np" and source.url == np_portal_seed:
        if detail:
            yield from np_portal_pdf(url, data, listing_title, listing_published, pdf_text)
        else:
            out = np_portal_feed(url, data, since, until)
            if out is None:
                raise ValueError("index_layout_changed")
            yield from out
        return
    from .priority_alternatives import parse_th,parse_np,parse_la
    extra=(parse_th(url,data,since,until) if source.market=="th" else parse_np(url,data) if source.market=="np" else parse_la(url,data,since,until) if source.market=="la" else None)
    if extra is not None:
        yield from extra
        return
    from .au_hansard import response as au_hansard_response
    au_hansard=au_hansard_response(url,data,since,until) if source.market=="au" else None
    if au_hansard is not None:
        # Apply exact archive discovery date boundaries.
        yield from au_hansard
        return
    from .np_sports_rules import SEED as np_sports_seed, listing as np_sports_listing
    if source.market == "np" and source.url == np_sports_seed:
        if detail:
            raise ValueError("missing_original_document")
        yield from np_sports_listing(url,data,since)
        return
    from .np_government_cms import response as np_cms_response
    if source.market == "np":
        np_cms = np_cms_response(url,data,source,detail,since,until,listing_title,listing_published,pdf_text)
        if np_cms is not None:
            yield from np_cms
            return
    from .np_notices import source as np_notice_source, listing as np_notice_list, detail as np_notice_detail, pdf_body as np_notice_pdf
    if source.market == "np" and np_notice_source(source.url):
        if detail and data.startswith(b"%PDF"):
            yield from np_notice_pdf(url, pdf_text(data, source.market), listing_published, listing_title)
            return
        soup = BeautifulSoup(data, "html.parser")
        out = np_notice_detail(url, soup, listing_published, listing_title) if detail else np_notice_list(url, soup, since, until)
        if out is None:
            raise ValueError("index_layout_changed")
        yield from out
        return
    from .np_verbatims import catalogue as verbatim_catalogue, key as verbatim_key, attachment as verbatim_attachment
    from .np_bills import SEED as np_bill_seed, index as np_bill_index, detail as np_bill_detail, pdf as np_bill_pdf, attachment as np_bill_attachment
    if source.market == "np" and source.url == np_bill_seed:
        if url == np_bill_seed and not detail:
            yield from np_bill_index(data)
        elif np_bill_attachment(url):
            yield from np_bill_pdf(url, data, listing_published, listing_title, pdf_text)
        else:
            rows = np_bill_detail(url, data)
            if rows is None:
                raise ValueError("index_layout_changed")
            yield from rows
        return
    if source.market == "np" and verbatim_key(source.url):
        if not detail:
            rows = verbatim_catalogue(url, data, since, until)
            if rows is None:
                raise ValueError("index_layout_changed")
            yield from rows
            return
        if not verbatim_attachment(url) or not data.startswith(b"%PDF"):
            raise ValueError("index_layout_changed")
        if not listing_title or not listing_published:
            raise ValueError("missing_publication_date")
        yield "body", url, listing_title, listing_published, pdf_text(data, source.market)
        return
    from .np_parliament import catalogue as np_catalogue
    np_list=np_catalogue(url,data)
    if np_list is not None:
        yield from np_list
        return
    from .us_crec_daily import applicable as crec_api,response as crec_response
    if crec_api(url):
        yield from crec_response(url,data,since,until)
        return
    from .uk_hansard_daily import applicable as uk_daily_api,response as uk_daily_response
    if uk_daily_api(url):
        yield from uk_daily_response(url,data,since,until)
        return
    from .sg_hansard import response as sg_response
    sg=sg_response(url,data)
    if sg is not None:
        yield from sg
        return
    from .eu_cellar import parse as cellar_parse, SEED as cellar_seed
    if source.url == cellar_seed:
        cellar = cellar_parse(url,data,since,until,listing_title,listing_published)
        if cellar is None:raise ValueError("index_layout_changed")
        yield from cellar
        return
    from .au_ahrc import parse as ahrc_parse, SEED as ahrc_seed
    if source.url == ahrc_seed:
        ahrc = ahrc_parse(url, data, listing_title, listing_published, since)
        if ahrc is None: raise ValueError("index_layout_changed")
        yield from ahrc
        return
    from .us_hhs_fcc import HHS_SEED, FCC_SEED, hhs_rows, fcc_rows
    if source.url == HHS_SEED:
        rows = hhs_rows(url, data, since, until, listing_title, listing_published)
        if rows is None: raise ValueError("index_layout_changed")
        yield from rows
        return
    if source.url == FCC_SEED:
        rows = fcc_rows(url, data, since, until)
        if rows is None: raise ValueError("index_layout_changed")
        yield from rows
        return
    from .us_fr_issues import rows as fr_rows, SEED as fr_seed
    if source.url == fr_seed:
        fr = fr_rows(url, data, since, until, listing_published)
        if fr is None: raise ValueError("index_layout_changed")
        yield from fr
        return
    from .us_crpt import rows as crpt_rows, SEED as crpt_seed
    if source.url == crpt_seed:
        crpt = crpt_rows(url, data, since, until, listing_title, listing_published)
        if crpt is None: raise ValueError("index_layout_changed")
        yield from crpt
        return
    from .us_judiciary import parse as judiciary_parse, SEEDS as judiciary_seeds
    if source.url in judiciary_seeds:
        judiciary = judiciary_parse(url, data, since, listing_published)
        if judiciary is None: raise ValueError("index_layout_changed")
        yield from judiciary
        return
    from .ec_leadership_index import parse as ec_leadership_parse, SEEDS as ec_leadership_seeds
    if source.url in ec_leadership_seeds:
        result = ec_leadership_parse(url, data, since, until)
        if result is None: raise ValueError("index_layout_changed")
        yield from result
        return
    from .id_jdih import parse as jdih_parse, HOME as jdih_home, valid_detail as jdih_detail
    if source.url == jdih_home or jdih_detail(url):
        result = jdih_parse(jdih_home, url, data, since, until)
        if result is None: raise ValueError("index_layout_changed")
        yield from result
        return
    from .ec_dsa_policy import parse as ec_policy_parse, SEEDS as ec_policy_seeds
    if source.url in ec_policy_seeds:
        ec_policy = ec_policy_parse(source.url, url, data, since, until, listing_published)
        if ec_policy is None: raise ValueError("index_layout_changed")
        yield from ec_policy
        return
    from .ec_digital_news import parse as ec_news_parse, SEED as ec_news_seed
    if source.url == ec_news_seed:
        ec_news = ec_news_parse(url, data, since, until, listing_published)
        if ec_news is None: raise ValueError("index_layout_changed")
        yield from ec_news
        return
    from .ph_cwc import parse as cwc_parse, SEED as cwc_seed
    if source.url == cwc_seed:
        cwc = cwc_parse(url, data, listing_title, listing_published, since)
        if cwc is None: raise ValueError("index_layout_changed")
        yield from cwc
        return
    from .pk_child_sources import parse as pakistan_child_parse, SEEDS as pakistan_child_seeds
    if source.url in pakistan_child_seeds:
        pakistan_child = pakistan_child_parse(source.url, url, data, listing_published, since)
        if pakistan_child is None: raise ValueError("index_layout_changed")
        yield from pakistan_child
        return
    from .id_education import parse as education_parse, SEED as education_seed
    if source.url == education_seed:
        education = education_parse(url, data, listing_published, since)
        if education is None: raise ValueError("index_layout_changed")
        yield from education
        return
    from .mx_legal_mirror import parse as mx_mirror_parse, SEEDS as mx_mirror_seeds
    if source.url in mx_mirror_seeds:
        mx_mirror = mx_mirror_parse(url, data, until)
        if mx_mirror is None: raise ValueError("index_layout_changed")
        yield from mx_mirror
        return
    from .th_ops import parse as ops_parse, SEED as ops_seed
    if source.url == ops_seed:
        ops = ops_parse(url,data,since,until,listing_title,listing_published)
        if ops is None: raise ValueError("index_layout_changed")
        yield from ops
        return
    from .id_batang import parse as batang_parse, SEED as batang_seed
    if source.url == batang_seed:
        batang = batang_parse(url, data, since, until, listing_title, listing_published)
        if batang is None: raise ValueError("index_layout_changed")
        yield from batang
        return
    from .id_bpsdm import parse as bpsdm_parse, SEEDS as bpsdm_seeds
    if source.url in bpsdm_seeds:
        bpsdm = bpsdm_parse(url, data, listing_published, since)
        if bpsdm is None: raise ValueError("index_layout_changed")
        yield from bpsdm
        return
    if source.market == "sa":
        from .sa_gazette import listing as sa_gazette_listing, detail as sa_gazette_detail
        gazette_rows = sa_gazette_detail(url, data, listing_published) if detail else sa_gazette_listing(url, data, since, until)
        if gazette_rows is not None:
            yield from gazette_rows
            return
    if source.market == "ca":
        from .ca_house_hansard import listing as ca_house_listing, detail as ca_house_detail
        house_rows = ca_house_detail(url, data, listing_published) if detail else ca_house_listing(url, data, since, until)
        if house_rows is not None:
            yield from house_rows
            return
    from .ca_news_atom import feed as ca_news_feed, article as ca_news_article, SEEDS as ca_news_seeds
    if source.market == "ca":
        ca_feed = ca_news_feed(url, data, since, until)
        if ca_feed is not None:
            yield from ca_feed
            return
        if detail:
            ca_article = ca_news_article(url, data, listing_title if source.url in ca_news_seeds else "")
            if ca_article is not None:
                yield from ca_article
                return
            if source.url in ca_news_seeds:
                raise ValueError("index_layout_changed")
    from .eu_council_rss import rss as council_rss, document as council_document, PUBLIC as council_public
    council = council_rss(url, data, since, until)
    if council is not None:
        yield from council
        return
    if source.market == "eu" and source.url == council_public and detail:
        if not data.startswith(b"%PDF"):
            raise ValueError("index_layout_changed")
        yield from council_document(url, pdf_text(data, source.market), listing_title)
        return
    from .ep_politics import response as ep_response, recognized as ep_api, PDF_HOSTS as ep_pdf_hosts
    if ep_api(url):
        yield from ep_response(url,data,since,until)
        return
    if source.market=="eu" and ep_api(source.url) and (mime=="application/pdf" or data.startswith(b"%PDF")):
        if urlsplit(url).hostname not in ep_pdf_hosts or not listing_published or not listing_title:
            raise ValueError("index_layout_changed")
        yield "body",url,listing_title,listing_published,pdf_text(data,source.market)
        return
    from .uk_legislation import feed as uk_feed,body as uk_body
    uk=uk_body(url,data,listing_title,listing_published) if detail else uk_feed(url,data)
    if uk is not None:
        yield from uk
        return
    from .jp_sources import egov_attachment,egov_docx
    if egov_attachment(url) and data.startswith(b"PK"):
        if not listing_published:raise ValueError("missing_attachment_date")
        yield "body",url,listing_title,listing_published,egov_docx(data)
        return
    from .np_press import image_notice as press_image
    if detail and source.market=="np" and press_image(url) and mime in {"image/jpeg","image/png"}:
        # Use only the observed primary image attached to a public notice.
        # Reject missing language and empty OCR instead of treating as text.
        if not listing_published or "nep" not in ocr_languages() or "eng" not in ocr_languages():
            raise ValueError("unreadable_page")
        try:
            text=subprocess.check_output(["tesseract","stdin","stdout","-l","nep+eng"],input=data,
                                  timeout=60,stderr=subprocess.DEVNULL,env=dict(os.environ,OMP_THREAD_LIMIT="1")).decode().strip()
        except (OSError,subprocess.SubprocessError,UnicodeError):
            raise ValueError("unreadable_page") from None
        if len(text)<30:raise ValueError("unreadable_page")
        yield "body",url,listing_title,listing_published,"[OCR image] "+text
        return
    if mime == "application/pdf" or data.startswith(b"%PDF"):
        press_legacy = (urlsplit(url).hostname=="www.presscouncilnepal.gov.np" and urlsplit(url).path.endswith(("/pcn-act-2048.pdf","/Online-Suchikaran-ko-Mapdanda-2078.pdf","/Press_Council_Monitoring_Report_2083_Final.pdf")))
        from .jp_sources import question_pdf,question_stamp
        jp_question=question_pdf(url)
        body=pdf_text(data, source.market, force_ocr=True) if press_legacy else (
            pdf_text(data,source.market,vertical_jp=True) if jp_question else pdf_text(data, source.market))
        if source.market=="tr":
            from .tr_parliament import pdf_record as tr_pdf
            tr_rows=tr_pdf(url,body,listing_title,listing_published)
            if tr_rows is not None:
                yield from tr_rows
                return
        if jp_question:
            yield "body",url,listing_title,question_stamp(url,body,listing_published),body
            return
        from .sa_pk import pakistan_senate_pdf,na_question_pdf,na_debate_pdf
        pk_na=na_question_pdf(url,body,listing_title,listing_published) or na_debate_pdf(url,body,listing_title,listing_published)
        if pk_na is not None:
            yield from pk_na
            return
        pk_senate=pakistan_senate_pdf(url,body,listing_title,listing_published)
        if pk_senate is not None:
            yield from pk_senate
            return
        title, stamp=sansad_question_header(url,body)
        from .th_house import ORAL, safe_question_url, report_key, sitting_date
        if source.url==ORAL and safe_question_url(url):
            if not listing_published:raise ValueError("missing_publication_date")
            yield "body",url,listing_title,listing_published,("[Pre-filed oral question agenda; not actual oral question or government response]\n"+body)
            return
        if report_key(url):
            verified=sitting_date(body[:10000])
            if verified and listing_published and verified!=listing_published:
                raise ValueError("publication_date_conflict")
            stamp=verified or listing_published
            title=listing_title
        if source.market=="th" and urlsplit(url).hostname in {"ratchakitcha.soc.go.th","www.ratchakitcha.soc.go.th"}:
            printed=thai_gazette_native_publication(body)
            if printed and listing_published and printed!=listing_published:
                raise ValueError("publication_date_conflict")
            if printed:
                stamp=printed
                title=listing_title or title
        if not stamp:
            from .ph_sources import journal_header
            ph_title,ph_stamp=journal_header(url,body)
            if ph_stamp:
                title,stamp=ph_title,ph_stamp
        if not stamp:
            cmcf_title,cmcf_stamp=contentforum_pdf_date(url,body)
            if cmcf_stamp:
                title,stamp=cmcf_title,cmcf_stamp
        if not stamp:
            from .vn_ph import npc_pdf_header
            npc_title,npc_stamp=npc_pdf_header(url,body)
            if npc_stamp:
                title,stamp=npc_title,npc_stamp
        if not stamp:
            from .sa_pk import pakistan_debate_header
            pk_title,pk_stamp=pakistan_debate_header(url,body)
            if pk_stamp:
                title,stamp=pk_title,pk_stamp
        # MDES consultation PDFs have a separate explicit opening and closing range;
        # do not use the end date or a signature date to assign the opening.
        if not stamp and urlsplit(url).hostname in ("mdes.go.th","www.mdes.go.th") and "/law/detail/" in urlsplit(url).path:
            opened = re.search(r"ระยะเวลาการรับฟังความคิดเห็น\s*ตั้งแต่วันที่\s*(.*?)\s*ถึงวันที่",body)
            if not opened:
                # Formal draft consultation notice first-page submission instructions.
                opened = re.search(r"แสดงความคิดเห็นผ่านระบบกลางทางกฎหมาย\s+https?://(?:www[.])?law[.]go[.]th\s+ตั้งแต่วันที่\s*([\s\S]{1,80}?)\s*(?:ถึงวันที่|[-–])",body[:4500])
            if opened:
                stamp = thai_date(opened[1])
        yield "body", url, title, stamp or govinfo_publication(url), body
        return
    if "json" in mime or data.lstrip().startswith((b"{",b"[")):
        from .mx_sources import response as mx_response
        mx=mx_response(url,data,listing_title,listing_published)
        if mx is not None:
            yield from mx
            return
        from .th_senate import response as senate_response
        thai_senate=senate_response(url,data,since,until)
        if thai_senate is not None:
            yield from thai_senate
            return
        from .th_house import response as th_response
        th=th_response(url,data,since)
        if th is not None:
            yield from th
            return
        from .np_broadcaster import content_rows as radio_rows
        radio=radio_rows(url,data)
        if radio is not None:
            yield from radio
            return
        from .ca_questions import response as ca_response
        canadian=ca_response(url,data)
        if canadian is not None:
            yield from canadian
            return
        from .kr_regulators import grac_json
        grac=grac_json(url,data,since,listing_title,listing_published)
        if grac is not None:
            yield from grac
            return
        from .india_korea import ls_json, rs_json
        india = ls_json(url,data,since,until)
        if india is None:
            india = rs_json(url,data,since,until)
        if india is not None:
            yield from india
            return
        from .ae_kh_la import uae_list_key,uae_public_records
        if uae_list_key(url):
            yield from uae_public_records(url,data)
            return
        if urlsplit(url).hostname=="digital.parliament.gov.np" and urlsplit(url).path=="/portal/baithak-meetings":
            payload=json.loads(data)
            if type(payload.get("hasMore")) is not bool or (payload["hasMore"] and type(payload.get("nextPage")) is not int):
                raise ValueError("index_layout_changed")
            yield from digital_parliament(url,BeautifulSoup(payload["html"],"html.parser"),
                                          payload["nextPage"] if payload["hasMore"] else None)
            return
        yield from api_records(url, data, until)
        return
    if b"<rss" in data[:1500].lower() or b"<feed" in data[:1500].lower() or "rss" in mime:
        for row in parse_feed_items(data.decode("utf8", "replace"), source.institution, source.url):
            link = urljoin(url, row["url"])
            if "www.govinfo.gov/rss/" in url:
                anchors = BeautifulSoup(row["description"], "html.parser").select("a[href]")
                files = {a.get_text(strip=True):a["href"] for a in anchors}
                link = files.get("TEXT") or files.get("PDF") or link
            yield "doc", link, row["title"], feed_publication(row.get("publishedAt", "")), ""
        return
    soup = BeautifulSoup(data, "html.parser")
    host = urlsplit(url).hostname
    from .th_house import oral_detail as th_oral_detail
    oral=th_oral_detail(url,soup,listing_title,listing_published) if detail else None
    if oral is not None:
        yield from oral
        return
    from .np_parliament import detail as np_meeting_detail
    np_detail=np_meeting_detail(url,soup,listing_published)
    if np_detail is not None:
        yield from np_detail
        return
    from .executive_releases import parse as executive_parse
    executive=executive_parse(url,soup,detail,since,until,listing_published,listing_title)
    if executive is not None:
        yield from executive
        return
    from .sa_pk import na_questions_listing
    pk_na=na_questions_listing(url,soup,since,debates=urlsplit(source.url).path.rstrip("/") == "/en/debates.php") if not detail else None
    if pk_na is not None:
        yield from pk_na
        return
    from .id_dpr import parse as dpr_parse
    dpr=dpr_parse(url,soup,detail,since,until,listing_published)
    if dpr is not None:
        yield from dpr
        return
    if detail and host=="sidof.segob.gob.mx" and re.fullmatch(r"/notas/docFuente/\d+",urlsplit(url).path):
        if not listing_published:raise ValueError("missing_publication_date")
        from .mx_sources import ROOT as mx_sidof_root
        if source.url==mx_sidof_root:
            # A previously queued fallback is not a verified original API body.
            yield "scope_gap",url,listing_title+" [legacy SIDOF fallback requires original-body verification]",listing_published,""
            return
        for tag in soup.select("script,style,noscript,iframe"):tag.decompose()
        body=soup.get_text("\n",strip=True)
        if len(body)<50:raise ValueError("empty_or_unparsed")
        yield "body",url,listing_title,listing_published,body
        return
    from .jp_sources import egov_listing,egov_detail
    egov=egov_detail(url,soup,listing_title,listing_published) if detail else egov_listing(url,soup,since)
    if egov is not None:
        yield from egov
        return
    from .jp_sources import listing as jp_listing,progress as jp_progress,bulletin as jp_bulletin,question_body as jp_body
    jp=jp_body(url,soup,listing_published,listing_title) if detail else jp_listing(url,soup,since)
    if jp is None and detail:jp=jp_progress(url,soup)
    if jp is None:jp=jp_bulletin(url,soup,listing_published)
    if jp is not None:
        yield from jp
        return
    from .np_press import listing as press_listing, detail as press_detail
    press=press_detail(url,soup) if detail else press_listing(url,soup)
    if press is not None:
        yield from press
        return
    if host == "ncpcr.gov.in" and urlsplit(url).path.rstrip("/") == "/suggestion":
        # The portal is reused. Only bind a listing date to the corresponding card.
        for card in soup.select(".sop-card"):
            title = card.select_one("h3")
            if title and title.get_text(" ", strip=True).casefold() in listing_title.casefold():
                yield "body", url, listing_title, "", card.get_text("\n", strip=True)
                return
        raise ValueError("unmatched_consultation")
    if not detail and host in ("sansad.in","www.sansad.in") and urlsplit(url).path.rstrip("/") in ("/ls/questions/questions-and-answers","/rs/questions/questions-and-answers") and not soup.select('a[href*="/getFile/"]'):
        raise ValueError("javascript_required")
    from .ph_sources import pids_list,pids_detail,lawphil_list,lawphil_detail
    from .ph_sources import npc_listing,npc_detail
    npc=npc_detail(url,soup) if detail else npc_listing(url,soup,since)
    if npc is not None:
        yield from npc
        return
    ph_mirror=lawphil_detail(url,soup) if detail else lawphil_list(url,soup,since)
    if ph_mirror is not None:
        yield from ph_mirror
        return
    pids=pids_detail(url,soup) if detail else pids_list(url,soup,since)
    if pids is not None:
        yield from pids
        return
    from .sg_hansard import catalogue as sg_catalogue
    sg=sg_catalogue(url,soup,since,until)
    if sg is not None:
        yield from sg
        return
    from .my_hansard import catalogue as my_hansard_catalogue,detail as my_hansard_detail
    malaysia_hansard=my_hansard_detail(url,soup) if detail else my_hansard_catalogue(url,soup,since,until)
    if malaysia_hansard is not None:
        yield from malaysia_hansard
        return
    if not detail:
        from .th_house import listing as th_listing
        th=th_listing(url,soup)
        if th is not None:
            yield from th
            return
        from .vn_ph import listing,gazette_listing
        from .br_portals import listing as br_listing
        from .kr_bills import listing as kr_listing
        from .sa_pk import listing as sa_pk_listing
        from .ae_kh_la import listing as ae_kh_la_listing
        from .ca_questions import listing as ca_listing
        from .ca_senate import listing as senate_listing
        from .india_korea import mcst_listing
        from .kr_regulators import pipc_listing,kftc_listing,agenda_listing
        from .kr_policy_briefing import listing as korea_policy_listing
        from .kr_kmcc import listing as kmcc_listing
        rows = kmcc_listing(url,soup,since)
        if rows is None: rows = korea_policy_listing(source.url,url,soup,since,until)
        if rows is None: rows = pipc_listing(url,soup,since)
        if rows is None:
            rows = agenda_listing(url,soup,since,until)
        if rows is None:
            rows = kftc_listing(url,soup,since,until)
        if rows is None:
            rows = senate_listing(url,soup,since,until)
        if rows is None:
            rows = ca_listing(url,soup)
        if rows is None:
            rows = mcst_listing(url,soup,since)
        if rows is None:
            rows = ae_kh_la_listing(url,soup,since)
        if rows is None:
            rows = sa_pk_listing(url,soup,since)
        if rows is None:
            rows = kr_listing(url,soup)
        if rows is None:
            rows = br_listing(url,soup,since)
        if rows is None:
            rows = gazette_listing(url,soup,since)
        if rows is None:
            rows = dof_index(url,soup)
        if rows is None:
            rows = depa_news(url,soup,since)
        if rows is None:
            rows = contentforum_consultations(url,soup)
        if rows is None:
            rows = listing(url,soup,since)
        if rows is None:
            rows = regional_index(url, soup, since)
        if rows is None:
            rows = official_index(url, soup, since)
        if rows is not None:
            yield from rows
            return
    if detail:
        from .br_portals import detail as br_detail
        from .kr_bills import detail as kr_detail
        from .sa_pk import detail as sa_pk_detail
        from .ae_kh_la import detail as ae_kh_la_detail
        from .ca_questions import detail as ca_detail
        from .ca_senate import detail as senate_detail
        from .kr_regulators import pipc_detail,kftc_detail,agenda_detail
        from .kr_policy_briefing import detail as korea_policy_detail
        from .kr_kmcc import detail as kmcc_detail
        korean=kmcc_detail(url,soup)
        if korean is None:korean=korea_policy_detail(source.url,url,soup,listing_title,listing_published)
        if korean is None:korean=pipc_detail(url,soup)
        if korean is None:korean=agenda_detail(url,soup)
        if korean is None:korean=kftc_detail(url,soup)
        if korean is not None:
            yield from korean
            return
        canadian=senate_detail(url,soup)
        if canadian is None:
            canadian=ca_detail(url,soup)
        if canadian is not None:
            yield from canadian
            return
        from .india_korea import mcst_detail
        mcst = mcst_detail(url,soup)
        if mcst is not None:
            yield from mcst
            return
        regional = ae_kh_la_detail(url,soup,listing_title)
        if regional is not None:
            yield from regional
            return
        regional = sa_pk_detail(url,soup)
        if regional is not None:
            yield from regional
            return
        korea = kr_detail(url,soup)
        if korea is not None:
            yield from korea
            return
        brazil = br_detail(url,soup)
        if brazil is not None:
            yield from brazil
            return
        from .vn_ph import detail_record,gazette_detail,legal_attachments
        gazette=gazette_detail(url,soup)
        if gazette is not None:
            yield from gazette
            return
        scoped=detail_record(url,soup)
        if scoped is not None:
            yield scoped
            yield from legal_attachments(url,soup,scoped)
            return
    if detail and host=="digital.parliament.gov.np" and urlsplit(url).path.startswith("/baithak-detail/"):
        hero = soup.select_one(".meeting-hero")
        main = soup.select_one(".meeting-body .main-col")
        if not hero or not main or not hero.select_one("h1"):
            raise ValueError("index_layout_changed")
        field = re.search(r"(\d{4})\s+(\S+)\s+(\d{1,2})\s+बैठक मिति",hero.get_text(" ",strip=True))
        stamp = ministry_date(f"{field[3]} {field[2]} {field[1]}") if field else ""
        # Attendance and a video link do not establish an attributed speech.
        for card in main.select(".pcard"):
            if card.get_text(" ",strip=True).startswith("उपस्थिति रजिष्टर"):
                card.decompose()
        recordings = []
        for frame in main.select("iframe[src]"):
            video = re.fullmatch(r"https://www[.]youtube[.]com/embed/([a-zA-Z0-9_-]{11})", frame["src"])
            if video:
                recordings.append("Recording https://www.youtube.com/watch?v=" + video[1])
        for tag in main.select("script,style,form"):
            tag.decompose()
        yield ("body",url,hero.select_one("h1").get_text(" ",strip=True),stamp,
               "\n".join([main.get_text("\n",strip=True), *dict.fromkeys(recordings)]))
        return
    if soup.select_one("app-root:empty") and not soup.get_text(strip=True).replace(
            soup.title.get_text(strip=True) if soup.title else " ", "").strip():
        raise ValueError("javascript_required")
    if detail and host in ("canada.ca","www.canada.ca") and "/news/" in urlsplit(url).path:
        # Archived Canada.ca releases wrap the actual MWS article in an
        # <aside>. The first <article> is only a keyword widget. Extract
        # scoped substantive sections before generic navigation removal.
        main=soup.select_one("main")
        if main:
            sections=[x for x in main.select("div.mwsbodytext.text.parbase.section") if len(x.get_text(" ",strip=True))>=80]
            if sections:
                heading_node=main.select_one("h1")
                heading=heading_node.get_text(" ",strip=True) if heading_node else listing_title
                first=sections[0].select_one("p")
                published=""
                if first:
                    match=re.match(r"(?:[A-ZÀ-Ž][A-ZÀ-Ž .'-]+,\s*)?([A-Za-z]+ \d{1,2}, \d{4})\s*(?:–|—|-)",first.get_text(" ",strip=True))
                    if match:
                        published=day(match[1])
                stamp=soup.select_one('meta[property="article:published_time"],meta[name="date"],meta[itemprop="datePublished"]')
                if not published and stamp:
                    published=stamp.get("content") or stamp.get("datetime") or ""
                yield "body",url,heading,published,"\n".join([heading,*[x.get_text("\n",strip=True) for x in sections]])
                return
    if detail and host == "www.etda.or.th" and "/pr-news/" in urlsplit(url).path:
        article = soup.select_one(".content-editor")
        if not article:
            raise ValueError("index_layout_changed")
        title_node = article.select_one("h3")
        field = article.select_one(".detail-asset .date")
        if not title_node or not field:
            raise ValueError("index_layout_changed")
        for widget in article.select(".share-page, .social_wrap"):
            widget.decompose()
        yield ("body", url, title_node.get_text(" ",strip=True),
               etda_card_date(field.get_text(" ",strip=True)),article.get_text("\n",strip=True))
        return
    for block in soup.select("script,style,nav,footer,form,noscript,aside"):
        block.decompose()
    main = soup.select_one("main, [role=main]") or soup.body or soup
    title = soup.find("h1") or soup.title
    if host == "www.doj.state.or.us":
        title = soup.select_one(".page-main-title") or title
    heading = title.get_text(" ", strip=True) if title else ""
    # An index's first listing or a deadline in the body cannot date the whole page.
    stamp = (soup.select_one('meta[property="article:modified_time"],meta[itemprop="dateModified"]')
             or soup.select_one('meta[property="article:published_time"],meta[name="date"],meta[itemprop="datePublished"]')
             )
    published = (stamp.get("content") or stamp.get("datetime") or "") if stamp else ""
    if detail and govinfo_publication(url):
        published=govinfo_publication(url)
    if detail and dof_publication(url,soup):
        published=dof_publication(url,soup)
    if detail and host in ("priv.gc.ca","www.priv.gc.ca") and urlsplit(url).path.startswith("/en/opc-news/news-and-announcements/"):
        first=main.select_one("p")
        if first:
            match=re.match(r"([A-Za-z]+ \d{1,2}, \d{4})\s*(?:–|—|-)",first.get_text(" ",strip=True))
            if match:
                published=day(match[1])
        # A modified footer, not a publication date; leave undated if no
        # explicit dateline and let the dated RSS listing provide evidence.
    if detail and host in ("mddi.gov.sg","www.mddi.gov.sg") and urlsplit(url).path.startswith("/newsroom/"):
        # Isomer newsroom date in the article header; do not borrow a date from the answer body.
        dates={day(t.get_text(" ",strip=True)) for t in main.select("p.prose-label-sm-medium.text-base-content")
               if re.fullmatch(r"\d{1,2} [A-Za-z]+ \d{4}",t.get_text(" ",strip=True))}
        dates.discard("")
        if len(dates)==1:
            published=dates.pop()
    if detail and host in ("moic.gov.np","mocit.gov.np") and urlsplit(url).path.startswith("/content/"):
        main = main.select_one(".detail__page-inner") or main
        field = main.select_one(".post__meta .meta.date")
        published = ministry_date(field.get_text(" ",strip=True)) if field else ""
        for related in main.select(".detail__related-news, .share__widget, .fontsize__toggler"):
            related.decompose()
    if detail and host == "www.senate.go.th" and urlsplit(url).path.startswith("/view/419/news-details/"):
        article = main.select_one(".blog_wrap.single_wrap")
        if not article:
            raise ValueError("index_layout_changed")
        for widget in article.select(".tts-player"):
            widget.decompose()
        title_node = article.select_one(".title h3")
        field = article.select_one(".post_meta .fa-calendar")
        if not title_node or not article.get_text(" ",strip=True):
            raise ValueError("index_layout_changed")
        yield ("body", url, title_node.get_text(" ",strip=True),
               thai_date(field.parent.get_text(" ",strip=True)) if field else "",
               article.get_text("\n",strip=True))
        return
    if detail and host in ("mdes.go.th","www.mdes.go.th") and urlsplit(url).path.startswith("/news/detail/"):
        main = main.select_one(".wrap-content .container") or main
        title_node = main.select_one(".title-page")
        if title_node:
            heading = title_node.get_text(" ",strip=True)
        field = main.select_one(".text-date")
        if field and not published:
            published = thai_date(field.get_text(" ",strip=True))
    if detail and host == "www.parliament.go.th" and urlsplit(url).path == "/section77/survey_detail.php":
        title_node = main.select_one(".title")
        if title_node:
            heading = title_node.get_text(" ",strip=True)
        opening = re.search(r"รับฟังตั้งแต่\s*วันที่\s*(.*?)\s*ถึงวันที่",main.get_text(" ",strip=True))
        if opening:
            published = thai_date(opening[1])
    if detail and host == "www.ofcom.org.uk":
        # Ofcom exposes a separate update date even when metadata only dates the original.
        for field in main.select("div.col-12"):
            match = re.fullmatch(r"Last updated:\s*(\d{1,2} [A-Za-z]+ \d{4})",
                                 field.get_text(" ", strip=True))
            if match and day(match[1]):
                published = day(match[1])
                break
    if detail or main.find("article") or source.kind in ("debates", "statements"):
        body = (main.select_one("article") if detail else None) or main
        if detail and not published:
            published = publication_time(body)
        content = body.get_text("\n", strip=True)
        if re.search(r"access denied|verify you are human|just a moment\.\.\.|enable javascript to continue", heading, re.I):
            raise ValueError("interstitial")
        if len(content) >= 80:
            yield "body", url, heading, published, content
    for anchor in main.select("a[href]"):
        link = urldefrag(urljoin(url, anchor["href"].strip()))[0]
        target = urlsplit(link)
        if target.scheme not in ("https", "http") or link == url or SKIP.search(link):
            continue
        if target.hostname != urlsplit(url).hostname:
            continue
        label = anchor.get_text(" ", strip=True)
        if not detail and ("next" in anchor.get("rel", []) or NEXT.fullmatch(label)):
            yield "page", link, "", "", ""
        elif ".pdf" in target.path.lower() or (not detail and (
                RECORD.search(link + " " + label) or anchor.find_parent(["article","tr","h2","h3","h4"])
                or main.name == "main" or source.kind in ("debates","questions","committee"))):
            if host == "www.ofcom.org.uk" and ".pdf" in target.path.lower():
                stamp = re.search(r"•\s*(\d{1,2} [A-Za-z]+ \d{4})$", label)
                # A consultation update does not re-date all previous submissions.
                if not stamp:
                    yield "undated", link, label, "", ""
                else:
                    yield "doc", link, label, day(stamp[1]), ""
                continue
            container = anchor.find_parent(["article","li","tr"])
            yield "doc", link, label, publication_time(container), ""
    if not detail:
        for feed in soup.select('link[type="application/rss+xml"],link[type="application/atom+xml"]'):
            link = urljoin(url, feed.get("href",""))
            if urlsplit(link).hostname == urlsplit(url).hostname:
                yield "page", link, "", "", ""
