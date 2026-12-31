# DevicePath Field Desk

A separate agentic website that proves DevicePath can be called by another site's assistant, not only by a curl request.

The Field Desk has one local read action (`get_desk_state`) and one partner tool: DevicePath's published network URL. When a visitor asks about a device, the Field Desk's own model turns the description into one clean sentence, the runtime shows a consent card naming DevicePath and the request text, and only after approval does it fetch DevicePath's manifest, load DevicePath's network, and run its bridge actions on DevicePath's origin.

## Live

- Field Desk (dedicated GitHub Pages site, different origin from DevicePath): https://zyf2492313716-cloud.github.io/devicepath-fielddesk/
- Field Desk (same-origin mirror inside the DevicePath site): https://zyf2492313716-cloud.github.io/devicepath/peer/
- DevicePath: https://zyf2492313716-cloud.github.io/devicepath/

The dedicated Field Desk site is its own repository, so its origin is always cross-origin from DevicePath and the visitor always sees the runtime's consent card before DevicePath is called. `peer/` is the source folder copied into that repository. The same-origin mirror exists only for convenience and skips the consent card. The Field Desk's `allowed_peers` lists only `https://zyf2492313716-cloud.github.io`.

## Files

| File | Purpose |
| --- | --- |
| `fielddesk.hocon` | Source for the Field Desk network: one agent, one local read action, one partner tool |
| `fielddesk.network.json` | Built by the official `build_network.mjs` |
| `site-actions.js` | The local `get_desk_state` action |
| `agent-manifest.json` | `allowed_peers`, partner policy, network and action registration |
| `runtime/` | Verbatim static copy of the agentify-website browser runtime so the page can boot from jsDelivr |

The Field Desk's bridge shares no actions. It is a caller, not a second provider.

## Call path

1. The Field Desk calls `website_get_desk_state` locally to read its own page context and DevicePath's link.
2. The model calls `devicepath_devicepath`, the partner tool bound to `https://zyf2492313716-cloud.github.io/devicepath/devicepath`.
3. The runtime checks the origin against the Field Desk's `allowed_peers`, then shows the consent card: "Contact DevicePath on your behalf?" with the first 140 characters of the request.
4. After **Allow**, the runtime fetches DevicePath's `agent-manifest.json`, its network, `links.json` and `bridge/agent-manifest.json`; it compiles DevicePath's network and registers its bridge actions.
5. DevicePath's own front agent chooses `website_classify_device` (and `website_get_precheck_state`); those actions run inside a hidden frame on DevicePath's origin.
6. The result travels back as tool output. The Field Desk summarizes the band, catalogue code, confidence, claim risk and first dossier items, then links back to DevicePath.

## Verified end to end

On 2026-12-31, a live run from the cross-origin Field Desk (then served at `raw.githack.com/zyf2492313716-cloud/devicepath/fielddesk/peer/index.html`, now at `zyf2492313716-cloud.github.io/devicepath-fielddesk/`) to DevicePath (`zyf2492313716-cloud.github.io/devicepath/devicepath`) used a real OpenAI-compatible model (`claude-haiku-4-5-20251001`) and produced:

- Consent card: `Contact DevicePath on your behalf? · zyf2492313716-cloud.github.io · est. ~226 tokens` with the request "What NMPA class would a home-use blood glucose meter get, a device used by patients at home to measure blood glucose from a finger-prick blo..."
- After **Allow**, the runtime fetched DevicePath's manifest, network, `links.json` and bridge from GitHub Pages, ran DevicePath's own agent and bridge actions, and returned: Class II · registration; catalogue 22-02-02 血糖及血糖相关参数分析仪器; Medium (family match); claim risk none flagged; first dossier items included product technical requirements and a type-test report, a clinical evaluation dossier, and quality management system inspection materials.

Screenshots from that production run are in `../docs/screenshots/peer-consent.png` and `../docs/screenshots/peer-result.png`. A local cross-origin run on ports 8098/8099 returned the same band and code.

## Run locally

```bash
# terminal 1: DevicePath (serves its manifest at the root)
cd ..
python3 -m http.server 8099 --bind 127.0.0.1

# terminal 2: Field Desk
cd peer
python3 -m http.server 8098 --bind 127.0.0.1

# compatibility check
node ../../agentic-web-ref/skills/agentify-website/scripts/check_partner.mjs \
  http://127.0.0.1:8099/devicepath --origin http://127.0.0.1:8098
```

The local version needs `http://127.0.0.1:8099` in `allowed_peers`, the partner URL and `link_labels`; the committed files point at production. Rebuild with:

```bash
node ../agentic-web-ref/skills/agentify-website/scripts/build_network.mjs \
  peer/fielddesk.hocon --manifest peer/agent-manifest.json --runtime peer/runtime
```
