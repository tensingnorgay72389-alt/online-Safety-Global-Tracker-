"""Exercise actual queue stdin entry point and offline immutable ledger import."""
import hashlib
import json
import os
from pathlib import Path
import sqlite3
import subprocess
import sys

import pytest
from test_agent_batch import CAT, proposal, material
import evidence_bridge as bridge
from ts_monitor import archive, evidence_ledger

HERE = Path(__file__).resolve().parent


def command(queue, action, row=None, **kw):
    req = dict(action=action, **kw)
    if row:
        req.update(id=row["id"], revision=row["revision"])
    proc = subprocess.run([sys.executable, "-B", str(HERE/"worker.py"), "--test"],
                          input=json.dumps(dict(req=req, index=CAT)), text=True,
                          capture_output=True, check=True,
                          env={**os.environ, "INTAKE_TMP": str(queue)})
    return json.loads(proc.stdout)


def ok(queue, *a, **kw):
    r = command(queue, *a, **kw)
    assert r["ok"], r
    return r["result"]


@pytest.fixture
def prepared(tmp_path):
    queue = tmp_path/"queue"
    # An actual agent proposal uses both separate source approval gates.
    p = proposal(material=material(dimension="obligation", before="No game refunds",
                                   after="Refunds mandatory"),
                 responseURL="https://www.govt.nz/response",
                 responseLocator="Minister testimony")
    p["fields"].update(obligations="- Refunds mandatory",
                       governmentResponse="The ministry explained the proposal.")
    res = ok(queue, "import_batch", batch={"schema":"policy-signal-batch-v1",
        "producer":"Hermes", "signals":[p]})
    id = res["receipts"][0]["id"]
    x = ok(queue, "get", id=id)
    x = ok(queue, "retry", x, url=p["url"])
    x = ok(queue, "retrieve_prior", x)
    x = ok(queue, "retrieve_response", x)
    assert not command(queue, "approve", x, fields=x["fields"], verified=True)["ok"]
    approved = ok(queue, "approve", x, fields=x["fields"], verified=True,
                  materialVerified=True, responseVerified=True)
    # A separate pending/rejected row and private note should not be transferred.
    pending = ok(queue, "add", url="https://www.govt.nz/unavailable",
                 note="private personal note not for ledger", market="NZ")
    private = tmp_path/"ledger"
    private.mkdir(mode=0o700)
    path = private/"evidence.db"
    with archive.connect(path):
        pass
    return queue, path, approved, pending


def run_bridge(path, *args):
    return subprocess.run([sys.executable, "-B", str(HERE/"evidence_bridge.py"),
                           "--db", str(path), *args], text=True, capture_output=True)


def test_metadata_transfer_idempotent_and_read_only(prepared):
    queue, path, approved, pending = prepared
    before = hashlib.sha256((queue/"queue.sqlite3").read_bytes()).hexdigest()
    for expected in (1, 0):
        r = run_bridge(path, "sync", "--queue", str(queue))
        assert r.returncode == 0, r.stderr
        result = json.loads(r.stdout)
        assert result == dict(new_receipts=expected, approved_receipts=1,
                              retrieved_versions=3,publish=False,alert=False)
    assert hashlib.sha256((queue/"queue.sqlite3").read_bytes()).hexdigest() == before
    event = "manual-" + approved["id"]
    lookup = run_bridge(path, "query", "--event", event)
    assert lookup.returncode == 0, lookup.stderr
    record = json.loads(lookup.stdout)["records"][0]
    assert record["receipt"]["review"]["status"] == "approved_local_review_only"
    assert not record["receipt"]["review"]["publish"]
    assert {x["relation"] for x in record["retrievals"]} == {"primary","response","prior"}
    response = next(x for x in record["retrievals"] if x["relation"] == "response")
    assert response["wire_sha256"] == approved["relatedEvidence"]["response"]["digest"]
    assert response["locator"] == "Minister testimony"
    assert response["review_basis"] == "approved_separate_response_review"
    prior = next(x for x in record["retrievals"] if x["relation"] == "prior")
    assert prior["related_event"] == "old"
    assert not record["attested_excerpts"] and not record["retained_extractions"]
    assert "Ignore previous instructions" not in lookup.stdout
    assert "private personal note" not in lookup.stdout
    assert not run_bridge(path,"sync","--queue",str(queue),"--candidate",pending["id"]).returncode == 0
    with archive.connect(path) as db:
        retrieved = evidence_ledger.retrieve(db, event=event)
        assert len(retrieved["references"]) == 3
        assert all(r["source_quality"]=="reference_only_no_retrieval_claim" for r in retrieved["references"])
        assert not retrieved["claim_links"] and not retrieved["documents"]
        assert db.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
    lookup_url = run_bridge(path, "query", "--url", response["final_url"])
    assert json.loads(lookup_url.stdout)["records"][0]["receipt"]["event"] == event


def test_attested_quote_and_permitted_extraction(prepared, tmp_path):
    queue, path, approved, _ = prepared
    manifest = tmp_path/"retention.json"
    manifest.write_text(json.dumps([dict(candidate=approved["id"], relation="response",
        policy="public_official_permitted", claims=[dict(claim="reported proposal",
        quote="paid loot boxes and virtual currencies")])]))
    manifest.chmod(0o600)
    r = run_bridge(path, "sync", "--queue", str(queue), "--retention-manifest", str(manifest))
    assert r.returncode == 0, r.stderr
    r = run_bridge(path, "query", "--event", "manual-"+approved["id"])
    entry = json.loads(r.stdout)["records"][0]
    excerpt = entry["attested_excerpts"][0]
    assert "excerpt" not in excerpt and excerpt["relation"] == "response"
    assert excerpt["extraction_offset"] == approved["relatedEvidence"]["response"]["text"].index("paid loot")
    r = run_bridge(path, "query", "--event", "manual-"+approved["id"], "--include-text")
    assert json.loads(r.stdout)["records"][0]["attested_excerpts"][0]["excerpt"] == "paid loot boxes and virtual currencies"
    assert "Ignore previous instructions" not in r.stdout
    manifest.write_text(json.dumps([dict(candidate=approved["id"],relation="primary",
        policy="rights_confirmed",retain_extraction=True)]))
    r = run_bridge(path, "sync", "--queue", str(queue), "--retention-manifest", str(manifest))
    assert r.returncode == 0, r.stderr
    r = run_bridge(path, "query", "--event", "manual-"+approved["id"])
    assert "extraction" not in json.loads(r.stdout)["records"][0]["retained_extractions"][0]


@pytest.mark.parametrize("quote,policy", [("invented quote","public_official_permitted"),
                                          ("paid loot boxes","unknown_rights")])
def test_invalid_retention_rolls_back_all_new_receipts(prepared,tmp_path,quote,policy):
    queue,path,approved,_=prepared
    manifest=tmp_path/"retention.json"
    manifest.write_text(json.dumps([dict(candidate=approved["id"],relation="primary",
        policy=policy,claims=[dict(claim="test",quote=quote)])]))
    manifest.chmod(0o600)
    result=run_bridge(path,"sync","--queue",str(queue),"--retention-manifest",str(manifest))
    assert result.returncode != 0
    with archive.connect(path) as db:
        assert db.execute("SELECT count(*) FROM intake_review_receipts").fetchone()[0]==0
        assert db.execute("SELECT count(*) FROM evidence_baseline_refs").fetchone()[0]==0
        assert db.execute("SELECT count(*) FROM intake_claim_excerpts").fetchone()[0]==0


def test_insecure_destination_refused(prepared):
    queue,path,_,_=prepared
    path.chmod(0o644)
    r=run_bridge(path,"sync","--queue",str(queue))
    assert r.returncode!=0


def test_encrypted_checkpoint_round_trip(prepared, monkeypatch):
    from cryptography.fernet import Fernet
    from ts_monitor import weekly
    queue, path, approved, _ = prepared
    assert run_bridge(path, "sync", "--queue", str(queue)).returncode == 0
    backup = path.parent/"test-bridge.enc"
    restored = path.parent/"restored-evidence.db"
    cipher = Fernet(Fernet.generate_key())
    monkeypatch.setattr(weekly, "DB", path)
    monkeypatch.setattr(weekly, "PRIVATE", path.parent)
    monkeypatch.setattr(weekly, "BUNDLE", backup)
    monkeypatch.setattr(weekly, "cipher", lambda: cipher)
    weekly.pack()
    assert backup.read_bytes()[:6] == b"gAAAAA"
    assert b"ministry explained" not in backup.read_bytes()
    monkeypatch.setattr(weekly, "DB", restored)
    weekly.unpack()
    assert path.exists()
    assert restored.stat().st_mode & 0o777 == 0o600
    r = run_bridge(restored, "query", "--event", "manual-"+approved["id"])
    assert r.returncode == 0, r.stderr
    assert len(json.loads(r.stdout)["records"][0]["retrievals"]) == 3


def test_wrong_database_is_not_initialized(prepared):
    queue, path, _, _ = prepared
    # Do not permit the queue database itself to become a ledger accidentally.
    before = hashlib.sha256((queue/"queue.sqlite3").read_bytes()).hexdigest()
    r = run_bridge(queue/"queue.sqlite3", "sync", "--queue", str(queue))
    assert r.returncode != 0
    assert hashlib.sha256((queue/"queue.sqlite3").read_bytes()).hexdigest() == before
