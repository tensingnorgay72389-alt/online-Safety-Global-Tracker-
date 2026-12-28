from datetime import datetime, timedelta, timezone
import json
import sqlite3
import time

import pytest
from cryptography.fernet import Fernet
from ts_monitor import archive, evidence_ledger as ledger, weekly
from ts_monitor.evidence_sources import Source

SOURCE=Source("sg","debates","House","https://example.org/index")
BODY="An exact policy statement about protection of children."*12

def test_acquisition_versions_and_failed_attempt_survive_retry(tmp_path,monkeypatch):
    path=tmp_path/"archive.db"
    db=archive.connect(path)
    stamp=(datetime.now(timezone.utc).date()-timedelta(days=1)).isoformat()
    payload=(f'<meta name="date" content="{stamp}"><article>{BODY}</article>').encode()
    def fail(url):
        raise TimeoutError()
    archive.collect_source(SOURCE,time.monotonic()+5,path,fail)
    def get(url):
        return url,payload,"text/html"
    archive.collect_source(SOURCE,time.monotonic()+5,path,get)
    result=ledger.retrieve(db,url=SOURCE.url)
    assert [r["status"] for r in result["attempts"]]==["failed","parsed"]
    assert result["attempts"][0]["error"]=="TimeoutError"
    assert result["attempts"][1]["response_sha256"]==ledger.sha256(payload)
    assert len(result["documents"])==1
    assert "content" not in result["documents"][0]
    assert result["observations"][0]["publisher"]=="House"
    assert result["observations"][0]["publication_raw"]==stamp
    assert result["observations"][0]["extraction_status"]=="listing_body"
    assert result["observations"][0]["retrieved_at"].endswith("+00:00")
    assert BODY in ledger.retrieve(db,url=SOURCE.url,include_text=True)["documents"][0]["content"]
    assert path.stat().st_mode & 0o777 == 0o600

def test_reference_import_never_creates_retrieved_documents(tmp_path):
    db=archive.connect(tmp_path/"archive.db")
    url="https://EXAMPLE.org/doc?id=3&utm_source=tracker#page=2"
    data={"profiles":[{"id":"law","market":"SG","title":"Law","sources":[url]}]}
    assert ledger.baseline_refs(db,data)==1
    assert ledger.baseline_refs(db,data)==0
    row=ledger.retrieve(db,event="law")
    assert not row["documents"] and not row["claim_links"]
    assert row["references"][0]["canonical_url"]=="https://example.org/doc?id=3"
    assert row["references"][0]["source_quality"]=="reference_only_no_retrieval_claim"
    assert ledger.canonical("https://user:pwd@EXAMPLE.org:443/doc?id=7&apikey=secret")=="https://example.org/doc?id=7"
    assert ledger.canonical("https://example.org:invalid/")==""


def test_claim_link_and_encrypted_roundtrip(tmp_path,monkeypatch):
    path=tmp_path/"archive.db"
    db=archive.connect(path)
    monkeypatch.setattr(weekly,"PRIVATE",tmp_path)
    monkeypatch.setattr(weekly,"DB",path)
    monkeypatch.setattr(weekly,"BUNDLE",tmp_path/"state.enc")
    monkeypatch.setenv("TRACKER_ARCHIVE_KEY",Fernet.generate_key().decode())
    monkeypatch.setattr(weekly,"FEED",tmp_path/"weekly.json")
    monkeypatch.setattr(weekly,"QUEUE",tmp_path/"review.json")
    monkeypatch.setattr(weekly,"registry",lambda: [])
    db.execute("INSERT INTO sources(id,details) VALUES(?,?)",(SOURCE.id,json.dumps(vars(SOURCE))))
    doc=archive.save(db,SOURCE,SOURCE.url,"Hearing","2026-12-15",BODY)
    db.commit()
    item=next(weekly.pending(db,set()))
    quote="An exact policy statement"
    weekly.write(weekly.FEED,dict(reviewed=[],events=[]))
    weekly.write(weekly.QUEUE,dict(review=[],signals=[]))
    weekly.export(db,[dict(id=item["id"],disposition="relevant",events=[dict(role="Legislator",event="Question",
        quote=quote,summary="Reviewed",topic="Safety")])])
    db.commit(); db.close()
    weekly.pack()
    assert BODY.encode() not in weekly.BUNDLE.read_bytes()
    path.unlink()
    weekly.unpack()
    db=archive.connect(path)
    eid=json.loads(weekly.FEED.read_text())["events"][0]["id"]
    result=ledger.retrieve(db,event=eid)
    assert result["claim_links"][0]["document"]==doc
    assert result["claim_links"][0]["position"]==0
    assert result["claim_links"][0]["quote_sha256"]==ledger.sha256(quote)
    assert result["claim_links"][0]["relation"]=="supports"
    assert result["documents"][0]["extracted_sha256"]==ledger.sha256(BODY)


def test_permission_attested_import_has_exact_source_and_claim(tmp_path):
    db=archive.connect(tmp_path/"archive.db")
    (tmp_path/"source.txt").write_text(BODY)
    manifest=tmp_path/"manifest.json"
    entry={"market":"SG","publisher":"House","url":"https://example.org/doc","title":"Hearing",
           "published":"2025-12-01","retrieved_at":"2025-12-02T12:30:00Z","text_file":"source.txt",
           "text_policy":"public_official_permitted","claims":[{"event":"e1","claim":"obligation-1",
           "quote":"An exact policy statement","relation":"supports"}]}
    manifest.write_text(json.dumps({"documents":[entry]}))
    with db:
        assert ledger.import_documents(db,manifest)==1
    row=ledger.retrieve(db,event="e1")
    assert row["observations"][0]["retrieved_at"]=="2025-12-02T12:30:00+00:00"
    assert row["observations"][0]["source_quality"]=="operator_attested_origin"
    assert row["documents"][0]["observed"]=="2025-12-02"
    assert row["claim_links"][0]["claim"]=="obligation-1"
    assert not row["attempts"]   # no invented HTTP request
    entry["text_policy"]="unknown"
    manifest.write_text(json.dumps({"documents":[entry]}))
    with pytest.raises(ValueError,match="Explicit permission"),db:
        ledger.import_documents(db,manifest)
    assert db.execute("SELECT count(*) FROM documents").fetchone()[0]==1
