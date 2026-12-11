<script>
  const tabs = [
    {
      id: 'rest',
      label: 'REST API',
      title: 'merchant api · POST /api/v1/stores/:id/invoices',
      caption: 'Invoices default to SIP-0002 ecash (dual-rail when on-chain is also configured). Pass amount_xsl or amount_grains (>= 2 gr for ecash-only, >= 5,000 gr for on-chain).',
      code: `# Create an ecash-default invoice (dual-rail when both ecash & on-chain are ready)
curl -sS -X POST "https://pay.example.com/api/v1/stores/\${STORE_ID}/invoices" \\
  -H "Authorization: Bearer sp_your_api_key_here" \\
  -H "Content-Type: application/json" \\
  -d '{
    "amount_xsl": "2.5",
    "order_id": "ORD-1042",
    "description": "Mechanical Keyboard",
    "payment_methods": ["ecash", "onchain"],
    "default_payment_method": "ecash",
    "expiry_secs": 900,
    "redirect_url": "https://shop.example.com/orders/ORD-1042/thanks"
  }'

# Inspect live status, paid_method ("ecash" | "onchain") & payments
curl -sS "https://pay.example.com/api/v1/stores/\${STORE_ID}/invoices/\${INVOICE_ID}" \\
  -H "Authorization: Bearer sp_your_api_key_here"`
    },
    {
      id: 'ecash',
      label: 'Ecash Checkout',
      title: 'public api · POST /api/v1/checkout/:id/ecash',
      caption: 'Submit a customer scashA... SIP-0002 bearer token directly (10 req/min/IP, no API key). Pre-checked via /v1/checkstate, swapped with STARK proof, verified via ML-DSA-65 quorum.',
      code: `# 1. Customer creates a bearer token for the allowlisted federation
scruple-cash send \\
  --fed-id \${FEDERATION_ID} \\
  --amount 250000000 \\
  --memo \${INVOICE_ID}

# 2. Submit token to settle the invoice instantly (0 L1 confirmations)
curl -sS -X POST "https://pay.example.com/api/v1/checkout/\${INVOICE_ID}/ecash" \\
  -H "Content-Type: application/json" \\
  -d '{"token": "scashA..."}'

# Returns 200 OK with settled invoice (paid_method: "ecash") & swap receipt`
    },
    {
      id: 'webhook-js',
      label: 'Webhook (Node.js)',
      title: 'hmac-sha256 · X-ScruplePay-Sig verification',
      caption: 'Every delivery (carrying paid_method: "ecash" | "onchain") is signed over "{timestamp}.{raw_body}" with whsec_..., pinned against SSRF, and retried 8 times (0s to +12h).',
      code: `import crypto from "node:crypto";

export function verifyScruplePayWebhook(rawBody, headers, secret, maxSkewSecs = 300) {
  const ts = headers["x-scruplepay-timestamp"];
  const sig = headers["x-scruplepay-sig"];
  if (!ts || !sig || !sig.startsWith("sha256=")) return false;

  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - Number(ts)) > maxSkewSecs) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(\`\${ts}.\${rawBody}\`)
    .digest("hex");

  const actual = sig.slice("sha256=".length);
  const a = Buffer.from(actual, "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}`
    },
    {
      id: 'webhook-py',
      label: 'Webhook (Python)',
      title: 'hmac-sha256 · python verification',
      caption: 'Verify raw request bytes before JSON parsing, check clock skew within 300 seconds, and compare digests in constant time.',
      code: `import hashlib
import hmac
import time

def verify_scruplepay_webhook(raw_body: bytes, headers: dict, secret: str, max_skew: int = 300) -> bool:
    ts = headers.get("X-ScruplePay-Timestamp") or headers.get("x-scruplepay-timestamp")
    sig = headers.get("X-ScruplePay-Sig") or headers.get("x-scruplepay-sig")
    if not ts or not sig or not sig.startswith("sha256="):
        return False
    if abs(int(time.time()) - int(ts)) > max_skew:
        return False

    signed_payload = f"{ts}.".encode("utf-8") + raw_body
    expected = hmac.new(secret.encode("utf-8"), signed_payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig.removeprefix("sha256="), expected)`
    },
    {
      id: 'mcp',
      label: 'MCP Server (/mcp)',
      title: 'streamable http · json-rpc 2.0 (2025-03-26)',
      caption: 'Connect AI agents natively to POST /mcp with scoped Bearer keys. Strictly read-only for wallet status—never exposes ecash notes/seeds, hot-wallet seeds, or send/melt.',
      code: `{
  "mcpServers": {
    "scruplepay": {
      "type": "http",
      "url": "https://pay.example.com/mcp",
      "headers": {
        "Authorization": "Bearer sp_your_mcp_api_key_here"
      }
    }
  }
}

# Available tools (8 — ecash + on-chain aware):
#   store:read       -> get_store_info, get_node_and_wallet_status
#   invoices:write   -> create_invoice (optional payment_methods override)
#   invoices:read    -> get_invoice, list_invoices (includes paid_method)
#   webhooks:manage  -> list_webhooks, create_webhook, test_webhook`
    }
  ];

  let active = $state('rest');
  let copied = $state(false);
  let tab = $derived(tabs.find((t) => t.id === active) ?? tabs[0]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(tab.code);
      copied = true;
      setTimeout(() => (copied = false), 1500);
    } catch {
      copied = false;
    }
  }
</script>

<div class="hub">
  <div class="chrome">
    <div class="dots" aria-hidden="true"><span></span><span></span><span></span></div>
    <span class="title mono">{tab.title}</span>
    <button class="copy mono" type="button" onclick={copy}>{copied ? 'Copied ✓' : 'Copy'}</button>
  </div>

  <div class="tabbar" role="tablist" aria-label="Developer integration examples">
    {#each tabs as t}
      <button
        type="button"
        role="tab"
        aria-selected={active === t.id}
        class:active={active === t.id}
        onclick={() => (active = t.id)}
      >
        {t.label}
      </button>
    {/each}
  </div>

  <p class="caption">{tab.caption}</p>
  <pre><code>{tab.code}</code></pre>
</div>

<style>
  .hub {
    background: var(--ink);
    color: var(--paper-lo);
    border: 1px solid var(--ink);
    box-shadow: 10px 10px 0 rgba(23, 20, 13, 0.1);
    min-width: 0;
  }

  .chrome {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    padding: 0.7rem 0.95rem;
    border-bottom: 1px solid rgba(243, 239, 228, 0.16);
  }

  .dots {
    display: flex;
    gap: 5px;
  }

  .dots span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: rgba(243, 239, 228, 0.28);
  }

  .dots span:first-child {
    background: var(--rust);
  }

  .title {
    color: rgba(243, 239, 228, 0.56);
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .copy {
    background: transparent;
    border: 1px solid rgba(243, 239, 228, 0.3);
    color: var(--paper-lo);
    padding: 0.25rem 0.6rem;
    font-size: 0.56rem;
    transition: background 140ms ease, color 140ms ease;
  }

  .copy:hover {
    background: var(--paper-lo);
    color: var(--ink);
  }

  .tabbar {
    display: flex;
    flex-wrap: wrap;
    border-bottom: 1px solid rgba(243, 239, 228, 0.16);
  }

  .tabbar button {
    background: transparent;
    border: 0;
    border-right: 1px solid rgba(243, 239, 228, 0.16);
    color: rgba(243, 239, 228, 0.52);
    font-family: var(--mono);
    font-size: 0.6rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    padding: 0.75rem 1rem;
  }

  .tabbar button.active {
    color: var(--paper-hi);
    background: rgba(243, 239, 228, 0.07);
    box-shadow: inset 0 -2px 0 var(--rust);
  }

  .caption {
    padding: 0.9rem 1.1rem 0;
    font-size: 0.86rem;
    line-height: 1.5;
    color: rgba(243, 239, 228, 0.6);
  }

  pre {
    margin: 0;
    padding: 1rem 1.1rem 1.4rem;
    overflow-x: auto;
  }

  code {
    font-family: var(--mono);
    font-size: 0.74rem;
    line-height: 1.7;
    color: var(--paper-hi);
    white-space: pre;
  }

  @media (max-width: 620px) {
    code {
      font-size: 0.65rem;
    }
  }
</style>
