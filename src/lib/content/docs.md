# ScruplePay Setup Guide

ScruplePay is free, open-source checkout software that lets your business accept **Scruple (`XSL` / `℈`)** payments online, by invoice, or at the counter—with **0% processing fees**, instant confirmation, and no chargebacks.

> **Not technical?** You can send this page directly to your web developer or IT administrator—it takes about 10 minutes to install on a standard $5–$10/month cloud server, and everything after installation happens through a simple browser dashboard.

Under the hood, ScruplePay supports **Instant Digital Cash** (fast everyday checkouts, enabled by default) alongside **Direct Transfers** straight into an offline savings vault or built-in store wallet. All technical setup, security, and server options are covered below.

## Quickstart with Docker Compose

The default Compose stack builds and runs both the upstream Scruple validating node (`scruple-node`, pinned `v0.0.2`) and `scruple-pay`, and passes optional `SCRUPLE_MINT_URL` / `SCRUPLE_MINT_URLS` through to connect to a local or external `scruple-mint` federation.

```bash
git clone https://github.com/scruple-money/scruple-pay.git
cd scruple-pay
cp .env.example .env
# Edit .env to set SCRUPLEPAY_PUBLIC_URL, optional SCRUPLE_MINT_URL (or SCRUPLE_MINT_URLS)
# for SIP-0002 ecash, and SCRUPLE_NETWORK if using testnet/devnet
docker compose up -d
```

1. Wait for both containers to report healthy (`docker compose ps`).
2. Open `http://localhost:8080` (or your configured `SCRUPLEPAY_PUBLIC_URL`) to complete first-run admin bootstrap and create your initial store. You can optionally provide a `scruple-mint` URL right during setup (if joining fails, setup surfaces `ecash_setup_error`, rolls back any freshly created wallet file so your one-time 24-word mnemonic is preserved for retry, and warns you in the UI).
3. Under **Store -> Wallet**:
   - **Ecash Wallet (Default Payment Method):** Join one or more trusted `scruple-mint` federations (pre-filled from `SCRUPLE_MINT_URL` / `SCRUPLE_MINT_URLS` if configured) and back up the store's 24-word ecash recovery phrase offline. Once at least one mint is joined and enabled, the store can immediately create and settle instant ecash invoices—even without an on-chain wallet configured.
   - **On-Chain Wallet (Optional / Dual-Rail):** Optionally configure a watch-only address pool, static/multisig cold address, or hot wallet to also accept on-chain `XSL` on dual-rail or on-chain-only invoices.
4. Enable **TOTP 2FA** under **Account Security** (`/admin/security`) before sending/melting ecash or sending from an on-chain hot wallet.

### Production HTTPS Reverse Proxy

Place ScruplePay behind a TLS-terminating reverse proxy (Caddy, Nginx, or Traefik):

- Set `SCRUPLEPAY_PUBLIC_URL=https://pay.example.com`
- Set `SCRUPLEPAY_BIND_HOST=127.0.0.1`
- Keep `SCRUPLEPAY_ALLOW_LOCAL_WEBHOOKS=false` and `SCRUPLE_MINT_ALLOW_LOCAL=false`

Session cookies automatically set the `Secure` attribute whenever `SCRUPLEPAY_PUBLIC_URL` starts with `https://`.

**Caddy example:**

```caddy
pay.example.com {
    reverse_proxy 127.0.0.1:8080 {
        flush_interval -1
    }
}
```

> Setting `flush_interval -1` (or disabling proxy buffering in Nginx with `proxy_buffering off;`) ensures Server-Sent Events (`/api/v1/checkout/:id/events`) reach customers immediately with zero latency.

### Default Ports & Volumes

| Component | Port / Volume | Exposure |
| --- | --- | --- |
| `scruple-pay` HTTP | `SCRUPLEPAY_BIND_PORT` (default `8080`) | Published to `SCRUPLEPAY_BIND_HOST` |
| `scruple-node` P2P | `SCRUPLE_P2P_PORT` (`18333` mainnet/devnet, `28333` testnet) | Published to `SCRUPLE_P2P_BIND` (disable with `SCRUPLE_NO_LISTEN=true`) |
| `scruple-node` RPC | `SCRUPLE_RPC_PORT` (`18332` mainnet/devnet, `28332` testnet) | **Internal Docker bridge only — never published to host** |
| `scruple-node-data` | `/data` on `scruple-node` | Persistent chain DB (`chain.redb`), txindex, peers |
| `scruple-cookie` | `/cookie` (RW on node, RO on ScruplePay) | Shared mode-`0600` RPC `.cookie` (UID/GID `1000:1000`) |
| `scruplepay-data` | `/data` on `scruple-pay` | SQLite database (`scruplepay.db`), encrypted per-store ecash wallets (`ecash/<store_id>/wallet.json`), and `.master_key` (`0600`) |

## External Scruple Node Setup

If you already run a validating Scruple node (must be started with `--txindex`, which is mutually exclusive with `--prune`), use the standalone external-node Compose file instead of booting an embedded node:

```bash
# Configure SCRUPLE_NETWORK, SCRUPLE_RPC_URL, SCRUPLE_RPC_COOKIE_PATH or SCRUPLE_RPC_TOKEN,
# and optional SCRUPLE_MINT_URL / SCRUPLE_MINT_URLS in .env
docker compose -f docker-compose.external-node.yml up -d
```

- **Cookie File (Recommended on same host):** Mount your node's `.cookie` read-only into `/cookie/.cookie:ro` (readable by UID/GID `1000:1000`) and set `SCRUPLE_RPC_COOKIE_PATH=/cookie/.cookie`. ScruplePay caches the token in memory and automatically re-reads `.cookie` and retries once on HTTP `401` whenever the node restarts.
- **Static Token:** Set `SCRUPLE_RPC_TOKEN=<64-hex-cookie>` in `.env` or configure and test the connection live under **Admin -> Node Settings** (stored AES-256-GCM encrypted in SQLite).

## SIP-0002 Ecash Wallet (Default Payment Method)

New stores default to **`default_payment_method = "ecash"`** with both **Ecash (`ecash_enabled = true`)** and **On-Chain (`onchain_enabled = true`)** enabled, configurable per store under **Admin -> Store Settings** or overridden per invoice via the API.

| Rail | Finality | Minimum Amount | Protocol / Custody |
| --- | --- | --- | --- |
| **Ecash (Default)** | **Instant** (immediate swap-on-receipt with ML-DSA-65 quorum attestation) | `2 grains` (merchant absorbs `1 grain` swap fee) | SIP-0002 v1.1 (`scruple-mint` BFT federation, Winterfell FRI STARKs, encrypted per-store wallet) |
| **On-Chain XSL** | `0-conf` default (FSS-RBF + `dsproofs`) or `1–12` blocks (~5 min/block) | `5,000 grains` (`0.00005 XSL` dust floor) | Watch-only Cold (`address_pool`, `static_address` / `v2` multisig) or Optional `hot_wallet` |

`scruple-mint` implements **SIP-0002 v1.1** (100% pure Rust, 100% post-quantum — **not Cashu**). There are no Cashu keysets or power-of-2 blind signatures: notes carry arbitrary integer grain amounts inside BLAKE3 commitments in depth-28 append-only Merkle trees, spent with **Winterfell FRI STARK proofs** and verified against `>= M` NIST FIPS-204 **ML-DSA-65** guardian signatures over `EpochAttestation`.

### Connecting & Allowlisting Mints

- Set `SCRUPLE_MINT_URL` and/or comma-separated `SCRUPLE_MINT_URLS` in `.env` (all configured guardian URLs are deduplicated and pre-filled together for multi-guardian BFT failover), or join any trusted federation directly under **Admin -> Wallet -> Ecash**.
- **Explicit Allowlist (No Auto-Join):** Every mint must be explicitly joined and allowlisted by a store `owner` (or global `admin`). Untrusted mints referenced inside customer-submitted `scashA...` tokens are never auto-joined (`400 ECASH_UNTRUSTED_MINT`).
- **Local / Private Mints:** On `mainnet` and `testnet`, `https://` and public IPs are required unless `SCRUPLE_MINT_ALLOW_LOCAL=true` is explicitly set (`devnet` defaults to `true`, independent of `SCRUPLEPAY_ALLOW_LOCAL_WEBHOOKS`). Link-local and cloud metadata IPs (`169.254.0.0/16`, `fe80::/10`, `::ffff:169.254.0.0/112`) are **always** blocked.

### Merchant Ecash Operations (`Admin -> Wallet -> Ecash`)

- **Encrypted Per-Store Wallet & WAL Recovery:** Each store's SIP-0002 wallet lives in `<data_dir>/ecash/<store_id>/wallet.json` (directory mode `0700`, file mode `0600`), encrypted with a store-specific key derived from `SCRUPLEPAY_MASTER_KEY` / `.master_key`. Interrupted operations reconcile automatically at startup via background `recover_pending()` and a consolidation WAL.
- **Balances, Reserves & Soft Caps:** Inspect per-mint balances, unspent note count, `max_single_send` (4-input cap), federation status, proof-of-reserves health (`/v1/reserves`), and configurable per-mint soft balance caps (default `10,000 XSL`).
- **Receive & L1 Minting:** Manually redeem `scashA...` bearer tokens into the store wallet, or deposit L1 `XSL` via `mint-quote` / `mint-claim`.
- **Send & Melt (Owner + Live TOTP 2FA Required):** Issue outgoing `scashA...` bearer tokens (`POST .../ecash/send`, minimum `1 grain`) or melt ecash directly to an L1 `xsl1...` cold/treasury address (`POST .../ecash/melt`, `batched` or `immediate`, minimum `5,000 grains`), with background watcher polling (`PENDING -> AWAITING_REFILL -> BROADCAST -> CONFIRMED | REFUNDED`).
- **4-Input Note Consolidation & Retired-Tree Migration:** Because SIP-0002 caps each swap/melt at `4` input notes (`MAX_SWAP_INPUTS = 4`), ScruplePay surfaces fragmented notes (`notes_needing_consolidation`) with one-click **Consolidate** (merging 4 small notes into 1 larger note) and alerts when sunsetting Merkle trees need **Migrate** before pruning.
- **Persistent Transaction Ledger:** Every `checkout_receive`, `checkout_unapplied`, `admin_receive`, `send_token`, `melt`, `mint`, `consolidate`, and `migrate` event is recorded in SQLite (`ecash_transactions`).

## On-Chain XSL Wallet Modes

Scruple uses post-quantum SQIsign (`sqisign-rs`), which does not have elliptic-curve xpub or view-key derivation, and `scruple node` deliberately exposes zero wallet RPCs. ScruplePay supports three per-store on-chain wallet modes so you can choose your exact L1 custody model alongside ecash:

| Mode | Private Keys on Server | Unique Address per Invoice | Built-in Send / Sweep | Best For |
| --- | --- | --- | --- | --- |
| `address_pool` | **None (Cold / Watch-Only)** | Yes (from pre-imported pool) | No | Production stores prioritizing cold-storage security |
| `static_address` | **None (Cold / Watch-Only)** | No (unique amount enforced) | No | Treasury / native `v2` M-of-N multisig vaults & low concurrency |
| `hot_wallet` | **AES-256-GCM Encrypted Seed** | Yes (automatic BIP-39 HD derivation) | Yes (**Owner + 2FA required**) | Zero-maintenance address derivation & operational balances |

### Mode 1: Watch-Only Address Pool (Recommended Cold Wallet)

Zero private keys or seeds ever touch the server. Generate a batch of receiving addresses on an offline or separate device using the official `scruple` CLI (or Scruple GUI / Android):

```bash
# 1. Create an encrypted HD wallet on your cold/merchant machine (back up the 24-word mnemonic!)
scruple wallet new --wallet merchant.json --encrypt

# 2. Derive fresh receiving addresses (repeat as needed, e.g. 50-200)
for i in $(seq 1 50); do
  scruple wallet new --wallet merchant.json
done

# 3. Export checksummed Bech32m addresses (use --network testnet or devnet if applicable)
scruple wallet list --network mainnet --wallet merchant.json
```

Paste the resulting `xsl1p...` addresses (newline- or comma-separated) into **Admin -> Wallet -> Import Addresses**. ScruplePay verifies every Bech32m checksum and network prefix, calls `seen_addresses` on your node to skip any address already seen on-chain or in the mempool, and atomically assigns one unused address per invoice. The dashboard warns when available addresses drop to or below `low_pool_threshold` (default `20`).

### Mode 2: Watch-Only Static Address & Native v2 Multisig Vault

Zero private keys or seeds touch the server. For treasury vaults or low-concurrency checkouts (or as a melt destination for ecash balances), switch the store wallet mode to `static_address` and enter either a single cold `v1` address (`xsl1p...`) or a native `v2` M-of-N SQIsign multisig address (`xsl1z...`):

```bash
# Each cosigner exports their 83-byte SQIsign public key hex (166 hex chars)
scruple wallet pubkey --wallet cosigner1.json
scruple wallet pubkey --wallet cosigner2.json
scruple wallet pubkey --wallet cosigner3.json

# Derive a canonical 2-of-3 Bech32m multisig address
scruple multisig address \
  --network mainnet \
  --threshold 2 \
  --pubkey <pubkey1_hex> \
  --pubkey <pubkey2_hex> \
  --pubkey <pubkey3_hex>
```

Paste the resulting `xsl1z...` address into **Admin -> Wallet -> Static Address**. To guarantee unambiguous payment attribution, ScruplePay rejects concurrent active invoices on the same static address that share an identical `amount_grains` (`409 Conflict`, `STATIC_ADDRESS_AMOUNT_CONFLICT`).

### Mode 3: Optional Per-Store Hot Wallet (BIP-39 HD)

For stores wanting automatic infinite address derivation and built-in coin sweeping without manually refilling an address pool, a store `owner` (or global `admin`) can initialize a per-store **Hot Wallet** under **Admin -> Wallet**:

- **Create New Hot Wallet:** Generates a 24-word English BIP-39 recovery phrase (`scruple v0.0.2` HD-compatible: `BLAKE3("scruple-hd-v1" || master_seed || index_u32_le)` -> `ChaCha20Rng` -> SQIsign Round-3 Level 1). The 24-word phrase is shown **once** and never persisted in plaintext.
- **Import Existing Seed:** Paste an existing BIP-39 Scruple recovery phrase; ScruplePay runs a `seen_addresses` gap scan across receive (even indices `0, 2, 4...`) and change (odd indices `1, 3, 5...`) paths to restore address indexes automatically.
- **Automatic Invoice Derivation:** Every invoice created via Admin UI, REST API, or MCP derives and caches the next unused even HD receive address.
- **Balance, Receive, History & Send:** Live breakdown of confirmed spendable, unconfirmed incoming/outgoing, and immature coinbase `XSL`, recommended mempool fee rate (`gr/B`), offline receive QR codes, full transaction history, and **2FA-protected Send / Send Max** with canonical consensus sorting, `5,000 grains` dust floor enforcement, `>= 1 gr/B` relay fee validation, and per-store spend locking.
- **Key Isolation:** Only the 64-byte master seed is stored encrypted at rest with **AES-256-GCM**. Derived public keys and addresses are cached in SQLite; secret signing keys are derived ephemerally into `zeroize` memory only during spend signing. API keys and MCP endpoints can **never** create/import hot wallets or send coins.

## Two-Factor Authentication (TOTP 2FA)

ScruplePay includes built-in **RFC 6238 TOTP 2FA** (HMAC-SHA1, 6 digits, 30-second window, ±1 step clock drift tolerance) compatible with Aegis, 1Password, Authy, Google Authenticator, and standard TOTP apps.

- **Enrollment (`/admin/security`):** Generate a 20-byte CSPRNG secret, scan the offline `otpauth://totp/ScruplePay:...` QR code (or copy the Base32 key), and confirm with a live 6-digit code. Enabling 2FA generates **10 single-use recovery codes** (`XXXXX-XXXXX`), displayed **once** and stored strictly as salted SHA-256 hashes.
- **Two-Step Login Enforcement:** When enabled on an account, `POST /api/admin/auth/login` returns a short-lived 5-minute `challenge_token` (max 5 attempts) instead of a session cookie. Complete sign-in via `POST /api/admin/auth/login/2fa` with either a live 6-digit TOTP code or a single-use recovery code.
- **Mandatory on Outgoing Ecash Sends, Melts & Hot-Wallet Spends:** Issuing outgoing ecash bearer tokens (`POST .../ecash/send`), melting ecash to an L1 address (`POST .../ecash/melt`), or sending funds from an on-chain hot wallet **strictly requires** the store `owner` (or global `admin`) to have 2FA enabled and supply a fresh, live 6-digit TOTP code on every operation. Recovery codes are **never** accepted to authorize spends or melts.
- **Custody-Altering Ecash Mutations (When 2FA Is Enabled):** Once TOTP 2FA is enabled on an account, importing a 24-word ecash mnemonic (`POST .../ecash/init` with `mnemonic`) and modifying the store's mint allowlist (`POST / PATCH / DELETE .../ecash/mints`) also require a live 6-digit TOTP code (`totp_code` in JSON or `X-TOTP-Code` header) and record entries in `audit_logs`. When 2FA is not yet enabled, fresh-store onboarding remains unblocked.
- **Atomic Anti-Replay:** Each accepted 30-second TOTP time-step is recorded atomically in SQLite (`totp_last_used_step`), preventing code replay within the same or earlier time window.

## Hosted Checkout & Live SSE Events

Every created invoice receives a public hosted checkout page at `{SCRUPLEPAY_PUBLIC_URL}/i/{invoice_id}`, defaulting to **Ecash (Instant)** whenever the store has an enabled `scruple-mint` federation, with a clean tab switcher to **On-Chain XSL** on dual-rail invoices (or single-rail for ecash-only / on-chain-only stores).

- **Ecash Checkout (Default):** Displays accepted federation details, exact `XSL` / `grains` amount, offline SIP-0002 payment request QR (`scruple-ecash:<fed_id>?amount=<grains>&mint=<url>&memo=<inv_id>`), copyable `scruple-cash send` CLI helper, and a `scashA...` bearer token submission box (`POST /api/v1/checkout/{invoice_id}/ecash`). Tokens are pre-checked via `/v1/checkstate`, swapped immediately via `POST /v1/swap`, verified against `>= M` ML-DSA-65 guardian signatures, and settled instantaneously (0 L1 confirmations). Merchants absorb the `1 grain` swap fee so customers send the exact invoice amount; underpayments are rejected **before** swapping so the customer's token stays unspent.
- **On-Chain XSL Checkout:** Rendered completely offline using `scruple:<bech32m_addr>?amount=<trimmed_decimal_XSL>` QR codes, instant `0-conf` settlement by default (backed by FSS-RBF and `dsproofs` monitoring, configurable `0–12`), and double-spend protection blocking 0-conf whenever a conflict proof exists.
- **Exact Grain Accounting:** `1 XSL = 100,000,000 grains`. Every API response includes both integer `*_grains` fields and exact decimal `*_xsl` strings. Minimum invoice amount is `2 grains` for ecash-only invoices and `5,000 grains` (`0.00005 XSL`) for on-chain invoices.
- **Live Server-Sent Events:** Checkout tabs subscribe to `GET /api/v1/checkout/{invoice_id}/events` (`text/event-stream`), receiving an immediate full snapshot (`event: invoice`), instant pushes on every ecash swap or mempool/block/status transition, and `: keep-alive` comments every 15 seconds.

### Invoice Lifecycle States

| Status | Meaning |
| --- | --- |
| `new` | Created and awaiting ecash redemption or on-chain payment before `expires_at`. |
| `processing` | On-chain payment seen in mempool (`received_grains >= min_due`), waiting for `required_confirmations` (or `>= 1` if `double_spend_detected`). |
| `settled` | Terminal success (`paid_method: "ecash"` on instant swap-on-receipt, or `paid_method: "onchain"` at 0-conf / `required_confirmations`). |
| `expired` | Expiry deadline reached with `0` grains received. Dedicated L1 pool addresses remain watched for 15 minutes to catch late payments. |
| `invalid` | Flagged with `status_reason` (`underpaid`, `paid_after_expiry`, `payment_dropped`) or manually invalidated by an admin. |

## Merchant REST API

Create a store-scoped API key in **Admin -> API Keys**. Every key is prefixed with `sp_`, displayed once on creation, and stored as a SHA-256 hash.

| Scope | Permissions |
| --- | --- |
| `store:read` | Read store metadata, ecash mint readiness/balance, wallet pool summary, and node status |
| `invoices:read` | Fetch and list invoices, `paid_method`, `ecash` details, and payments |
| `invoices:write` | Create new ecash, on-chain, or dual-rail invoices |
| `webhooks:manage` | List, create, update, delete, rotate secrets, test, and redeliver webhooks |
| `mcp:access` | Authenticate to `POST /mcp` (tool calls also enforce their domain scopes) |

Every running instance exposes its machine-readable OpenAPI 3.1 schema at `GET /api/v1/openapi.json` and built-in interactive API docs at `GET /api/docs`.

### Creating an Invoice

Pass either `amount_xsl` (exact decimal string, up to 8 decimals) OR `amount_grains` (integer — minimum `2` grains for ecash-only invoices when ecash is enabled; `5,000` grains for on-chain invoices), never both. New invoices inherit store defaults (`default_payment_method = "ecash"`, dual-rail when both rails are configured) and accept optional `payment_methods` (`["ecash"]`, `["onchain"]`, or `["ecash", "onchain"]`) and `default_payment_method` overrides:

```bash
curl -sS -X POST "https://pay.example.com/api/v1/stores/${STORE_ID}/invoices" \
  -H "Authorization: Bearer sp_your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "amount_xsl": "2.5",
    "order_id": "ORD-1042",
    "description": "Mechanical Keyboard",
    "expiry_secs": 900,
    "redirect_url": "https://shop.example.com/orders/ORD-1042/thanks"
  }'
```

### Submitting an Ecash Token (Public Checkout API)

Custom checkout integrations can submit a customer's `scashA...` SIP-0002 bearer token directly (dedicated `10 req/min/IP` rate limit, no API key required):

```bash
curl -sS -X POST "https://pay.example.com/api/v1/checkout/${INVOICE_ID}/ecash" \
  -H "Content-Type: application/json" \
  -d '{"token": "scashA..."}'
```

On success (`200 OK`), returns the settled `invoice` (`paid_method: "ecash"`) and cryptographic swap `receipt`. In the rare event a swap succeeds on the mint after a concurrent invoice state conflict (such as simultaneous on-chain settlement), ScruplePay unconditionally persists the funds in `ecash_transactions` (`checkout_unapplied`) and returns `409 Conflict` with `ECASH_CONFLICT_AFTER_SWAP` and the receipt ID. See the full [API & MCP Reference](/api/) for all endpoints and error codes.

## Signed Webhooks (HMAC-SHA256)

ScruplePay dispatches signed `POST` JSON notifications for `invoice.created`, `invoice.processing`, `invoice.settled`, `invoice.expired`, `invoice.invalid`, and `webhook.test`. Settled invoice payloads include `paid_method: "ecash" | "onchain"` and full payment receipts.

### Delivery Headers

- `X-ScruplePay-Event`: Event name (e.g. `invoice.settled`)
- `X-ScruplePay-Delivery`: Unique delivery ID (`whd_...`)
- `X-ScruplePay-Timestamp`: Unix timestamp in seconds
- `X-ScruplePay-Sig`: `sha256=<lowercase_hex(HMAC-SHA256(secret, "{timestamp}.{raw_body}"))>`

### Retry Schedule & SSRF Guards

- **8 Attempts:** Immediate (`0s`), `+30s`, `+2m`, `+10m`, `+30m`, `+2h`, `+6h`, `+12h`. HTTP `2xx` within `10s` succeeds; after attempt 8, delivery is marked `dead` and can be manually redelivered from the dashboard or API.
- **SSRF Protection:** Hostnames are DNS-resolved prior to connecting, checked against loopback, RFC1918, link-local, cloud metadata (`169.254/16`), CGNAT, and ULA denylists, IP-pinned on the HTTP client to stop DNS rebinding, and delivered with redirects disabled.

### Node.js Verification

```js
import crypto from "node:crypto";

export function verifyScruplePayWebhook(rawBody, headers, secret, maxSkewSecs = 300) {
  const ts = headers["x-scruplepay-timestamp"];
  const sig = headers["x-scruplepay-sig"];
  if (!ts || !sig || !sig.startsWith("sha256=")) return false;

  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - Number(ts)) > maxSkewSecs) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${ts}.${rawBody}`)
    .digest("hex");

  const actual = sig.slice("sha256=".length);
  const a = Buffer.from(actual, "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
```

### Python Verification

```python
import hashlib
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
    return hmac.compare_digest(sig.removeprefix("sha256="), expected)
```

## Native MCP Server

ScruplePay exposes a **Model Context Protocol (MCP)** server over Streamable HTTP (JSON-RPC 2.0 `2025-03-26`) at `POST /mcp`. Mint an API key with `mcp:access` plus the domain scopes you want to grant (`store:read`, `invoices:read`, `invoices:write`, `webhooks:manage`).

```json
{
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
```

| Tool | Required Scope | Purpose |
| --- | --- | --- |
| `get_store_info` | `store:read` | Store configuration, default payment method (`ecash`/`onchain`), ecash mint readiness & balance, and on-chain wallet pool counts |
| `create_invoice` | `invoices:write` | Create a new ecash/on-chain invoice (optional `payment_methods` / `default_payment_method`) and return `checkout_url`, `ecash` details, and nullable `payment_address` / `payment_uri` |
| `get_invoice` | `invoices:read` | Fetch invoice status, `paid_method`, `ecash` details, confirmations, and detected ecash/on-chain payments |
| `list_invoices` | `invoices:read` | Filter and list store invoices by status or `order_id` (including `paid_method`) |
| `get_node_and_wallet_status` | `store:read` | Live Scruple node sync/height/network/dsproofs + store ecash mint status/balance & on-chain wallet pool health |
| `list_webhooks` | `webhooks:manage` | List store webhooks and delivery summary |
| `create_webhook` | `webhooks:manage` | Register a webhook endpoint and return its signing secret |
| `test_webhook` | `webhooks:manage` | Dispatch a signed `webhook.test` event immediately |

> **Security boundary:** MCP tools and Merchant API keys are strictly read-only for wallet status—they can **never** access ecash notes or seeds, inspect hot-wallet master seeds, or initiate outgoing sends or melts.

## Environment Configuration

Copy `.env.example` to `.env` before running Docker Compose. All variables and defaults:

| Variable | Default | Description |
| --- | --- | --- |
| `SCRUPLEPAY_PUBLIC_URL` | `http://localhost:8080` | Public base URL for `checkout_url` links and automatic `Secure` cookie detection. |
| `SCRUPLEPAY_BIND_HOST` | `0.0.0.0` | Host interface published by Docker Compose (`127.0.0.1` behind reverse proxy). |
| `SCRUPLEPAY_BIND_PORT` | `8080` | Host HTTP port published by Docker Compose. |
| `SCRUPLEPAY_BIND_ADDR` | `0.0.0.0:8080` | Internal Rust HTTP bind address. |
| `SCRUPLEPAY_DATA_DIR` | `./data` (`/data` in Docker) | Persistent directory for `scruplepay.db`, encrypted `ecash/<store_id>/wallet.json`, and `.master_key`. |
| `SCRUPLEPAY_DATABASE_URL` | `sqlite://<data_dir>/scruplepay.db?mode=rwc` | Optional SQLite URL override. |
| `SCRUPLEPAY_STATIC_DIR` | `./frontend/dist` | Path to compiled Svelte 5 frontend bundle. |
| `SCRUPLEPAY_MASTER_KEY` | *(auto-generated `.master_key`)* | 32-byte (64-hex) AES-256-GCM master key encrypting ecash wallets, hot-wallet seeds, TOTP secrets, webhook secrets, and RPC tokens (`openssl rand -hex 32`). |
| `SCRUPLEPAY_SECURE_COOKIES` | *(auto from HTTPS)* | Explicitly force `Secure` cookie attribute (`true`/`false`). |
| `SCRUPLEPAY_ALLOW_LOCAL_WEBHOOKS` | `false` | Opt-in for local devnet webhook testing. Keep `false` in production. |
| `SCRUPLEPAY_POLL_INTERVAL_MS` | `3000` | Chain & pending-melt watcher poll interval in milliseconds. |
| `SCRUPLEPAY_WEBHOOK_POLL_INTERVAL_MS` | `2000` | Webhook delivery worker poll interval in milliseconds. |
| `SCRUPLE_MINT_URL` | *(optional)* | Default `scruple-mint` guardian URL pre-filled in Admin -> Wallet -> Ecash and usable during first-run setup. |
| `SCRUPLE_MINT_URLS` | *(optional)* | Comma-separated guardian gateway URLs for multi-guardian BFT failover (deduplicated with `SCRUPLE_MINT_URL`). |
| `SCRUPLE_MINT_ALLOW_LOCAL` | `false` (`true` on `devnet`) | Opt-in for `http://` or loopback/private `scruple-mint` URLs on `testnet`/`mainnet`. Link-local/cloud metadata IPs remain unconditionally blocked. |
| `SCRUPLE_NODE_MODE` | `embedded` | `embedded` (bundled `scruple-node`) or `external`. |
| `SCRUPLE_NETWORK` | `mainnet` | `mainnet`, `testnet`, or `devnet`. |
| `SCRUPLE_REF` | `v0.0.2` | Pinned upstream Scruple tag built for the embedded node image. |
| `SCRUPLE_P2P_PORT` | `18333` | Node P2P port (`18333` mainnet/devnet, `28333` testnet). |
| `SCRUPLE_RPC_PORT` | `18332` | Internal-only RPC port (`18332` mainnet/devnet, `28332` testnet). |
| `SCRUPLE_RPC_URL` | *(external mode)* | HTTP JSON-RPC URL of your external validating node (`--txindex`). |
| `SCRUPLE_RPC_COOKIE_PATH` | `/cookie/.cookie` | Path to mounted node `.cookie` file (auto-reloaded on HTTP 401). |
| `SCRUPLE_RPC_TOKEN` | *(optional)* | Static 64-hex RPC cookie token for external nodes. |
| `RUST_LOG` | `scruplepay=info,tower_http=info` | Tracing log filter. |

## Security, Backups & Operations

### Critical Backups

- **Offline 24-Word Recovery Phrases (Ecash & Hot Wallets):** Displayed once at ecash wallet or on-chain hot-wallet creation and never stored in plaintext on the server. Keep offline paper or metal backups so you can always recover funds.
- **Master Key (`.master_key` / `SCRUPLEPAY_MASTER_KEY`):** Auto-generated with Unix mode `0600` if unset. Losing this key makes encrypted per-store ecash wallets (`ecash/<store_id>/wallet.json`), hot-wallet seeds, TOTP 2FA secrets, webhook signing secrets, and external node RPC tokens unreadable. Back it up securely alongside your database and offline 24-word seeds.

### Operational Security Checklist

1. Terminate TLS in Caddy, Nginx, or Traefik with `SCRUPLEPAY_PUBLIC_URL=https://...` and `SCRUPLEPAY_BIND_HOST=127.0.0.1`.
2. Keep only operational balances in ecash and hot wallets—set per-mint soft balance caps (`10,000 XSL` default) and periodically melt ecash or sweep hot-wallet balances into a cold watch-only address or native `v2` multisig vault.
3. Enable RFC 6238 TOTP 2FA on every store owner and global admin account (mandatory for outgoing ecash sends, melts, and hot-wallet spends, and protects mint allowlist changes & mnemonic imports once enabled).
4. Never expose the Scruple node RPC port (`18332` / `28332`) to the public internet, and keep `SCRUPLEPAY_ALLOW_LOCAL_WEBHOOKS=false` and `SCRUPLE_MINT_ALLOW_LOCAL=false` in production.
5. Report security vulnerabilities privately via [GitHub Security Advisories](https://github.com/scruple-money/scruple-pay/security/advisories/new) — never in public issues.

## Local Development & Verification

### Prerequisites

- Rust (`rustc` / `cargo` 1.80+) and `git` (for fetching pinned `scruple-mint` git crates)
- Node.js 22+ and `npm`
- Local `scruple` binary (`cargo build --release --bin scruple` from `github.com/scruple-money/scruple`)
- Optional local `scruple-mint` federation (`github.com/scruple-money/scruple-mint`) for live SIP-0002 ecash testing

### `scruple-mint` Pinning & Local Override

`backend/Cargo.toml` pins `scruple-cash-core`, `scruple-cash-zk`, `scruple-cash-wallet` (and dev-deps `scruple-mint-api`, `scruple-mint-fed`) to a specific GitHub commit `rev` of `scruple-mint`, so standalone builds, CI, and `docker build .` work without a sibling checkout. When co-developing against a local `../scruple-mint` directory, add an untracked `.cargo/config.toml` patch override:

```toml
[patch."https://github.com/scruple-money/scruple-mint.git"]
scruple-cash-core = { path = "../scruple-mint/crates/scruple-cash-core" }
scruple-cash-zk = { path = "../scruple-mint/crates/scruple-cash-zk" }
scruple-cash-wallet = { path = "../scruple-mint/crates/scruple-cash-wallet" }
scruple-mint-api = { path = "../scruple-mint/crates/scruple-mint-api" }
scruple-mint-fed = { path = "../scruple-mint/crates/scruple-mint-fed" }
```

### One-Command Devnet Launch

```bash
# Optionally pass SCRUPLE_MINT_URL (or SCRUPLE_MINT_URLS) for local devnet ecash
SCRUPLE_MINT_URL=http://127.0.0.1:8090 ./scripts/dev-local.sh
```

This starts an isolated `scruple node --network devnet --txindex --no-listen --no-dns-seeds`, passes configured mint URLs through, prints ready-to-paste devnet ecash (`scruple-cash send`) and on-chain wallet/mine/send helpers, builds `frontend/dist` if missing, and launches `scruplepay` on `http://127.0.0.1:8080` with `SCRUPLEPAY_ALLOW_LOCAL_WEBHOOKS=true`.

### Verification Suite

```bash
# Backend formatting, lints & integration tests
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test --locked

# Frontend typecheck & production bundle
cd frontend && npm run check && npm run build

# Docker Compose syntax validation
docker compose config --quiet
docker compose -f docker-compose.external-node.yml config --quiet
```
