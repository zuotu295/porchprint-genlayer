# Porchprint · v2

An oral-history ledger that distinguishes firsthand corroboration from copied sources, hearsay and substantive contradictions.

Studionet 61999 · `0x0eF54b5D188C771d9f8d4DA618aE9C564F718ca2`

[Contract](contracts/main.py) · [Transaction hashes, arguments and state snapshots](evidence.json)

[Open Porchprint](https://zuotu295.github.io/porchprint-genlayer/)

![Interface](preview.png)

### Local launch

With Node 24, npm and Python 3, run `npm ci` and `npm start`. Open http://127.0.0.1:4173. Use a separate browser profile for each participant. Default keys live in session storage. Closing the tab can lose access. Connect Wallet uses MetaMask on Studionet. Use test-only accounts. Stop if the wallet displays any security warning. A public Pages origin previously triggered a MetaMask warning during testing. Never override it or send real funds.

Use Resume to recover an interrupted confirmation in the same tab. An accepted decision can still be appealed. Reload before retrying a failed broadcast.


## Listening session

Pin one fictional scene and claim per address using `pin(scene, claim)`. Another address opens the page by its lowercase owner key and calls `annotate(key, source, account)` with a source description and recollection. The owner cannot annotate their own page. Each outside wallet has one note, up to twelve.

Validators compare event alignment, claim polarity, firsthand basis and source dependence with previous counted testimony. Independent phrasing can agree. Repetition of the same notebook cannot increase support. Exact case-insensitive matches of a counted source or note are excluded even if the semantic classifier would count them. The ledger retains excluded notes as ASIDE.

Two distinct counted supports yield corroborated. One counted contradiction takes precedence and sets contested permanently. A curator cannot silently suppress an opposing account. Without decentralized interpretation a moderator would choose which accounts to count. This is a disagreement register, not historical truth. Multiple addresses and forged independent descriptions remain possible. Spam can fill a page and records cannot be erased.

## Replay and trust assumptions

Read `inspect_record(key)` and JSON-decode the returned string. Missing keys yield an empty object. See each step's readKey in the evidence file. To replay on a fresh instance deploy the Python source unchanged with no constructor arguments and substitute your own test wallets throughout. The previous deployment remains separate. V1 records were not migrated.

Free text is limited to 6–480 characters. Each validator reads the evidence independently. A local check demands a verbatim quote and permitted field values. Different quotes and JSON key orders are allowed. Only the ordered tuple of findings enters strict equivalence. Settlement runs deterministically after consensus. Quotes check grounding, not truth. Model errors, injection, explicit disagreement and unavailable validators can prevent a decision. Check the current state before trying again. Distinct addresses do not establish separate people or institutions.

Run `python -B -m unittest -v` for offline tests with scripted assessments. The tests isolate state transitions from the live network. The evidence file records actual Studionet calls separately.
