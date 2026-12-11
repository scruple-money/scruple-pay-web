<script>
  const tabs = [
    {
      id: 'docker',
      label: 'Docker Compose',
      caption: 'Boots an upstream validating scruple node (v0.0.2, --txindex) + scruple-pay, wired to your optional SIP-0002 scruple-mint federation.',
      commands: [
        '# 1. Clone ScruplePay and prepare environment config',
        'git clone https://github.com/scruple-money/scruple-pay.git',
        'cd scruple-pay',
        'cp .env.example .env',
        '',
        '# 2. Set public HTTPS URL & optional SIP-0002 ecash mint(s) in .env',
        '# SCRUPLEPAY_PUBLIC_URL=https://pay.example.com',
        '# SCRUPLEPAY_BIND_HOST=127.0.0.1',
        '# SCRUPLE_MINT_URL=https://mint.example.com',
        '# SCRUPLE_MINT_URLS=https://g1.mint.example.com,https://g2.mint.example.com',
        '',
        '# 3. Launch embedded scruple-node + scruplepay',
        'docker compose up -d',
        'docker compose ps',
        '',
        '# 4. Open http://localhost:8080 to bootstrap admin, store & ecash mint'
      ]
    },
    {
      id: 'external',
      label: 'External Node',
      caption: 'Connect ScruplePay to an existing validating scruple node (--txindex) and external or local scruple-mint guardians.',
      commands: [
        '# Configure external RPC URL, cookie/token & ecash mint in .env:',
        '# SCRUPLE_NODE_MODE=external',
        '# SCRUPLE_NETWORK=mainnet',
        '# SCRUPLE_RPC_URL=http://host.docker.internal:18332',
        '# SCRUPLE_RPC_COOKIE_PATH=/cookie/.cookie',
        '# SCRUPLE_MINT_URL=https://mint.example.com',
        '# (For local/host http:// mints on mainnet/testnet: SCRUPLE_MINT_ALLOW_LOCAL=true)',
        '',
        '# Start standalone ScruplePay container (no embedded node)',
        'docker compose -f docker-compose.external-node.yml up -d'
      ]
    },
    {
      id: 'cold',
      label: 'Cold Addresses',
      caption: 'Generate offline watch-only Bech32m addresses or a native 2-of-3 SQIsign multisig vault for on-chain invoices & ecash melts.',
      commands: [
        '# Option A: Generate a watch-only address pool offline (zero server keys)',
        'scruple wallet new --wallet merchant.json --encrypt',
        'for i in $(seq 1 50); do scruple wallet new --wallet merchant.json; done',
        'scruple wallet list --network mainnet --wallet merchant.json',
        '',
        '# Option B: Derive a canonical 2-of-3 v2 multisig cold vault (xsl1z...)',
        'scruple multisig address --network mainnet --threshold 2 \\',
        '  --pubkey <cosigner1_hex> \\',
        '  --pubkey <cosigner2_hex> \\',
        '  --pubkey <cosigner3_hex>'
      ]
    },
    {
      id: 'devnet',
      label: 'Local Devnet',
      caption: 'One-command devnet with isolated node, optional local scruple-mint wiring, and ready-to-paste ecash & on-chain helpers.',
      commands: [
        '# Requires Rust 1.80+, git, Node 22+, and local scruple binary',
        '# Pass SCRUPLE_MINT_URL (or SCRUPLE_MINT_URLS) if running a local devnet mint',
        'SCRUPLE_MINT_URL=http://127.0.0.1:8090 ./scripts/dev-local.sh',
        '',
        '# Optional: Run Svelte 5 frontend with Vite hot-reload (proxies :8080)',
        'cd frontend && npm install && npm run dev',
        '',
        '# Run full backend & frontend verification suite',
        'cargo fmt --all -- --check && cargo clippy --all-targets -- -D warnings && cargo test --locked'
      ]
    }
  ];

  let active = $state('docker');
  let copied = $state(false);
  let tab = $derived(tabs.find((t) => t.id === active) ?? tabs[0]);

  async function copy() {
    const text = tab.commands.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
      setTimeout(() => (copied = false), 1600);
    } catch {
      copied = false;
    }
  }
</script>

<div class="terminal">
  <div class="chrome">
    <div class="dots" aria-hidden="true"><span></span><span></span><span></span></div>
    <span class="title mono">scruple-pay · {tab.id}</span>
    <button class="copy mono" type="button" onclick={copy}>{copied ? 'Copied ✓' : 'Copy'}</button>
  </div>

  <div class="tabbar" role="tablist" aria-label="Deployment quickstart">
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

  <pre><code>{#each tab.commands as line}{#if line.startsWith('#')}<span class="comment">{line}</span>{:else}<span class="cmd">{line}</span>{/if}
{/each}</code></pre>
</div>

<style>
  .terminal {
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
    padding: 0.7rem 0.9rem;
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
    color: rgba(243, 239, 228, 0.55);
    flex: 1;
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
    color: rgba(243, 239, 228, 0.5);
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
    font-size: 0.85rem;
    color: rgba(243, 239, 228, 0.58);
  }

  pre {
    margin: 0;
    padding: 1rem 1.1rem 1.4rem;
    overflow-x: auto;
  }

  code {
    font-family: var(--mono);
    font-size: 0.75rem;
    line-height: 1.75;
  }

  .comment {
    color: rgba(243, 239, 228, 0.42);
  }

  .cmd {
    color: var(--paper-hi);
  }

  @media (max-width: 620px) {
    code {
      font-size: 0.66rem;
    }
  }
</style>
