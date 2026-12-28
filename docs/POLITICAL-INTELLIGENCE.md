# Regulation-specific political intelligence

The purpose is to track the trajectory of each proposal and the actual issues raised by named policymakers, rather than score a person's generic attitude towards an industry. The market profile and filtered political-intelligence page expose a regulation selector, specific proposition selector, role filter, support spectrum and separate issue/question drilldown. One named person contributes one categorical position per exact proposition. A recorded question is scrutiny, not support or opposition; neutral requires affirmative evidence and missing or unclear positions remain unclassified. Conflicting or conditional recorded positions are separate. No invented -100/+100 scores.

## Future debate intake: political position record

Collect the full source document and complete debate, retain publication and version data, then extract each substantive named turn (and any actual linked reply) separately. Keep stable source and turn/span identifiers, readable exact source URL (not an API index), speaker and office at the event date, jurisdiction, date, instrument and proposition as discussed, even where the instrument is still being developed.

For each turn capture:
- Specific issue(s) and sectors, including gaming monetisation, loot boxes, age assurance, harmful contact, reporting, safety by design, recommender systems, liability, enforcement and legal scope.
- Speech function: scrutiny/question, statement, amendment, government response, procedural or other; separate exact requested action and addressed government body/platform when stated.
- Position on the named proposition: supportive, opposed, explicitly neutral, mixed/conditional or unclassified, with rationale and exact supporting source span. Record conditions and conflicting positions rather than smoothing them away.
- Actual linked government response: distinct respondent, date, source and reference; describe in up to 50 words if available. Never invent an answer or infer a response merely from nearby text. Preserve unanswered scrutiny and separate platform statements.
- Keep provision references, source evidence and material change history. Review all gaming-related contributions first after social media; retain underlying complete debate, prioritise high-impact claims and verify before promotion.

The versioned mock-only extraction contract `policy-extract-v3` includes a structured `political_positions` array and requires source-matching evidence, proposition-specific stance, actual response evidence and conservative question handling. Provider billing and publication remain disabled in the mock runner. Existing historical records have variable details; the dashboard shows gaps rather than fabricating missing stance, addressee, or reply. Backfill quality work is ongoing.
