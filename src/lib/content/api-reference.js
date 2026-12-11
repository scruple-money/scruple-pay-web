export const apiGroups = [
  {
    id: 'public',
    label: 'Public & Checkout',
    auth: 'No Auth (Rate-Limited)',
    description:
      'Public liveness, OpenAPI 3.1 metadata, dual-rail hosted checkout snapshots, instant SIP-0002 ecash token redemption, and Server-Sent Events streams.',
    endpoints: [
      {
        method: 'GET',
        path: '/healthz',
        scope: 'Public',
        summary: 'Minimal liveness probe returning {"status":"ok"}.',
        response: `{ "status": "ok" }`
      },
      {
        method: 'GET',
        path: '/api/v1/health',
        scope: 'Public',
        summary: 'Extended health check including ScruplePay version and live Scruple node sync status.',
        response: `{
  "status": "ok",
  "version": "0.1.0",
  "node": {
    "connected": true,
    "synced": true,
    "network": "mainnet",
    "height": 14820,
    "header_height": 14820,
    "txindex": true
  }
}`
      },
      {
        method: 'GET',
        path: '/api/v1/openapi.json',
        scope: 'Public',
        summary: 'Machine-readable OpenAPI 3.1.0 specification served directly by your instance.'
      },
      {
        method: 'GET',
        path: '/api/docs',
        scope: 'Public',
        summary: 'Self-contained interactive API documentation HTML page.'
      },
      {
        method: 'GET',
        path: '/api/v1/checkout/{invoice_id}',
        scope: 'Public · 120 req/min',
        summary:
          'Public dual-rail checkout snapshot (amounts in grains + XSL, default_payment_method, ecash_enabled, onchain_enabled, paid_method, SIP-0002 ecash object, nullable Bech32m address/URI, confirmations, dsproof flag, and payments list).',
        response: `{
  "id": "inv_8f3a2c9e1d4b07a16e5c",
  "store_name": "Apothecary Goods",
  "order_id": "ORD-1042",
  "amount_grains": 250000000,
  "amount_xsl": "2.5",
  "received_grains": 250000000,
  "received_xsl": "2.5",
  "default_payment_method": "ecash",
  "ecash_enabled": true,
  "onchain_enabled": true,
  "paid_method": "ecash",
  "ecash": {
    "enabled": true,
    "accepted_mints": [
      { "federation_id": "b7e4c1...", "name": "Mainnet Mint", "urls": ["https://mint.example.com"], "swap_fee_grains": 1 }
    ],
    "amount_grains": 250000000,
    "memo": "inv_8f3a2c9e1d4b07a16e5c",
    "cli_command": "scruple-cash send --fed-id b7e4c1... --amount 250000000 --memo inv_8f3a2c9e1d4b07a16e5c",
    "payment_request_uri": "scruple-ecash:b7e4c1...?amount=250000000&mint=https%3A%2F%2Fmint.example.com&memo=inv_8f3a2c9e1d4b07a16e5c"
  },
  "payment_address": "xsl1p...",
  "payment_uri": "scruple:xsl1p...?amount=2.5",
  "network": "mainnet",
  "status": "settled",
  "confirmations": 0,
  "required_confirmations": 0,
  "double_spend_detected": false
}`
      },
      {
        method: 'POST',
        path: '/api/v1/checkout/{invoice_id}/ecash',
        scope: 'Public · 10 req/min + 4-permit STARK pool',
        summary:
          'Submit a customer scashA... SIP-0002 bearer token to settle an invoice instantly. Pre-validates allowlist & underpayment, pre-checks nullifiers via /v1/checkstate, executes POST /v1/swap (Winterfell STARK), verifies ML-DSA-65 quorum attestation, and emits SSE + invoice.settled webhook.',
        request: `{
  "token": "scashA..."
}`,
        response: `{
  "invoice": { "id": "inv_8f3a2c9e1d4b07a16e5c", "status": "settled", "paid_method": "ecash", "...": "..." },
  "receipt": {
    "federation_id": "b7e4c1...",
    "request_id": "req_019b...",
    "gross_grains": 250000000,
    "gross_xsl": "2.5",
    "fee_grains": 1,
    "net_grains": 249999999,
    "net_xsl": "2.49999999",
    "settled_at": "2026-12-11T14:06:12Z"
  }
}`
      },
      {
        method: 'SSE',
        path: '/api/v1/checkout/{invoice_id}/events',
        scope: 'Public · text/event-stream',
        summary:
          'Real-time checkout event stream. Emits immediate initial event: invoice snapshot, pushes on every ecash swap or mempool/block/status transition, and sends : keep-alive every 15s.'
      }
    ]
  },
  {
    id: 'merchant',
    label: 'Merchant REST API',
    auth: 'Bearer sp_... (Scoped)',
    description:
      'Store-scoped endpoints for creating/querying ecash & on-chain invoices and managing signed webhook subscriptions (300 req/min per IP).',
    endpoints: [
      {
        method: 'GET',
        path: '/api/v1/stores/{store_id}',
        scope: 'store:read',
        summary:
          'Fetch store config, default_payment_method, ecash_enabled/onchain_enabled, ecash mint count/readiness/balance, active L1 wallet mode, and address pool counts.'
      },
      {
        method: 'POST',
        path: '/api/v1/stores/{store_id}/invoices',
        scope: 'invoices:write',
        summary:
          'Create a new invoice (ecash-default, dual-rail when both rails are ready). Specify amount_xsl OR amount_grains (>= 2 gr for ecash-only, >= 5,000 gr for on-chain). Optional payment_methods and default_payment_method overrides. Returns 201 Created with checkout_url.',
        request: `{
  "amount_xsl": "2.5",
  "order_id": "ORD-1042",
  "description": "Mechanical Keyboard",
  "payment_methods": ["ecash", "onchain"],
  "default_payment_method": "ecash",
  "expiry_secs": 900,
  "redirect_url": "https://shop.example.com/orders/ORD-1042/thanks",
  "metadata": { "customer_tier": "pro" }
}`
      },
      {
        method: 'GET',
        path: '/api/v1/stores/{store_id}/invoices',
        scope: 'invoices:read',
        summary:
          'List store invoices with optional filters: ?status=new|processing|settled|expired|invalid&order_id=...&limit=50&offset=0 (includes paid_method & rail flags).'
      },
      {
        method: 'GET',
        path: '/api/v1/stores/{store_id}/invoices/{invoice_id}',
        scope: 'invoices:read',
        summary: 'Fetch full InvoiceResponse including paid_method, ecash details, and detected ecash & on-chain payments[].'
      },
      {
        method: 'GET',
        path: '/api/v1/stores/{store_id}/webhooks',
        scope: 'webhooks:manage',
        summary: 'List configured webhooks for the store.'
      },
      {
        method: 'POST',
        path: '/api/v1/stores/{store_id}/webhooks',
        scope: 'webhooks:manage',
        summary: 'Register a webhook endpoint ({ url, events, enabled? }). Returns plaintext whsec_... signing secret once on creation.',
        request: `{
  "url": "https://shop.example.com/webhooks/scruplepay",
  "events": ["invoice.processing", "invoice.settled", "invoice.expired", "invoice.invalid"],
  "enabled": true
}`
      },
      {
        method: 'PATCH',
        path: '/api/v1/stores/{store_id}/webhooks/{webhook_id}',
        scope: 'webhooks:manage',
        summary: 'Update webhook URL, subscribed events, or enabled state.'
      },
      {
        method: 'DELETE',
        path: '/api/v1/stores/{store_id}/webhooks/{webhook_id}',
        scope: 'webhooks:manage',
        summary: 'Delete a webhook subscription.'
      },
      {
        method: 'POST',
        path: '/api/v1/stores/{store_id}/webhooks/{webhook_id}/rotate-secret',
        scope: 'webhooks:manage',
        summary: 'Generate a fresh AES-256-GCM encrypted whsec_... signing secret and return it once.'
      },
      {
        method: 'GET',
        path: '/api/v1/stores/{store_id}/webhooks/{webhook_id}/deliveries',
        scope: 'webhooks:manage',
        summary: 'Inspect delivery attempts, HTTP status codes, response snippets, and retry schedule.'
      },
      {
        method: 'POST',
        path: '/api/v1/stores/{store_id}/webhooks/{webhook_id}/test',
        scope: 'webhooks:manage',
        summary: 'Dispatch a signed webhook.test event immediately and return the delivery result.'
      },
      {
        method: 'POST',
        path: '/api/v1/stores/{store_id}/webhooks/deliveries/{delivery_id}/redeliver',
        scope: 'webhooks:manage',
        summary: 'Clone and immediately requeue a failed or dead webhook delivery.'
      }
    ]
  },
  {
    id: 'ecash',
    label: 'SIP-0002 Ecash Wallet & Mints',
    auth: 'Admin Session Only (Never API/MCP)',
    description:
      'Encrypted per-store SIP-0002 ecash wallet management: explicit mint allowlist, multi-guardian BFT failover, reserves health, 2FA-enforced Send & Melt, L1 minting, 4-input note consolidation, and retired-tree migration.',
    endpoints: [
      {
        method: 'GET',
        path: '/api/admin/stores/{store_id}/ecash',
        scope: 'Store Member',
        summary:
          'Fetch EcashWalletOverview: initialized state, default_mint_url(s), total balance, unspent note count, allowlisted mint summaries (reserves health, max_single_send, soft_balance_cap), consolidation & retired-tree warnings.'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/ecash/init',
        scope: 'Owner + CSRF (+ 2FA if enabled on import)',
        summary:
          'Initialize or restore a store ecash wallet ({ mnemonic?, totp_code? }). Fresh creation returns the 24-word BIP-39 recovery phrase once with Cache-Control: no-store, private.'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/ecash/mints',
        scope: 'Owner + CSRF (+ 2FA if enabled)',
        summary:
          'Explicitly join and allowlist a scruple-mint federation ({ urls[], name?, soft_balance_cap_grains?, make_primary?, totp_code? }). Validates all guardian URLs against SSRF; rolls back freshly created wallet.json on failure.',
        request: `{
  "urls": ["https://g1.mint.example.com", "https://g2.mint.example.com"],
  "name": "Scruple Mainnet Mint",
  "soft_balance_cap_grains": 1000000000000,
  "make_primary": true
}`
      },
      {
        method: 'PATCH',
        path: '/api/admin/stores/{store_id}/ecash/mints/{federation_id}',
        scope: 'Owner + CSRF (+ 2FA if enabled)',
        summary: 'Update an allowlisted mint name, enabled status, primary flag, or soft balance cap.'
      },
      {
        method: 'DELETE',
        path: '/api/admin/stores/{store_id}/ecash/mints/{federation_id}',
        scope: 'Owner + CSRF (+ X-TOTP-Code if 2FA enabled)',
        summary: 'Remove a mint from the store allowlist (refuses with 409 ECASH_MINT_HAS_BALANCE if unspent balance > 0 or melts are pending).'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/ecash/mints/{federation_id}/sync',
        scope: 'Owner / Manager + CSRF',
        summary: 'Sync federation info, guardian URLs (SSRF-checked), /v1/reserves health, note states, and swap_fee_grains.'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/ecash/receive',
        scope: 'Owner / Manager + CSRF · 15 req/min',
        summary: 'Manually redeem an allowlisted scashA... bearer token into the store ecash wallet and record admin_receive in ecash_transactions.'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/ecash/send',
        scope: 'Owner + CSRF + Mandatory Live TOTP 2FA',
        summary:
          'Issue an outgoing scashA... bearer token (minimum 1 grain; emits Cache-Control: no-store, private). Recovery codes are never accepted.',
        request: `{
  "federation_id": "b7e4c1...",
  "amount_grains": 50000000,
  "memo": "Vendor payout #41",
  "totp_code": "482910"
}`
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/ecash/melt',
        scope: 'Owner + CSRF + Mandatory Live TOTP 2FA',
        summary:
          'Redeem ecash directly to an L1 xsl1... cold/treasury address (minimum 5,000 grains; speed: "batched" | "immediate"). Background watcher tracks PENDING -> AWAITING_REFILL -> BROADCAST -> CONFIRMED | REFUNDED.',
        request: `{
  "federation_id": "b7e4c1...",
  "address": "xsl1z...",
  "amount_grains": 500000000,
  "speed": "batched",
  "totp_code": "482910"
}`
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/ecash/mint-quote',
        scope: 'Owner + CSRF',
        summary: 'Request an L1 deposit address and quote_id to mint new ecash notes on an allowlisted federation ({ federation_id, amount_grains }).'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/ecash/mint-claim',
        scope: 'Owner + CSRF',
        summary: 'Claim newly minted ecash notes once the L1 deposit confirms ({ federation_id, quote_id }).'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/ecash/consolidate',
        scope: 'Owner + CSRF · 15 req/min',
        summary: 'Merge up to 4 fragmented small notes into 1 larger note (respecting SIP-0002 MAX_SWAP_INPUTS = 4) with pre-swap WAL crash recovery.'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/ecash/migrate',
        scope: 'Owner + CSRF · 15 req/min',
        summary: 'Migrate notes from sunsetting Merkle commitment trees to the active tree before pruning.'
      },
      {
        method: 'GET',
        path: '/api/admin/stores/{store_id}/ecash/transactions',
        scope: 'Store Member',
        summary: 'List persistent SQLite ecash ledger entries (checkout_receive, checkout_unapplied, admin_receive, send_token, melt, mint, consolidate, migrate).'
      }
    ]
  },
  {
    id: 'auth',
    label: 'Admin Auth & TOTP 2FA',
    auth: 'Session Cookie + X-CSRF-Token',
    description:
      'First-run bootstrap (with optional initial mint join), Argon2id session auth, two-step RFC 6238 TOTP login challenges, and recovery code management.',
    endpoints: [
      {
        method: 'GET',
        path: '/api/admin/bootstrap-status',
        scope: 'Public',
        summary: 'Check whether initial admin setup is still required ({ needs_setup, network }).'
      },
      {
        method: 'POST',
        path: '/api/admin/setup',
        scope: 'Public · First run only',
        summary:
          'Create the initial global admin account and default store (returns 403 once any user exists). Accepts optional ecash_mint_url, returning one-time ecash_mnemonic (Cache-Control: no-store, private) or rolling back fresh wallet.json with ecash_setup_error on join failure.'
      },
      {
        method: 'POST',
        path: '/api/admin/auth/login',
        scope: 'Public · 10 req/min',
        summary: 'Authenticate email + password. Returns session cookie + csrf_token if 2FA is off, or a 5-minute challenge_token if 2FA is enabled.'
      },
      {
        method: 'POST',
        path: '/api/admin/auth/login/2fa',
        scope: 'Public · 10 req/min',
        summary: 'Complete two-step login with { challenge_token, code } (live 6-digit TOTP or single-use recovery code).'
      },
      {
        method: 'GET',
        path: '/api/admin/account/2fa',
        scope: 'Session',
        summary: 'Check current 2FA status, remaining recovery codes, and pending enrollment state.'
      },
      {
        method: 'POST',
        path: '/api/admin/account/2fa/setup',
        scope: 'Session + CSRF',
        summary: 'Generate a 20-byte CSPRNG TOTP secret and otpauth:// URI for authenticator app enrollment.'
      },
      {
        method: 'POST',
        path: '/api/admin/account/2fa/enable',
        scope: 'Session + CSRF',
        summary: 'Confirm pending 2FA secret with a live 6-digit TOTP code and return 10 single-use recovery codes once.'
      },
      {
        method: 'POST',
        path: '/api/admin/account/2fa/disable',
        scope: 'Session + CSRF',
        summary: 'Disable 2FA by supplying current password and valid TOTP or recovery code.'
      },
      {
        method: 'POST',
        path: '/api/admin/account/2fa/recovery-codes/regenerate',
        scope: 'Session + CSRF',
        summary: 'Invalidate old recovery codes and mint 10 fresh codes (requires password + live 6-digit TOTP).'
      }
    ]
  },
  {
    id: 'wallet',
    label: 'On-Chain Wallets & Node',
    auth: 'Admin Session Only (Never API/MCP)',
    description:
      'Watch-only address pool imports, static/v2 multisig config, optional BIP-39 HD hot wallet lifecycle, fee estimation, 2FA-enforced on-chain sends, and live node settings.',
    endpoints: [
      {
        method: 'GET',
        path: '/api/admin/stores/{store_id}/wallet',
        scope: 'Viewer+',
        summary: 'Inspect active wallet_mode, static address, address pool counts, and hot wallet status.'
      },
      {
        method: 'PUT',
        path: '/api/admin/stores/{store_id}/wallet',
        scope: 'Owner / Admin + CSRF',
        summary: 'Switch wallet_mode (address_pool | static_address | hot_wallet), set static/v2 multisig address, or adjust low_pool_threshold.'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/wallet/addresses',
        scope: 'Owner / Manager + CSRF',
        summary: 'Bulk-import watch-only Bech32m or legacy hex addresses with checksum validation and node seen_addresses filtering.'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/wallet/hot/create',
        scope: 'Owner / Admin + CSRF',
        summary: 'Generate a fresh 24-word BIP-39 SQIsign HD hot wallet. Mnemonic returned once (Cache-Control: no-store, private) and never stored; encrypted 64B seed saved at rest.'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/wallet/hot/import',
        scope: 'Owner / Admin + CSRF',
        summary: 'Import an existing 24-word Scruple mnemonic and run seen_addresses gap scan on receive (even) and change (odd) indices.'
      },
      {
        method: 'GET',
        path: '/api/admin/stores/{store_id}/wallet/balance',
        scope: 'Viewer+',
        summary: 'Live confirmed spendable, immature coinbase, unconfirmed incoming, pending outgoing balances, and recommended mempool fee rate.'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/wallet/receive',
        scope: 'Owner / Admin + CSRF',
        summary: 'Derive and cache the next unused even HD receive address with payment_uri for hot wallets.'
      },
      {
        method: 'GET',
        path: '/api/admin/stores/{store_id}/wallet/transactions',
        scope: 'Viewer+',
        summary: 'Combined on-chain, mempool, and recorded outgoing transaction history across store addresses.'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/wallet/estimate-fee',
        scope: 'Viewer+',
        summary: 'Compute exact canonical tx_bytes, fee_grains, change_grains, and max_sendable_grains before signing.'
      },
      {
        method: 'POST',
        path: '/api/admin/stores/{store_id}/wallet/send',
        scope: 'Owner / Admin + CSRF + Mandatory Live TOTP 2FA',
        summary: 'Build, canonically sort, sign with ephemeral zeroized SQIsign keys, and broadcast an exact XSL spend or Send Max sweep. Recovery codes are never accepted.',
        request: `{
  "recipient_address": "xsl1z...",
  "amount_xsl": "12.5",
  "fee_rate_grains_per_byte": 1,
  "fast_fluff": true,
  "note": "Weekly sweep to 2-of-3 cold vault",
  "totp_code": "482910"
}`
      },
      {
        method: 'GET',
        path: '/api/admin/node/status',
        scope: 'Session',
        summary: 'Live Scruple node height, header height, sync state, mempool count, connected peers, txindex, and dsproof_count.'
      },
      {
        method: 'PUT',
        path: '/api/admin/node/settings',
        scope: 'Global Admin + CSRF',
        summary: 'Switch between embedded and external node RPC settings and test connectivity immediately.'
      }
    ]
  }
];

export const mcpTools = [
  {
    name: 'get_store_info',
    scope: 'store:read',
    input: '{}',
    output: 'Store details, default_payment_method, ecash_enabled, onchain_enabled, ecash mint count/readiness/balance, and L1 wallet pool counts.'
  },
  {
    name: 'create_invoice',
    scope: 'invoices:write',
    input: '{ amount_xsl?, amount_grains?, order_id?, description?, expiry_secs?, redirect_url?, payment_methods?, default_payment_method? }',
    output: 'Created invoice with checkout_url, ecash payment details (ecash), and nullable payment_address / scruple: payment_uri.'
  },
  {
    name: 'get_invoice',
    scope: 'invoices:read',
    input: '{ invoice_id }',
    output: 'Full invoice status, default_payment_method, paid_method, ecash details, confirmations, dsproof flag, and ecash/on-chain payments.'
  },
  {
    name: 'list_invoices',
    scope: 'invoices:read',
    input: '{ status?, order_id?, limit? }',
    output: 'Filtered store invoices array (including paid_method and payment method flags) and total count.'
  },
  {
    name: 'get_node_and_wallet_status',
    scope: 'store:read',
    input: '{}',
    output: 'Live Scruple node sync/height/network/txindex/dsproofs plus store ecash mint readiness/balance & on-chain wallet pool health.'
  },
  {
    name: 'list_webhooks',
    scope: 'webhooks:manage',
    input: '{}',
    output: 'Configured store webhooks and recent delivery summaries.'
  },
  {
    name: 'create_webhook',
    scope: 'webhooks:manage',
    input: '{ url, events[] }',
    output: 'Created webhook record and one-time whsec_ signing secret.'
  },
  {
    name: 'test_webhook',
    scope: 'webhooks:manage',
    input: '{ webhook_id }',
    output: 'Immediate delivery attempt result (HTTP status and success/error details).'
  }
];

export const errorCodes = [
  { code: 'ECASH_INVALID_TOKEN', status: 400, desc: 'Malformed scashA… token, duplicate notes/nullifiers, > 4 inputs, mixed trees, or commitment missing from mint tree.' },
  { code: 'ECASH_UNTRUSTED_MINT', status: 400, desc: 'Submitted token belongs to a federation not explicitly joined and enabled in the store allowlist.' },
  { code: 'ECASH_LOCKED_TOKEN_UNSUPPORTED', status: 400, desc: 'Submitted token carries a spending lock descriptor unsupported for checkout redemption.' },
  { code: 'ECASH_UNDERPAID', status: 400, desc: 'Token amount is below invoice amount_grains; rejected before swap so the customer token remains unspent.' },
  { code: 'ECASH_NOT_ENABLED', status: 400, desc: 'Ecash payments are disabled or no enabled mint is ready for this invoice/store.' },
  { code: 'ECASH_TOKEN_ALREADY_SPENT', status: 409, desc: 'Pre-swap /v1/checkstate reported one or more input nullifiers as already spent.' },
  { code: 'ECASH_TOKEN_PENDING', status: 409, desc: 'Pre-swap /v1/checkstate reported the token as currently pending in another transaction.' },
  { code: 'ECASH_CONFLICT_AFTER_SWAP', status: 409, desc: 'Mint swap succeeded but a concurrent state transition (e.g. on-chain finality) blocked settlement; funds logged as checkout_unapplied with receipt ID.' },
  { code: 'ECASH_MINT_HAS_BALANCE', status: 409, desc: 'Attempted to delete an allowlisted mint while unspent ecash balance > 0.' },
  { code: 'ECASH_MINT_NOT_FOUND', status: 404, desc: 'Federation ID is not joined on this store.' },
  { code: 'ECASH_MINT_UNREACHABLE', status: 503, desc: 'Could not reach an allowed guardian gateway URL to verify or swap the token.' },
  { code: 'AMOUNT_BELOW_DUST_FLOOR', status: 400, desc: 'Invoice amount below 2 grains (ecash-only) or 5,000 grains (on-chain dust floor).' },
  { code: 'AMOUNT_BELOW_DUST', status: 400, desc: 'Outgoing L1 send or ecash melt amount is below the 5,000 grains (0.00005 XSL) dust floor.' },
  { code: 'STATIC_ADDRESS_AMOUNT_CONFLICT', status: 409, desc: 'Another active invoice on the same static_address already uses this exact amount_grains.' },
  { code: 'INVOICE_NOT_FOUND', status: 404, desc: 'Invoice ID does not exist or does not belong to the requested store.' },
  { code: 'INVOICE_EXPIRED', status: 409, desc: 'Invoice has expired and can no longer accept checkout ecash redemption.' },
  { code: 'INVOICE_NOT_PAYABLE', status: 409, desc: 'Invoice is already settled or invalid and cannot accept payment.' },
  { code: 'TOTP_REQUIRED', status: 400, desc: 'Missing or malformed 6-digit totp_code on 2FA verification, ecash send/melt, custody mutation, or hot-wallet send.' },
  { code: 'TOTP_INVALID', status: 401, desc: 'Invalid or already-replayed TOTP code within the same or earlier 30s time-step.' },
  { code: 'TOTP_SETUP_REQUIRED', status: 403, desc: 'Outgoing ecash send, ecash melt, or hot-wallet send attempted without TOTP 2FA enabled.' },
  { code: 'AUTH_CHALLENGE_EXPIRED', status: 401, desc: 'Two-step login challenge expired (>5m), already consumed, or exceeded 5 attempts.' },
  { code: 'HOT_WALLET_ALREADY_EXISTS', status: 409, desc: 'Store already has an initialized hot wallet.' },
  { code: 'HOT_WALLET_NOT_INITIALIZED', status: 400, desc: 'Operation requires an initialized hot wallet on the store.' },
  { code: 'INVALID_MNEMONIC', status: 400, desc: 'Supplied BIP-39 recovery phrase failed checksum or wordlist validation.' },
  { code: 'INSUFFICIENT_FUNDS', status: 400, desc: 'Insufficient mature, unspent, unlocked UTXOs or ecash notes to cover requested amount plus fee.' }
];
