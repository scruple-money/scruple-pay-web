# ScruplePay Architecture Specification

ScruplePay is an open-source, self-hosted payment processor and hosted checkout server built exclusively for the **Scruple (`XSL` / `℈`)** cryptocurrency, supporting **SIP-0002 post-quantum Ecash (`scruple-mint`) as the default payment method** alongside **On-Chain XSL** (watch-only cold wallets or optional per-store hot wallet).

## 1. Design Principles & Tech Stack

- **Ecash-First with Full On-Chain Fallback:** New stores default to **SIP-0002 Ecash (`default_payment_method = "ecash"`)** backed by merchant-allowlisted `scruple-mint` BFT federations for instant, sub-dust-capable checkout finality (verified via Winterfell FRI STARK proofs and NIST FIPS-204 ML-DSA-65 quorum attestations), while preserving full **On-Chain XSL** support (`address_pool`, `static_address` / native `v2` M-of-N multisig, and optional `hot_wallet`) — either dual-rail or single-rail.
- **Zero Modifications to Upstream Scruple Software:** Integrates exclusively with the upstream `scruple` validating node (`github.com/scruple-money/scruple`, pinned `v0.0.2`) over its native HTTP/1.1 JSON-RPC interface, and with `scruple-mint` federations (`github.com/scruple-money/scruple-mint`, SIP-0002 v1.1) via the pure-Rust `scruple-cash-{core,zk,wallet}` client crates over HTTP/JSON.
- **Minimal-Ops Single Binary:** One Rust binary serves the Merchant REST API, SSE checkout stream, Streamable HTTP MCP server, webhook delivery worker, chain & melt watcher, encrypted per-store ecash wallet service, and compiled Svelte 5 frontend bundle. SQLite in WAL mode eliminates external database operations.

| Layer | Choice | Notes |
| --- | --- | --- |
| Backend | Rust (`edition = "2021"`), Axum `0.8`, Tokio `1` | Pure Rust including `sqisign-rs`, Winterfell FRI STARKs, and ML-DSA-65 (zero C/CMake deps) |
| Ecash (L2 Default) | `scruple-cash-core`, `scruple-cash-zk`, `scruple-cash-wallet` (SIP-0002 v1.1) | Pure-Rust post-quantum ecash client SDK talking HTTP/JSON to external `scruple-mint` guardians |
| Database | SQLite via SQLx `0.8` | WAL mode, `foreign_keys = ON`, `busy_timeout = 5000ms`, embedded migrations (`0001`–`0003`) |
| Frontend | Svelte 5 + Vite + TypeScript | Static build (`frontend/dist`) served by Axum with SPA fallback; offline QR |
| Node (L1) | Upstream `scruple node` (`v0.0.2`) | Embedded Docker service or external node, `--txindex` enabled |
| Auth & Crypto | `argon2`, `aes-gcm`, `hmac`/`sha2`, `blake3`, `bip39`, `zeroize`, `subtle` | Constant-time checks, RFC 6238 TOTP 2FA, zero hardcoded secrets |

## 2. SIP-0002 Ecash Protocol & Federation Architecture

ScruplePay integrates with `scruple-mint` (**SIP-0002 v1.1** — 100% pure Rust, 100% post-quantum; **not Cashu**, with no Cashu keysets or power-of-2 blind signatures):

- **Arbitrary-Amount Notes & STARK Spends:** Notes hold arbitrary integer grain amounts (`1 <= amount < 2^62`, `1 XSL = 100,000,000 grains`) hidden inside BLAKE3 commitments in depth-28 append-only Merkle trees (`2^28 = 268,435,456` leaves per `tree_id`, auto-rotating at 75% capacity), spent via **Winterfell FRI STARK proofs** (`suite_id = 0x01`, `<= 65,536` B raw) and `cm`-bound nullifiers.
- **BFT Federation Consensus & Quorum Attestations:** Federations consist of `N` guardians (`1..=15`) with strict BFT quorum `3M > 2N` (`FederatedXsl2Tiered`, e.g., 3-of-4 or 5-of-7) or `1-of-1` (`SingleNodeDev`). Each federation is uniquely identified by an immutable `federation_id = BLAKE3("scruple-ecash-fed-v1" || M || N || suite_id || sorted_guardian_descriptors)`. Every root, mint, and swap response carries `>= M` NIST **FIPS-204 ML-DSA-65** guardian signatures over `EpochAttestation`, verified locally before funds are credited.
- **Bearer Token Wire Format (`TokenV1`):** `scashA<unpadded-base64url(payload || blake3_4byte_checksum)>` (~125–150 chars for 1 note). Strict canonical LEB128 + EOF + 4-byte `BLAKE3("scruple-ecash-token-v1" || payload)` checksum enforced by `TokenV1::decode_string`.
- **Swap/Melt Limits & Fees:** `1 <= inputs <= 4` (single `in_tree_id`) and `<= 4` outputs (`MAX_SWAP_INPUTS = 4`, `MAX_SWAP_OUTPUTS = 4`). Default `swap_fee_grains = 1` grain (absorbed by merchant on checkout so customers send the exact invoice amount); L1 `DUST_FLOOR = 5,000` grains enforced on L1 mint and melt quotes (`min_melt_fee_reserve_grains = 5,000`).
- **Dual-Rail & Sub-Dust Semantics:**
  - New stores default to `default_payment_method = "ecash"`, `ecash_enabled = true`, `onchain_enabled = true`.
  - Invoices below `5,000 grains` (down to `2 grains`, `amount > swap_fee_grains`) are allowed as **ecash-only** whenever an enabled mint is ready; stores with an enabled mint and no on-chain wallet can also create ecash-only invoices cleanly (nullable `payment_address`, `payment_uri`).
  - Stores with only an on-chain wallet fall back cleanly to on-chain invoices.
- **Per-Store Encrypted Wallet & Consolidation:** Each store's SIP-0002 wallet is persisted at `<data_dir>/ecash/<store_id>/wallet.json` (dir `0700`, file `0600`), encrypted with a store-specific key derived from `SCRUPLEPAY_MASTER_KEY` / `.master_key`, serialized under per-store async locks with background startup `recover_pending()` and pre-swap `consolidate_wal.json` crash recovery. Mints default to a configurable `10,000 XSL` soft balance cap, expose 4-into-1 note consolidation (`POST .../ecash/consolidate`), and support retired-tree migration (`POST .../ecash/migrate`).

## 3. On-Chain Scruple Protocol Integration

### Currency & Addressing Fundamentals

- **Ticker / Symbol:** `XSL` / `℈` (U+2108)
- **Atomic Unit:** `grains` — `1 XSL = 100,000,000 grains` (8 decimals, stored as `i64` in SQLite and `u64` in domain logic, formatted as exact decimal strings in JSON and UI).
- **Dust Floor:** `5,000 grains` (`0.00005 XSL`) on Layer 1. On-chain invoices and outgoing L1 outputs/melts below `5,000 grains` are rejected; change below `5,000 grains` is absorbed into the transaction fee.
- **Block Time:** `300s` (5 minutes) across `mainnet`, `testnet`, and `devnet`.
- **Bech32m Addresses (BIP-350):**
  - `v1` single-sig (SQIsign Round-3 Level 1): `addr_hash = BLAKE3("scruple-addr-v1" || pk_83)` (`xsl1p...` mainnet, `txsl1...` testnet, `dxsl1...` devnet).
  - `v2` native M-of-N multisig (`1 <= M <= N <= 15`): `addr_hash = BLAKE3("scruple-addr-v2" || M || N || sorted_pks)` (`xsl1z...` mainnet).
  - Legacy hex (`xsl1:<64-hex>` / `xsl2:<64-hex>`) is accepted on import and normalized to Bech32m.
- **Payment QR URIs:**
  - Ecash: `scruple-ecash:<federation_id>?amount=<grains>&mint=<url>&memo=<invoice_id>`
  - On-Chain: `scruple:<bech32m_addr>?amount=<trimmed_decimal_XSL>` (compatible with Scruple Desktop and Android wallets).

### Scruple Node RPC Wire Protocol

ScruplePay communicates with `scruple node` over its custom HTTP/1.1 JSON-RPC interface:

- `POST /` with `Content-Type: application/json`, explicit `Content-Length` (no chunked transfer encoding), and `Connection: close` (no keep-alive pooling).
- Request body: `{"method":"<name>","params":{...}}`; Response body: `{"ok":true,"result":...}` or `{"ok":false,"error":"..."}`.
- **Cookie Authentication & Auto-Reload:** `scruple node` writes a fresh 32-byte random hex token into `<data-dir>/.cookie` (`0600`) on every restart. ScruplePay sends `X-Scruple-Cookie: <64-hex>`, caches the cookie in memory, and on HTTP `401 Unauthorized` immediately re-reads the cookie file and retries once.
- **Consumed RPC Methods:**
  - `info`: Node height, header height, sync status, network, `txindex`, `mempool_len`, `connected_peers`, `dust_floor`, `dsproof_count`, `clock_skew_warnings`.
  - `seen_addresses` (batched <= 1,000): Rejects previously used addresses on pool import and drives hot-wallet HD gap scans.
  - `address_history` (batched <= 1,000, `include_mempool: true`): Primary payment watcher query; detects payments accurately even after a merchant sweeps UTXOs from cold storage.
  - `dsproofs`: Monitors active 0-conf double-spend proofs; blocks 0-conf settlement on any affected invoice until `confirmations >= 1`.
  - `utxos`, `mempool`, `submit_tx`, and `get_tx`: Power hot-wallet balance queries, dynamic fee-rate estimation, canonical transaction broadcasts (`fast_fluff`), and tx confirmation lookups.

## 4. Deterministic HD Hot Wallet & Canonical Signing

When a store enables optional on-chain `hot_wallet` mode, ScruplePay implements exact `scruple v0.0.2` cryptography in pure Rust:

- **Mnemonic & Seed:** 24-word English BIP-39 phrase (`OsRng`, 256-bit entropy) -> 64-byte master seed (`mnemonic.to_seed("")`). Mnemonic is shown **once** and never stored; only the AES-256-GCM encrypted 64-byte master seed is persisted in `store_hot_wallets`.
- **HD Key Derivation:** `child_seed = BLAKE3("scruple-hd-v1" || master_seed[64] || index_u32_le)` -> `ChaCha20Rng::from_seed(child_seed)` -> `sqisign_rs::generate::<Level1>`.
- **Index Parity:** Even indices (`0, 2, 4, ...`) are receive addresses; odd indices (`1, 3, 5, ...`) are change addresses. Derived public keys and Bech32m addresses are cached in `hot_wallet_addresses` so polling never triggers keygen; signing secret keys are derived ephemerally into `Zeroizing<Vec<u8>>` only during spend signing and zeroized on drop.
- **Canonical Transaction Encoding & Consensus Sorting:**
  - `inputs` sorted strictly ascending by `Outpoint(height, tx_index, out_index)` (no duplicates).
  - `outputs` sorted non-decreasing by `(addr_version, addr_hash, amount)` to prevent change-position fingerprinting.
  - `auth` deduplicated to 1 fixed 260-byte `TxAuth::SingleSig` (`u8(1) || pk[83] || compressed_sig[176]`) per unique spent address, sorted strictly ascending.
  - Non-malleable `txid = BLAKE3("scruple-txid-v1" || encode_body)` and reorg-safe `sighash = BLAKE3("scruple-sighash-v1" || txid || spent_utxos...)`.
  - Concurrency safety: Per-store async mutex map on `AppState` serializes simultaneous sends so concurrent requests can never double-select the same UTXOs.

## 5. Database Schema (SQLite WAL)

Initialized on startup with `PRAGMA journal_mode = WAL`, `PRAGMA synchronous = NORMAL`, `PRAGMA foreign_keys = ON`, and `PRAGMA busy_timeout = 5000`. Embedded migrations (`0001_initial_schema.sql`, `0002_hot_wallet_and_2fa.sql`, `0003_ecash.sql`) manage 20 relational tables:

- **Identity & Access:** `users` (Argon2id hash, global `admin`/`user`, TOTP 2FA columns including `totp_last_used_step`), `sessions` (SHA-256 cookie hash + 32-byte CSRF token), `user_recovery_codes` (10 salted SHA-256 recovery hashes), `auth_challenges` (5-minute 2FA login tokens, max 5 attempts), `audit_logs`.
- **Stores & On-Chain Custody:** `node_settings` (singleton `id = 1`), `stores` (with `default_payment_method`, `ecash_enabled`, `onchain_enabled`), `store_members` (`owner`/`manager`/`viewer`), `store_addresses` (watch-only pool), `store_hot_wallets` (AES-256-GCM encrypted master seed), `hot_wallet_addresses` (cached public keys & HD indices), `wallet_broadcasts` (outgoing spend log & pending-spent outpoint locks).
- **SIP-0002 Ecash:** `store_ecash_mints` (explicit mint allowlist, guardian URLs, fees, soft balance caps, reserves health), `invoice_ecash_payments` (attested swap receipts linked to invoices), `ecash_transactions` (persistent merchant ledger of `checkout_receive`, `checkout_unapplied`, `admin_receive`, `send_token`, `melt`, `mint`, `consolidate`, and `migrate` events).
- **Payments & Integrations:** `invoices` (nullable L1 columns for ecash-only invoices, `default_payment_method`, `ecash_enabled`, `onchain_enabled`, `paid_method`), `invoice_payments`, `api_keys` (SHA-256 hashed `sp_...` tokens + JSON scopes), `webhooks` (AES-256-GCM encrypted `whsec_...` secrets), `webhook_deliveries` (retry state, HTTP status, 1 KB response snippet).

## 6. Dual-Rail Invoice State Machine

```text
         ┌──(SIP-0002 ecash swap attested OR 0-conf)──────────────┐
         │                                                        ▼
       [new] ──(L1 received >= min_due)──► [processing] ──(confirmed >= min_due)──► [settled]
         │                                    │
    (now >= expires_at                  (now >= expires_at
     & received == 0)                    & tx dropped / underpaid)
         │                                    │
         ▼                                    ▼
     [expired] ──(late L1 tx seen)───► [invalid]
         ▲                                    ▲
         └─────(0 < received < min_due ───────┘
                at expires_at)
```

Where `min_due = amount_grains.saturating_sub(store.underpayment_tolerance_grains)`.

1. **`new` -> `settled` (SIP-0002 Ecash Instant Finality):** `POST /api/v1/checkout/{invoice_id}/ecash` validates allowlist & amount, pre-checks `/v1/checkstate`, executes `POST /v1/swap` under a bounded per-invoice lock (`InvoiceLocks`), verifies `>= M` ML-DSA-65 guardian signatures, unconditionally persists the `ecash_transactions` ledger entry, marks the invoice `settled` (`paid_method = "ecash"`), pushes SSE, and enqueues `invoice.settled`. If an extreme concurrent on-chain settlement already finalized the invoice, ScruplePay records `checkout_unapplied` and returns `409 ECASH_CONFLICT_AFTER_SWAP` with the receipt ID.
2. **`new` -> `processing` / `settled` (On-Chain XSL):** Triggered before `expires_at` when `received_grains >= min_due`. If `required_confirmations == 0` AND `!double_spend_detected`, transitions immediately to `settled` (`paid_method = "onchain"`). If `double_spend_detected == true`, 0-conf is blocked until `confirmations >= 1`.
3. **`processing` -> `settled` (terminal):** Triggered when `confirmed_grains >= min_due` across outputs with `confirmations >= required_confirmations` (or `>= 1` if `double_spend_detected`). Marks `status_reason = "overpaid"` when `received_grains > amount_grains`.
4. **`new` -> `expired` / `invalid`:** At `expires_at`, `0` grains received moves to `expired`; partial on-chain payment moves to `invalid` (`underpaid`). Dedicated L1 pool addresses stay monitored for a 15-minute grace window (`paid_after_expiry`).
5. **Background Watcher Reconciliation:** Polls both on-chain `address_history` / `dsproofs` and pending ecash melt quotes (`PENDING -> AWAITING_REFILL -> BROADCAST -> CONFIRMED | REFUNDED`), and safely expires ecash-only invoices with nullable `payment_addr_hash`.

## 7. Webhook & Mint SSRF Architecture

- **Webhook Envelope & Signature:** Signed with `X-ScruplePay-Sig: sha256=<hex(HMAC-SHA256(secret, "{timestamp}.{raw_body}"))>` alongside `X-ScruplePay-Event`, `X-ScruplePay-Delivery`, and `X-ScruplePay-Timestamp`. Payloads carry `paid_method: "ecash" | "onchain"` and payment receipts.
- **Retry Backoff (8 attempts):** `0s`, `+30s`, `+2m`, `+10m`, `+30m`, `+2h`, `+6h`, `+12h`. HTTP `2xx` within `10s` succeeds; response bodies truncated to `1 KB`; redirects strictly disabled (`Policy::none()`).
- **DNS-Pinned Webhook & Mint/Guardian SSRF Defense:** Both webhook delivery and outbound `scruple-mint` clients disable redirects (`Policy::none()`), perform async DNS resolution prior to connecting, and reject loopback (`127.0.0.0/8`, `::1`), RFC1918 private (`10/8`, `172.16/12`, `192.168/16`), CGNAT (`100.64/10`), ULA (`fc00::/7`), unspecified, multicast, broadcast, and IPv4-mapped IPv6 private ranges. Webhook clients pin the validated `SocketAddr` via `reqwest::ClientBuilder::resolve(...)`. Link-local and cloud metadata IPs (`169.254.0.0/16`, `fe80::/10`, `::ffff:169.254.0.0/112`) are **unconditionally blocked** in all modes — even when `SCRUPLE_MINT_ALLOW_LOCAL=true`. Every `guardian_url` discovered via `/v1/info` on mint join/sync is validated before saving or calling `/v1/reserves`.

## 8. Security Boundaries & Container Hardening

- **Explicit Mint Allowlist & Pre-Swap Checkout DoS Hardening:** `TokenV1::decode_string` runs BEFORE touching `scruple-cash-wallet`, rejecting untrusted mints (`ECASH_UNTRUSTED_MINT`), locked tokens, duplicate notes/nullifiers, `> 4`-note or mixed-tree tokens, and underpayments (`ECASH_UNDERPAID`, leaving the customer token unspent). Checkout ecash redemption enforces a `10 req/min/IP` rate limit, a `4`-permit STARK proving concurrency semaphore, and pre-swap `/v1/checkstate` + subtree inclusion checks so invalid or already-spent tokens fail in milliseconds with zero proving or disk writes.
- **Master Key Hygiene:** 32-byte AES-256-GCM key loaded from `SCRUPLEPAY_MASTER_KEY` (64-hex) or auto-generated atomically into `<data_dir>/.master_key` (`0600`). Encrypts per-store ecash wallets, hot-wallet seeds, TOTP secrets, webhook secrets, and external RPC tokens. Refuses startup if malformed. Zero hardcoded defaults.
- **TOTP Anti-Replay & Custody Gating:** Conditional SQLite update `WHERE totp_last_used_step IS NULL OR totp_last_used_step < ?` guarantees atomic single-use per 30-second window. Outgoing ecash `send`, ecash `melt`, and hot-wallet `send` strictly require live 6-digit TOTP (never recovery codes). When 2FA is enabled, mnemonic import and mint allowlist mutations also require live TOTP and emit `audit_logs` entries.
- **Secret Hygiene & HTTP Hardening:** Secret-bearing routes (`/api/admin/setup`, `/ecash/init`, `/ecash/mints`, `/ecash/send`, `/wallet/hot/create`, `/wallet/hot/import`) set `Cache-Control: no-store, private`, redact `Debug` output, and wrap mnemonics in `Zeroizing<String>`. All responses include `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and strict `Content-Security-Policy`, with a `1 MiB` body cap, constant-time `X-CSRF-Token`, and per-IP token buckets (`10/m` auth & checkout ecash, `15/m` heavy admin ecash ops, `120/m` checkout, `300/m` API/MCP).
- **Non-Root Containers:** Both `scruple-node` and `scruplepay` execute as UID/GID `1000:1000` with `cap_drop: [ALL]` and `no-new-privileges:true`. The node RPC port (`18332`/`28332`) is never published outside the internal Docker bridge network; Docker Compose configures `extra_hosts: ["host.docker.internal:host-gateway"]` and forwards `SCRUPLE_MINT_URL`, `SCRUPLE_MINT_URLS`, and `SCRUPLE_MINT_ALLOW_LOCAL`.
