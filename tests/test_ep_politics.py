import json
import pytest
from ts_monitor.ep_politics import *
from ts_monitor.evidence_sources import Source
from ts_monitor.historical_politics import capability,plan,period

def enc(rows):return json.dumps({'data':rows}).encode()

def meeting(stamp,cre=True):
    return {'activity_date':stamp,'activity_id':'MTG-PL-'+stamp,'id':'eli/dl/event/MTG-PL-'+stamp,
            'had_activity_type':'def/ep-activities/PLENARY_SITTING',
            'recorded_in_a_realization_of':['eli/dl/doc/CRE-10-'+stamp] if cre else []}

def work(ident,stamp,lang):
    return {'id':'eli/dl/doc/'+ident,'identifier':ident,'document_date':stamp,'title_dcterms':{'en': 'Policy item'},
            'is_realized_by':[{'id':'eli/dl/doc/'+ident+'/'+lang,
             'is_embodied_by':[{'media_type':'https://www.iana.org/assignments/media-types/application/pdf',
                                 'is_exemplified_by':'distribution/doc/'+ident+'_'+lang+'.pdf'}]}]}

def test_meeting_date_filter_and_reference_not_full_body():
    url=MEETINGS+'?year=2025&limit=100&offset=0'
    rows=response(url,enc([meeting('2025-01-20'),meeting('2025-03-01'),meeting('2025-01-21',False)]),'2025-01-20','2025-01-26')
    assert len([r for r in rows if r[0]=='metadata'])==3
    assert [r[1] for r in rows if r[0]=='doc']==[PLENARY+'/CRE-10-2025-01-20']
    assert len([r for r in rows if r[0]=='missing'])==1
    assert not any(r[0]=='body' for r in rows)
    with pytest.raises(ValueError):response(url,enc([meeting('2026-01-20')]))
    assert response(url,enc([]))[0][0]=='empty'
    assert empty_response(url) and not empty_response(PLENARY+'/CRE-10-2025-01-20')

def test_question_and_later_government_answer_are_independently_dated():
    ident='E-10-2025-000001'
    q=work(ident,'2025-01-01','en')
    a=work(ident+'-ASW','2025-02-24','en');a['answers_to']=q['id'];q['inverse_answers_to']=[a]
    data=enc([q]); rows=response(QUESTIONS+'/'+ident,data,'2025-02-20','2025-02-26')
    assert len([r for r in rows if r[0]=='metadata'])==2
    docs=[r for r in rows if r[0]=='doc']
    assert len(docs)==1 and docs[0][3]=='2025-02-24' and ident+'-ASW' in docs[0][1]
    assert not any(r[0]=='body' for r in rows)
    a['answers_to']='unrelated'
    with pytest.raises(ValueError):response(QUESTIONS+'/'+ident,enc([q]))

def test_exact_pdf_manifestation_and_missing_language():
    ident='CRE-10-2025-01-20'
    r=work(ident,'2025-01-20','mul')
    rows=response(PLENARY+'/'+ident,enc([r]),'2025-01-20','2025-01-20')
    assert rows[1][1]==BASE+'/distribution/doc/'+ident+'_mul.pdf'
    r['is_realized_by']=[]; assert response(PLENARY+'/'+ident,enc([r]))[1][0]=='missing'
    r['document_date']='2025-01-21'
    with pytest.raises(ValueError):response(PLENARY+'/'+ident,enc([r]))

def test_yearly_pagination_metadata_and_feed_not_assumed_historical():
    url=QUESTIONS+'?year=2026&limit=1&offset=0'; q={'identifier':'E-10-2026-000001','id':'eli/dl/doc/E-10-2026-000001'}
    rows=response(url,enc([q]))
    assert rows[0][0]=='metadata' and not rows[0][3]
    assert rows[1][0]=='doc' and not rows[1][3]
    assert rows[2][0]=='page' and 'offset=1' in rows[2][1]
    with pytest.raises(ValueError):response(url,enc([dict(q,identifier='E-10-2025-000001')]))
    assert capability(Source('eu','parliament','EP',FEED))[0]=='index-only'
    span=period('2024-12-28','2026-12-27')
    p=plan([Source('eu','parliament','EP',MEETINGS),Source('eu','questions','EP',QUESTIONS)],span)
    assert len(p['jobs'])==2 and p['route_counts']=={'archive-indexed':2}
    assert len(windows(MEETINGS,'2024-12-28','2026-12-27'))==3

def test_bulk_metadata_window_no_claim_of_reviewed_text():
    raw=('document_identifier,document_title_en,document_title,document_date,document_creator_person,document_pdf,document_answers_pdf,document_URI\n'
        'E-10-2025-000001,Test,Test,2025-01-01,Named Member,,,https://data.europarl.europa.eu/eli/dl/doc/E-10-2025-000001\n'
        'G-10-2024-001001,Test,Test,2024-12-27,Named Member,,,https://data.europarl.europa.eu/eli/dl/doc/G-10-2024-001001\n').encode()
    assert [r['document_identifier'] for r in bulk_rows(raw,'2024-12-28','2026-12-27')]==['E-10-2025-000001']
