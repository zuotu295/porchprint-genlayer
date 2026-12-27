# Porchprint

A community oral-history archive where independent addresses contribute recollections and semantic conflicts change the public status of a memory.

Projects / Social · [Contract](contracts/main.py) · [Receipts and sample state](evidence.json)

A storyteller cannot classify the responses to their own story. Validators compare each recollection with the pinned event, time and central detail. A paraphrase can support a story while an almost identical sentence can contradict it. Without GenLayer, a curator would decide which accounts count.

## Run a listening session

1. Use `pin(scene, claim)` to post one public scene per address. Share the lowercase address with other participants. Use fictional material only.
2. In another browser profile, open the page by address. Try the prefilled Elm Pier sample first. Use `annotate(key, account)` to add a recollection. The second argument is testimony text. Each non-owner address gets one note, up to twelve notes.
3. Two SUPPORT labels yield corroborated. A single CONFLICT takes precedence permanently. ASIDE preserves context without moving either counter. The view returns the original scene and attributed notes.

An address does not establish a distinct person or firsthand knowledge. Sybil accounts can fill the page or force a dispute. There is no erasure mechanism. This is a record of disagreement, unsuitable for factual certification.

![Desktop preview](preview.png)

## Launch

Use Node 24, npm and Python 3. Run `npm ci` then `npm start` and open http://127.0.0.1:4173. The app connects directly to Studionet. Run one app per port. For a second port run `npm run build` then `python -m http.server 4174 --bind 127.0.0.1`.

Start with a disposable session key or select **Connect Wallet** to connect MetaMask. Approve GenLayer Studionet (61999) and confirm each write in MetaMask. Use a test-only account. Switching back reloads the tab and restores the temporary key. Reconnect the same address to resume its pending transaction. Reset after changing accounts or networks. Never fund it. Closing the tab can lose access. Confirm a public write, wait for a decision and check the refreshed record. Resume uses the saved hash if polling is interrupted. If broadcasting fails before a hash is returned, reload the record before retrying.

## Verify on Studionet

Contract `0x2C489b21e5071Dac50fFF148239ff51Aaf61705c` on chain 61999. Call `inspect_record("0x889867a9889c5574af2c769a1fa089af5b4fa816")` and JSON-decode the returned string. Missing records return an empty object. The evidence file captures synthetic examples at decision time. Accepted transactions can still be appealed. Later writes may change live state.

Deploy the unchanged Python file in GenLayer Studio with no constructor arguments to get an isolated instance. Use 6–480 characters per free-text field. Each validator independently runs the same constrained prompt inside [strict equivalence](https://docs.genlayer.com/developers/intelligent-contracts/equivalence-principle). Only the business label enters comparison. Invalid labels raise an error. Model disagreement can delay or prevent settlement. Prompt injection and correlated model mistakes remain possible.

Run `python -B -m unittest -v` with Python 3.10+ for deterministic transition and rejection tests. These script the oracle and do not simulate network consensus. Compare the sample state with the public receipts for the live path.
