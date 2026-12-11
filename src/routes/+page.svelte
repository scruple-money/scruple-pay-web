<script>
  import { onMount } from 'svelte';
  import ScruplePaySeal from '$lib/components/ScruplePaySeal.svelte';
  import CheckoutSimulator from '$lib/components/CheckoutSimulator.svelte';
  import IntegrationHub from '$lib/components/IntegrationHub.svelte';
  import ArchitectureAnatomy from '$lib/components/ArchitectureAnatomy.svelte';
  import DeployTerminal from '$lib/components/DeployTerminal.svelte';
  import SeoHead from '$lib/components/SeoHead.svelte';

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': 'https://pay.scruple.money/#software',
        name: 'ScruplePay',
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Linux, macOS, Docker',
        softwareVersion: '0.1.0',
        license: 'https://opensource.org/licenses/MIT',
        url: 'https://pay.scruple.money/',
        codeRepository: 'https://github.com/scruple-money/scruple-pay',
        description:
          'Open-source, self-hosted payment processor and hosted checkout server for Scruple (XSL / ℈) with SIP-0002 post-quantum ecash (scruple-mint) as the default payment method alongside watch-only cold wallets, optional 2FA-enforced SQIsign HD hot wallets, REST API, signed webhooks, and native MCP server.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD'
        }
      },
      {
        '@type': 'WebSite',
        '@id': 'https://pay.scruple.money/#website',
        url: 'https://pay.scruple.money/',
        name: 'ScruplePay',
        publisher: {
          '@type': 'Organization',
          name: 'Scruple',
          url: 'https://scruple.money/'
        }
      }
    ]
  };

  const stats = [
    { value: '0%', label: 'Processing fees, forever' },
    { value: 'Instant', label: 'SIP-0002 ecash & 0-conf' },
    { value: '2 gr', label: 'Sub-dust ecash floor' },
    { value: '1', label: 'Rust binary + SQLite WAL' }
  ];

  const pillars = [
    {
      num: '01',
      title: 'SIP-0002 ecash by default',
      body: 'New stores default to instant post-quantum ecash via allowlisted scruple-mint BFT federations. Customers submit scashA… bearer tokens, swapped immediately with Winterfell FRI STARK proofs and verified ML-DSA-65 quorum attestations—even for micro-payments down to 2 grains.'
    },
    {
      num: '02',
      title: 'Cold on-chain custody & 0-conf',
      body: 'Run dual-rail or on-chain-only XSL alongside ecash using watch-only address pools, native v2 M-of-N SQIsign multisig vaults, or an optional BIP-39 HD hot wallet. Instant 0-conf settlement is guarded by live dsproofs monitoring, with mandatory TOTP 2FA on every send or melt.'
    },
    {
      num: '03',
      title: 'Built for merchants & AI agents',
      body: 'Serve dual-rail checkout pages with live Server-Sent Events, integrate via scoped Bearer REST APIs and public POST /checkout/:id/ecash redemption, verify SSRF-pinned HMAC-SHA256 webhooks, or connect agents over Streamable HTTP MCP.'
    }
  ];

  const walletComparison = [
    {
      property: 'Payment rail & finality',
      ecash: 'L2 Default · Instant swap-on-receipt (0 L1 conf)',
      pool: 'L1 On-Chain · 0-conf default (or 1–12 blocks)',
      staticAddr: 'L1 On-Chain · 0-conf default (or 1–12 blocks)',
      hot: 'L1 On-Chain · 0-conf default (or 1–12 blocks)',
      highlight: true
    },
    {
      property: 'Minimum invoice amount',
      ecash: '2 grains (merchant absorbs 1 gr swap fee)',
      pool: '5,000 grains (0.00005 XSL dust floor)',
      staticAddr: '5,000 grains (0.00005 XSL dust floor)',
      hot: '5,000 grains (0.00005 XSL dust floor)',
      highlight: true
    },
    {
      property: 'Keys & protocol on server',
      ecash: 'Encrypted per-store SIP-0002 wallet (STARKs + ML-DSA-65)',
      pool: 'None (Cold / Watch-Only)',
      staticAddr: 'None (Cold / Watch-Only)',
      hot: 'AES-256-GCM Encrypted 64B Seed',
      highlight: true
    },
    {
      property: 'Unique address / conflict safety',
      ecash: 'Explicit mint allowlist + /v1/checkstate pre-check',
      pool: 'Unique address per invoice (seen_addresses)',
      staticAddr: 'Single address (409 unique amount check)',
      hot: 'Auto BIP-39 HD derivation + gap scan'
    },
    {
      property: 'Outgoing Send / Melt / Sweep',
      ecash: 'Send scashA… & Melt to L1 (Owner + live TOTP 2FA)',
      pool: 'No (cold spend offline)',
      staticAddr: 'No (cosigner spend offline)',
      hot: 'Send / Send Max (Owner + live TOTP 2FA)'
    },
    {
      property: 'Best suited for',
      ecash: 'Default instant & sub-dust merchant checkouts',
      pool: 'On-chain stores prioritizing cold-storage security',
      staticAddr: 'Treasury v2 multisig vaults & low concurrency',
      hot: 'Zero-maintenance L1 derivation & operational funds'
    }
  ];

  const securityFeatures = [
    {
      title: 'Explicit mint allowlist & swap-on-receipt',
      body: 'Submitted scashA… tokens are strictly decoded and checked against store-allowlisted mints (never auto-joined), pre-verified via /v1/checkstate, bounded by a 4-permit STARK proving semaphore + 10/m IP limiter, and settled only after ML-DSA-65 quorum attestation.'
    },
    {
      title: 'AES-256-GCM & encrypted ecash wallets',
      body: 'Per-store SIP-0002 wallet stores (ecash/<store_id>/wallet.json with WAL crash recovery), hot-wallet seeds, TOTP secrets, webhook signing secrets, and external RPC tokens are encrypted using SCRUPLEPAY_MASTER_KEY or auto-generated mode-0600 .master_key.'
    },
    {
      title: 'RFC 6238 TOTP 2FA & custody gating',
      body: 'Atomic anti-replay TOTP enforces two-step login and strictly mandates a live 6-digit code on every outgoing ecash send, ecash melt, and hot-wallet coin send—plus mint allowlist edits and mnemonic imports once 2FA is enabled.'
    },
    {
      title: 'Multi-vector DNS-pinned SSRF defense',
      body: 'Both outbound webhooks and mint/guardian HTTP clients disable redirects, validate DNS/IPs against private/loopback/CGNAT/ULA denylists, and unconditionally block link-local & cloud metadata IPs (169.254.0.0/16, fe80::/10).'
    },
    {
      title: 'Strict API, MCP & secret hygiene',
      body: 'Scoped sp_... API keys and /mcp never expose ecash notes/seeds, hot-wallet seeds, or send/melt endpoints. Secret-bearing routes emit Cache-Control: no-store, private and wrap mnemonics in zeroized memory.'
    },
    {
      title: 'Hardened non-root containers',
      body: 'Both scruple-node and scruple-pay run as UID/GID 1000:1000 with cap_drop: [ALL] and no-new-privileges:true. Node RPC stays strictly internal to the Docker bridge with mode-0600 .cookie auth and Argon2id + constant-time CSRF.'
    }
  ];

  const mcpTools = [
    { name: 'get_store_info', scope: 'store:read', purpose: 'Store config, default payment method, ecash mint balance/readiness & pool counts' },
    { name: 'create_invoice', scope: 'invoices:write', purpose: 'Create ecash/on-chain invoice (optional rail overrides) and return checkout_url & ecash details' },
    { name: 'get_invoice', scope: 'invoices:read', purpose: 'Fetch invoice status, paid_method, ecash details, confirmations & payments' },
    { name: 'list_invoices', scope: 'invoices:read', purpose: 'Filter and list store invoices by status or order_id (including paid_method)' },
    { name: 'get_node_and_wallet_status', scope: 'store:read', purpose: 'Live Scruple node height, sync, dsproofs + store ecash mints & pool health' },
    { name: 'list_webhooks', scope: 'webhooks:manage', purpose: 'List configured store webhooks and delivery summaries' },
    { name: 'create_webhook', scope: 'webhooks:manage', purpose: 'Register a webhook endpoint and return its whsec_ secret' },
    { name: 'test_webhook', scope: 'webhooks:manage', purpose: 'Dispatch a signed webhook.test event immediately' }
  ];

  onMount(() => {
    const els = document.querySelectorAll('[data-reveal]');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
</script>

<SeoHead
  title="ScruplePay — Self-hosted SIP-0002 ecash & XSL payment processor"
  description="Accept Scruple (XSL / ℈) with zero fees via SIP-0002 post-quantum ecash (scruple-mint) as the default payment method plus full on-chain watch-only cold wallets, optional 2FA-protected HD hot wallets, REST API, signed webhooks, and native MCP server."
  path="/"
  jsonLd={homeJsonLd}
/>

<section class="hero">
  <div class="container hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">ScruplePay · pay.scruple.money · SIP-0002 Ecash + XSL</p>
      <h1>Self-hosted checkout<br /><em>for Scruple cash.</em></h1>
      <p class="lede">
        ScruplePay is the open-source payment processor and hosted checkout server for
        <strong>Scruple (XSL / ℈)</strong>, with <strong>SIP-0002 post-quantum ecash
        (<code>scruple-mint</code>) as the default payment rail</strong> alongside watch-only cold
        wallets and optional 2FA-guarded HD hot wallets—zero fees, instant finality, one pure-Rust binary.
      </p>
      <div class="hero-actions">
        <a class="btn" href="#deploy">Deploy with Docker <span class="arr">↓</span></a>
        <a class="btn btn-ghost" href="#checkout-demo">Try checkout demo</a>
        <a class="btn btn-ghost" href="/docs/">Documentation <span class="arr">→</span></a>
      </div>
      <div class="hero-meta mono">
        <span>SIP-0002 Ecash Default</span>
        <span>Rust + Svelte 5</span>
        <span>SQLite WAL</span>
        <span>scruple v0.0.2</span>
        <span>MIT License</span>
      </div>
    </div>

    <div class="hero-seal">
      <ScruplePaySeal />
    </div>
  </div>

  <div class="container stats">
    {#each stats as s}
      <div class="stat">
        <p class="value">{s.value}</p>
        <p class="mono label">{s.label}</p>
      </div>
    {/each}
  </div>
</section>

<section class="section" id="features">
  <div class="container">
    <div class="sec-head" data-reveal>
      <span class="num">01 / OVERVIEW</span>
      <h2>Payment infrastructure<br /><em>you actually own.</em></h2>
    </div>

    <div class="cards" data-reveal>
      {#each pillars as p}
        <article class="card">
          <p class="mono card-num">{p.num}</p>
          <h3>{p.title}</h3>
          <p>{p.body}</p>
        </article>
      {/each}
    </div>

    <div class="split basics-split" data-reveal>
      <div class="prose">
        <p class="lede">Post-quantum SIP-0002 ecash meets unmodified SQIsign UTXOs.</p>
        <p>
          <strong>SIP-0002 v1.1 ecash</strong> (<code>scruple-mint</code>) is 100% pure Rust and
          100% post-quantum—<strong>not Cashu</strong>. Notes hold arbitrary grain amounts inside
          BLAKE3 Merkle commitments, spend via <strong>Winterfell FRI STARK proofs</strong>, and
          settle instantly on receipt once verified against <code>&gt;= M</code> NIST FIPS-204
          <strong>ML-DSA-65</strong> BFT guardian signatures, enabling micro-payments down to
          <code>2 grains</code>.
        </p>
        <p>
          On Layer 1, Scruple uses supersingular isogeny signatures (<strong>SQIsign Round-3 Level 1</strong>)
          with zero node wallet RPCs. ScruplePay talks exclusively to unmodified
          <code>scruple node v0.0.2 --txindex</code> over authenticated HTTP/1.1 JSON-RPC, while
          keeping all accounting exact in integer <code>grains</code> (<code>1 XSL = 100,000,000 grains</code>)
          across both rails in one single binary.
        </p>
      </div>

      <aside class="definition">
        <p class="word">scru·ple·pay</p>
        <p class="mono pos">dual-rail processor · SIP-0002 + L1</p>
        <ol>
          <li>Instant <strong>SIP-0002 ecash</strong> checkout via allowlisted <code>scruple-mint</code> federations, with built-in receive, 2FA send/melt, and 4-input consolidation.</li>
          <li>Watch-only cold L1 checkout via offline address pools or native <code>v2</code> multisig vaults, plus optional BIP-39 HD hot wallets.</li>
          <li>Multi-user RBAC admin console with RFC 6238 TOTP 2FA, scoped API keys, HMAC webhooks, and read-only MCP tools.</li>
        </ol>
        <p class="mono foot">1 ℈ = 100,000,000 grains · Ecash ≥ 2 gr · L1 dust 5,000 gr</p>
      </aside>
    </div>
  </div>
</section>

<section class="section dark" id="checkout-demo">
  <div class="container">
    <div class="sec-head" data-reveal>
      <span class="num">02 / HOSTED CHECKOUT</span>
      <h2>Scan, pay, redirect.<br /><em>Watch an invoice settle live.</em></h2>
    </div>

    <div class="demo-intro" data-reveal>
      <p class="lede">
        Every invoice gets a clean hosted page at <code>/i/:id</code> defaulting to
        <strong>Ecash (Instant)</strong> with a <code>scruple-ecash:…</code> QR code, copyable
        <code>scruple-cash send</code> helper, and <code>scashA…</code> redemption box—plus an
        instant tab switch to <strong>On-Chain XSL</strong> with live SSE updates. Simulate both
        rails below.
      </p>
      <p class="mono demo-note">Interactive simulation · No node or mint required</p>
    </div>

    <div data-reveal>
      <CheckoutSimulator />
    </div>
  </div>
</section>

<div class="deep-banner">
  <div class="container deep-inner">
    <p class="mono deep-label">Need the full contract?</p>
    <p class="deep-text">
      Explore every endpoint in the <a class="text-link" href="/api/">REST API &amp; MCP reference</a>,
      walk through the <a class="text-link" href="/docs/">self-hosting documentation</a>, or inspect
      the <a class="text-link" href="/architecture/">system architecture spec</a>.
    </p>
  </div>
</div>

<section class="section" id="wallets">
  <div class="container">
    <div class="sec-head" data-reveal>
      <span class="num">03 / PAYMENT RAILS &amp; CUSTODY</span>
      <h2>Ecash by default.<br /><em>Three L1 custody modes.</em></h2>
    </div>

    <div class="compare-intro" data-reveal>
      <p class="lede">
        New stores default to <strong>SIP-0002 ecash</strong> (<code>default_payment_method = "ecash"</code>)
        and can run ecash-only, on-chain-only, or dual-rail with watch-only address pools, native
        <code>v2</code> M-of-N multisig vaults, or a 2FA-guarded HD hot wallet.
      </p>
    </div>

    <div class="table-wrap" data-reveal>
      <table class="compare-table">
        <thead>
          <tr>
            <th>Capability</th>
            <th class="col-rec">SIP-0002 Ecash (Default)</th>
            <th>address_pool (Cold L1)</th>
            <th>static_address / v2 Vault</th>
            <th>hot_wallet (Optional HD)</th>
          </tr>
        </thead>
        <tbody>
          {#each walletComparison as row}
            <tr>
              <td><strong>{row.property}</strong></td>
              <td class="col-rec" class:good={row.highlight}>{row.ecash}</td>
              <td>{row.pool}</td>
              <td>{row.staticAddr}</td>
              <td>{row.hot}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <div class="vs-cards vs-cards-4" data-reveal>
      <article class="vs-card vs-card-featured">
        <p class="mono vs-tag">Default Rail · SIP-0002 v1.1</p>
        <h3>Built-In Ecash Wallet (<code>scashA…</code>)</h3>
        <p>
          Join explicitly allowlisted <code>scruple-mint</code> BFT federations (single URL or
          multi-guardian failover), inspect <code>/v1/reserves</code> health, enforce configurable
          <code>10,000 XSL</code> soft caps, issue 2FA-gated <code>scashA…</code> sends or L1 melts,
          consolidate fragmented notes (<code>MAX_SWAP_INPUTS = 4</code>), and migrate retired trees—even
          without an on-chain wallet configured.
        </p>
      </article>
      <article class="vs-card">
        <p class="mono vs-tag">On-Chain 01 · Cold Watch-Only</p>
        <h3>Address Pool (<code>xsl1p…</code>)</h3>
        <p>
          Pre-generate receiving addresses offline with <code>scruple wallet new</code> and paste
          them into the store pool. ScruplePay checks every Bech32m checksum and active network
          prefix, rejects already-seen addresses via node RPC <code>seen_addresses</code>, assigns
          one unique address per invoice, and alerts when inventory hits <code>low_pool_threshold</code>.
        </p>
      </article>
      <article class="vs-card">
        <p class="mono vs-tag">On-Chain 02 · Treasury Vault</p>
        <h3>Static &amp; Native <code>v2</code> Multisig (<code>xsl1z…</code>)</h3>
        <p>
          Route customer payments (or ecash melts) straight to a single cold address or canonical
          M-of-N SQIsign multisig vault with zero keys on the server. To prevent ambiguous
          attribution, concurrent active invoices sharing an identical <code>amount_grains</code>
          return <code>409 STATIC_ADDRESS_AMOUNT_CONFLICT</code>.
        </p>
      </article>
      <article class="vs-card">
        <p class="mono vs-tag">On-Chain 03 · Auto-Derivation + Send</p>
        <h3>Encrypted HD Hot Wallet + 2FA</h3>
        <p>
          Create or import a 24-word BIP-39 Scruple seed (<code>BLAKE3("scruple-hd-v1" || seed || idx)</code>)
          with automatic even/odd receive &amp; change gap scans. Only the 64-byte master seed is
          stored (AES-256-GCM); signing keys are derived into <code>zeroize</code> memory and every
          Send / Send Max sweep requires store owner access plus a live 6-digit TOTP code.
        </p>
      </article>
    </div>
  </div>
</section>

<section class="section alt" id="developers">
  <div class="container">
    <div class="sec-head" data-reveal>
      <span class="num">04 / DEVELOPERS &amp; AGENTS</span>
      <h2>REST API, webhooks,<br /><em>and native MCP.</em></h2>
    </div>

    <div class="dev-grid" data-reveal>
      <div class="dev-copy">
        <p class="lede">
          Integrate Scruple into any storefront, billing pipeline, or autonomous agent in minutes.
        </p>
        <p>
          Mint store-scoped Bearer keys (<code>sp_…</code>) with fine-grained permissions:
          <code>store:read</code>, <code>invoices:read</code>, <code>invoices:write</code>,
          <code>webhooks:manage</code>, and <code>mcp:access</code>. Every ScruplePay server ships
          its own OpenAPI 3.1 schema at <code>/api/v1/openapi.json</code> and interactive docs at
          <code>/api/docs</code>.
        </p>

        <div class="mcp-box">
          <div class="mcp-head">
            <span class="mono">Native MCP tools · POST /mcp</span>
            <a class="mono text-link" href="/api/#mcp-server">Full schema →</a>
          </div>
          <div class="mcp-list">
            {#each mcpTools as tool}
              <div class="mcp-row">
                <code>{tool.name}</code>
                <span class="scope mono">{tool.scope}</span>
                <span class="mcp-desc">{tool.purpose}</span>
              </div>
            {/each}
          </div>
        </div>
      </div>

      <IntegrationHub />
    </div>
  </div>
</section>

<section class="section" id="security">
  <div class="container">
    <div class="sec-head" data-reveal>
      <span class="num">05 / ARCHITECTURE &amp; SECURITY</span>
      <h2>Defense in depth,<br /><em>clean boundaries.</em></h2>
    </div>

    <div class="ledger-grid" data-reveal>
      <ArchitectureAnatomy />
      <div class="features">
        {#each securityFeatures as f}
          <article>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </article>
        {/each}
      </div>
    </div>
  </div>
</section>

<section class="section alt" id="deploy">
  <div class="container">
    <div class="sec-head" data-reveal>
      <span class="num">06 / SELF-HOSTING</span>
      <h2>One command to deploy.<br /><em>Zero external databases.</em></h2>
    </div>

    <div class="run-grid" data-reveal>
      <div class="run-copy">
        <p class="lede">
          Run the bundled Docker Compose stack with an embedded validating Scruple node, wire in
          <code>SCRUPLE_MINT_URL</code> / <code>SCRUPLE_MINT_URLS</code> for SIP-0002 ecash, or
          point ScruplePay at your existing <code>scruple node --txindex</code>.
        </p>

        <aside class="receipt">
          <div class="stamp" aria-hidden="true">Zero fees · MIT</div>
          <p class="mono receipt-head">Default production topology</p>
          <dl>
            <div><dt class="mono">Checkout &amp; API</dt><dd>127.0.0.1:8080 -&gt; Caddy / Nginx TLS</dd></div>
            <div><dt class="mono">Ecash Mints</dt><dd>SCRUPLE_MINT_URL(S) -&gt; scruple-mint BFT</dd></div>
            <div><dt class="mono">Node P2P</dt><dd>18333 (mainnet) / 28333 (testnet)</dd></div>
            <div><dt class="mono">Node RPC</dt><dd>18332 internal Docker bridge only</dd></div>
            <div><dt class="mono">Persistence</dt><dd>SQLite WAL + ecash/*/wallet.json + .master_key</dd></div>
            <div><dt class="mono">Upstream Node</dt><dd>scruple v0.0.2 (unmodified)</dd></div>
          </dl>
          <p class="receipt-foot">
            Session cookies automatically enable <code>Secure</code> whenever
            <code>SCRUPLEPAY_PUBLIC_URL</code> starts with <code>https://</code>.
          </p>
        </aside>

        <ul class="reqs">
          <li><span class="mono">Bootstrap</span> First visit to <code>/</code> creates admin, initial store &amp; optional mint join</li>
          <li><span class="mono">Security</span> Enable RFC 6238 TOTP 2FA under <code>/admin/security</code> for sends &amp; melts</li>
          <li><span class="mono">Backups</span> Back up <code>.master_key</code> + offline 24-word phrases (ecash &amp; hot wallet)</li>
          <li><span class="mono">RBAC</span> Global <code>admin</code>/<code>user</code> + store <code>owner</code>/<code>manager</code>/<code>viewer</code></li>
        </ul>

        <p class="small">
          Read the full <a class="text-link" href="/docs/">deployment &amp; operator documentation</a>
          or inspect the <a class="text-link" href="https://github.com/scruple-money/scruple-pay" target="_blank" rel="noopener noreferrer">GitHub repository</a>.
        </p>
      </div>

      <DeployTerminal />
    </div>
  </div>
</section>

<section class="cta">
  <div class="container cta-inner" data-reveal>
    <span class="cta-glyph" aria-hidden="true">℈</span>
    <div>
      <p class="eyebrow">Ready to accept Scruple?</p>
      <h2>Self-host ScruplePay in minutes.</h2>
      <p class="lede">
        Deploy with Docker Compose, browse the complete operator documentation, or wire up the REST
        API and native MCP server.
      </p>
      <div class="cta-actions">
        <a class="btn" href="/docs/">Read documentation <span class="arr">→</span></a>
        <a class="btn btn-ghost" href="/api/">API &amp; MCP reference</a>
        <a class="btn btn-ghost" href="/architecture/">Architecture spec</a>
        <a class="btn btn-ghost" href="https://github.com/scruple-money/scruple-pay" target="_blank" rel="noopener noreferrer">GitHub <span class="arr">↗</span></a>
      </div>
    </div>
  </div>
</section>

<style>
  [data-reveal] {
    opacity: 0;
    transform: translateY(16px);
    transition: opacity 650ms ease, transform 650ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  :global([data-reveal].visible) {
    opacity: 1;
    transform: none;
  }

  .hero {
    position: relative;
    padding-top: clamp(2rem, 5.5vw, 4.6rem);
    overflow: hidden;
  }

  .hero::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: linear-gradient(to right, var(--line) 1px, transparent 1px);
    background-size: calc(100% / 12) 100%;
    opacity: 0.42;
    pointer-events: none;
  }

  .hero-grid {
    position: relative;
    display: grid;
    grid-template-columns: 1.2fr 0.8fr;
    gap: clamp(1.5rem, 4vw, 4rem);
    align-items: center;
  }

  h1 {
    font-size: clamp(3.3rem, 7.2vw, 7rem);
    line-height: 0.9;
    margin: 1.4rem 0 1.4rem;
    letter-spacing: -0.028em;
  }

  h1 em {
    font-style: italic;
    color: var(--rust);
  }

  .hero-copy .lede {
    max-width: 52ch;
  }

  .hero-copy .lede strong {
    color: var(--ink);
    font-weight: 560;
  }

  .hero-actions {
    display: flex;
    gap: 0.7rem;
    flex-wrap: wrap;
    margin-top: 1.8rem;
  }

  .hero-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem 1.15rem;
    margin-top: 1.5rem;
    color: var(--muted);
  }

  .hero-meta span::before {
    content: '· ';
    color: var(--rust);
  }

  .hero-seal {
    max-width: 440px;
    width: 100%;
    justify-self: end;
    animation: rise 1000ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .hero-copy {
    animation: rise 850ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  .stats {
    position: relative;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    margin-top: clamp(2rem, 4.5vw, 3.8rem);
    border-top: 1px solid var(--line-strong);
    border-bottom: 1px solid var(--line-strong);
  }

  .stat {
    padding: 1.35rem 1.2rem 1.35rem 0;
    border-right: 1px solid var(--line);
  }

  .stat:last-child {
    border-right: 0;
  }

  .stat:not(:first-child) {
    padding-left: 1.2rem;
  }

  .value {
    font-family: var(--display);
    font-size: clamp(2.2rem, 3.8vw, 3.3rem);
    line-height: 1;
  }

  .label {
    margin-top: 0.55rem;
    color: var(--muted);
  }

  .section {
    padding: clamp(3.5rem, 7.5vw, 6.5rem) 0;
  }

  .alt {
    background: rgba(23, 20, 13, 0.028);
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }

  .sec-head {
    margin-bottom: clamp(1.8rem, 3.8vw, 3rem);
    flex-wrap: wrap;
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border: 1px solid var(--line-strong);
  }

  .card {
    padding: clamp(1.3rem, 2.6vw, 2.1rem);
    border-right: 1px solid var(--line-strong);
    background: var(--paper-hi);
    transition: background 180ms ease;
  }

  .card:last-child {
    border-right: 0;
  }

  .card:hover {
    background: #fff;
  }

  .card-num {
    color: var(--rust);
    margin-bottom: 1.2rem;
  }

  .card h3 {
    font-size: 1.9rem;
    margin-bottom: 0.7rem;
  }

  .card p {
    color: var(--ink-2);
    font-size: 0.98rem;
    line-height: 1.56;
  }

  .split {
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: clamp(1.5rem, 4vw, 4rem);
    align-items: start;
  }

  .basics-split {
    margin-top: clamp(2.2rem, 4.5vw, 3.8rem);
  }

  .prose p,
  .dev-copy p {
    margin-bottom: 1.05rem;
    max-width: 58ch;
    color: var(--ink-2);
  }

  .prose .lede,
  .dev-copy .lede {
    color: var(--ink);
  }

  .hero-copy .lede code,
  .prose code,
  .dev-copy code,
  .vs-card code,
  .compare-intro code,
  .demo-intro code {
    font-family: var(--mono);
    font-size: 0.84em;
    color: var(--rust-deep);
    background: rgba(168, 58, 30, 0.08);
    padding: 0.06em 0.28em;
  }

  .dark .demo-intro code {
    color: var(--paper-hi);
    background: rgba(243, 239, 228, 0.14);
  }

  .definition {
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
    padding: clamp(1.2rem, 3vw, 2rem);
    box-shadow: 8px 8px 0 rgba(23, 20, 13, 0.06);
  }

  .word {
    font-family: var(--display);
    font-size: clamp(2.4rem, 4.4vw, 3.6rem);
    line-height: 1;
  }

  .pos {
    color: var(--rust);
    margin: 0.55rem 0 1.1rem;
  }

  .definition ol {
    margin: 0;
    padding-left: 1.1rem;
    color: var(--ink-2);
  }

  .definition li {
    margin-bottom: 0.55rem;
    line-height: 1.45;
  }

  .definition li::marker {
    font-family: var(--mono);
    color: var(--rust);
    font-size: 0.85em;
  }

  .definition code {
    font-family: var(--mono);
    font-size: 0.84em;
    color: var(--rust-deep);
  }

  .definition .foot {
    margin-top: 1.3rem;
    padding-top: 0.95rem;
    border-top: 1px solid var(--line);
    color: var(--muted);
  }

  .dark {
    background: var(--ink);
    color: var(--paper-lo);
  }

  .dark .sec-head {
    border-top-color: rgba(243, 239, 228, 0.4);
  }

  .dark .sec-head h2 {
    color: var(--paper-hi);
  }

  .dark .lede {
    color: rgba(243, 239, 228, 0.82);
  }

  .demo-intro {
    display: flex;
    justify-content: space-between;
    gap: 2rem;
    align-items: flex-end;
    flex-wrap: wrap;
    margin-bottom: clamp(1.8rem, 3.5vw, 2.6rem);
  }

  .demo-intro .lede {
    max-width: 62ch;
  }

  .demo-note {
    color: var(--rust);
    line-height: 1.7;
  }

  .deep-banner {
    background: var(--paper-lo);
    border-top: 1px solid var(--line-strong);
    border-bottom: 1px solid var(--line);
    padding: 1.4rem 0;
  }

  .deep-inner {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem 2rem;
    flex-wrap: wrap;
  }

  .deep-label {
    color: var(--rust);
  }

  .deep-text {
    font-size: 0.94rem;
    color: var(--ink-2);
  }

  .compare-intro {
    max-width: 64ch;
    margin-bottom: clamp(1.6rem, 3vw, 2.2rem);
  }

  .table-wrap {
    margin-top: 1.4rem;
    overflow-x: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
    background: var(--paper-hi);
  }

  th {
    font-family: var(--mono);
    font-size: 0.58rem;
    letter-spacing: 0.11em;
    text-transform: uppercase;
    text-align: left;
    background: var(--ink);
    color: var(--paper-hi);
    padding: 0.85rem 0.95rem;
    border: 1px solid var(--ink);
  }

  td {
    padding: 0.8rem 0.95rem;
    border: 1px solid var(--line);
    color: var(--ink-2);
    vertical-align: top;
  }

  td:first-child {
    color: var(--ink);
  }

  .compare-table th.col-rec {
    background: var(--rust);
    border-color: var(--rust);
  }

  .compare-table td.col-rec {
    background: rgba(168, 58, 30, 0.055);
    color: var(--ink);
    font-weight: 500;
  }

  .good {
    color: var(--olive);
    font-weight: 600;
  }

  .vs-cards {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.6rem;
    margin-top: clamp(2rem, 3.8vw, 3rem);
  }

  .vs-cards-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .vs-card {
    border-top: 2px solid var(--line-strong);
    padding-top: 1.15rem;
  }

  .vs-card-featured {
    border-top-color: var(--rust);
  }

  .vs-tag {
    color: var(--rust);
    margin-bottom: 0.45rem;
  }

  .vs-card h3 {
    font-size: 1.55rem;
    margin-bottom: 0.65rem;
  }

  .vs-card p {
    font-size: 0.94rem;
    line-height: 1.56;
    color: var(--ink-2);
  }

  .dev-grid {
    display: grid;
    grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.04fr);
    gap: clamp(1.5rem, 3.5vw, 3rem);
    align-items: start;
  }

  .mcp-box {
    margin-top: 1.5rem;
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
  }

  .mcp-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 0.95rem;
    border-bottom: 1px solid var(--line-strong);
    color: var(--rust);
  }

  .mcp-list {
    display: flex;
    flex-direction: column;
  }

  .mcp-row {
    display: grid;
    grid-template-columns: auto auto minmax(0, 1fr);
    gap: 0.4rem 0.75rem;
    align-items: baseline;
    padding: 0.62rem 0.95rem;
    border-bottom: 1px solid var(--line);
    font-size: 0.84rem;
  }

  .mcp-row:last-child {
    border-bottom: 0;
  }

  .mcp-row code {
    font-size: 0.72rem;
    color: var(--ink);
    background: none;
    padding: 0;
    font-weight: 600;
  }

  .scope {
    font-size: 0.54rem;
    color: var(--olive);
    border: 1px solid rgba(89, 97, 63, 0.35);
    background: rgba(120, 164, 123, 0.12);
    padding: 0.14rem 0.38rem;
    text-transform: none;
    letter-spacing: 0.04em;
  }

  .mcp-desc {
    color: var(--muted);
    font-size: 0.82rem;
    line-height: 1.35;
  }

  .ledger-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: clamp(1.5rem, 3vw, 3rem);
    align-items: start;
  }

  .features {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.4rem 1.6rem;
  }

  .features h3 {
    font-size: 1.35rem;
    line-height: 1.05;
    margin-bottom: 0.45rem;
  }

  .features p {
    font-size: 0.9rem;
    line-height: 1.5;
    color: var(--ink-2);
  }

  .features article {
    border-top: 1px solid var(--line-strong);
    padding-top: 0.9rem;
  }

  .run-grid {
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    gap: clamp(1.5rem, 4vw, 3rem);
    align-items: start;
  }

  .receipt {
    position: relative;
    margin-top: 1.6rem;
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
    padding: clamp(1.1rem, 2.5vw, 1.5rem);
    box-shadow: 7px 7px 0 rgba(23, 20, 13, 0.06);
  }

  .stamp {
    position: absolute;
    top: -18px;
    right: 16px;
    transform: rotate(-6deg);
    border: 2px solid var(--rust);
    color: var(--rust);
    font-family: var(--mono);
    font-size: 0.64rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    padding: 0.35rem 0.6rem;
    background: var(--paper-hi);
  }

  .receipt-head {
    color: var(--rust);
    margin-bottom: 0.9rem;
  }

  .receipt dl {
    margin: 0 0 0.95rem;
  }

  .receipt dl > div {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.45rem 0;
    border-bottom: 1px dashed var(--line-strong);
  }

  .receipt dt {
    color: var(--muted);
  }

  .receipt dd {
    margin: 0;
    font-family: var(--mono);
    font-size: 0.7rem;
    text-align: right;
    overflow-wrap: anywhere;
  }

  .receipt-foot {
    font-size: 0.84rem;
    color: var(--muted);
    line-height: 1.5;
  }

  .receipt-foot code,
  .reqs code,
  .run-copy .lede code {
    font-family: var(--mono);
    font-size: 0.82em;
    color: var(--rust-deep);
  }

  .reqs {
    list-style: none;
    padding: 0;
    margin: 1.6rem 0 1.2rem;
    border-top: 1px solid var(--line-strong);
  }

  .reqs li {
    padding: 0.7rem 0;
    border-bottom: 1px solid var(--line);
    font-size: 0.94rem;
    color: var(--ink-2);
  }

  .reqs .mono {
    display: inline-block;
    min-width: 6.2rem;
    color: var(--rust);
  }

  .cta {
    padding: clamp(3rem, 7vw, 5.8rem) 0;
    border-top: 1px solid var(--line-strong);
    background: rgba(168, 58, 30, 0.045);
  }

  .cta-inner {
    display: flex;
    align-items: center;
    gap: clamp(1.5rem, 5vw, 4rem);
  }

  .cta-glyph {
    font-family: var(--glyph);
    font-size: clamp(6rem, 13vw, 11rem);
    line-height: 0.85;
    color: var(--rust);
  }

  .cta h2 {
    font-size: clamp(2.6rem, 5.5vw, 4.6rem);
    margin: 0.75rem 0 0.95rem;
  }

  .cta-actions {
    display: flex;
    gap: 0.7rem;
    flex-wrap: wrap;
    margin-top: 1.5rem;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-reveal] {
      opacity: 1;
      transform: none;
    }
  }

  @media (max-width: 1080px) {
    .hero-grid {
      grid-template-columns: 1fr;
    }

    .hero-seal {
      max-width: 360px;
      justify-self: start;
      margin-top: 1rem;
    }

    .split,
    .dev-grid,
    .ledger-grid,
    .run-grid,
    .vs-cards {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 820px) {
    .cards {
      grid-template-columns: 1fr;
    }

    .card {
      border-right: 0;
      border-bottom: 1px solid var(--line-strong);
    }

    .card:last-child {
      border-bottom: 0;
    }

    .mcp-row {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 760px) {
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .stat:nth-child(2) {
      border-right: 0;
    }

    .stat:nth-child(-n + 2) {
      border-bottom: 1px solid var(--line);
    }

    .features {
      grid-template-columns: 1fr;
    }

    .cta-inner {
      flex-direction: column;
      align-items: flex-start;
    }
  }
</style>
