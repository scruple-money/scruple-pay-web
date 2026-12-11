<script>
  const stackLayers = [
    { name: 'SIP-0002 Ecash', weight: 20, color: '#a83a1e', note: 'Winterfell STARKs, ML-DSA-65, encrypted wallets' },
    { name: 'Axum HTTP', weight: 18, color: '#17140d', note: 'REST /api/v1, Checkout, SSE, MCP, Svelte 5' },
    { name: 'Core Engine', weight: 18, color: '#59613f', note: 'Dual-rail FSM, SQIsign HD, 2FA TOTP' },
    { name: 'SQLite WAL', weight: 15, color: '#78a47b', note: '20 tables + AES-256-GCM secrets' },
    { name: 'Watcher', weight: 15, color: '#a8863a', note: 'address_history, dsproofs & melt polling' },
    { name: 'Webhooks', weight: 14, color: '#3d392c', note: 'HMAC-SHA256, SSRF IP-pin, 8 retries' }
  ];

  const states = [
    {
      id: 'new',
      label: 'new',
      color: '#3d392c',
      rule: 'Invoice created (ecash-default, dual-rail, or on-chain-only) with allowlisted mint details and/or L1 address and expiry timer.'
    },
    {
      id: 'processing',
      label: 'processing',
      color: '#a8863a',
      rule: 'On-chain received_grains >= min_due seen in mempool; waiting on required_confirmations (or >= 1 conf if dsproof detected).'
    },
    {
      id: 'settled',
      label: 'settled',
      color: '#59613f',
      rule: 'Terminal success. Instant via SIP-0002 ecash swap-on-receipt (paid_method = "ecash"), or on-chain at 0-conf / required_confirmations.'
    },
    {
      id: 'expired',
      label: 'expired',
      color: '#6f6959',
      rule: 'Deadline elapsed with 0 grains received. Dedicated L1 pool addresses stay monitored 15m for late payments.'
    },
    {
      id: 'invalid',
      label: 'invalid',
      color: '#a83a1e',
      rule: 'Flagged with status_reason: underpaid, paid_after_expiry, or payment_dropped. Post-swap conflicts log checkout_unapplied (409).'
    }
  ];

  let selectedState = $state('settled');
  let activeState = $derived(states.find((s) => s.id === selectedState) ?? states[2]);
</script>

<div class="anatomy">
  <div class="row-head">
    <span class="mono">Single-binary runtime</span>
    <span class="mono total">Rust (Axum 0.8) + SQLite WAL + Svelte 5</span>
  </div>

  <div class="bar" role="img" aria-label="ScruplePay single binary architecture layers">
    {#each stackLayers as layer}
      <span style="width: {layer.weight}%; background: {layer.color}" title="{layer.name} · {layer.note}"></span>
    {/each}
  </div>

  <div class="legend">
    {#each stackLayers as layer}
      <div class="cell">
        <span class="swatch" style="background: {layer.color}"></span>
        <div>
          <p class="field">{layer.name}</p>
          <p class="note">{layer.note}</p>
        </div>
      </div>
    {/each}
  </div>

  <div class="row-head state-head">
    <span class="mono">Invoice state machine</span>
    <span class="mono total">Atomic SQLite + SSE + Webhook on every transition</span>
  </div>

  <div class="state-rail" role="tablist" aria-label="Invoice states">
    {#each states as st}
      <button
        type="button"
        role="tab"
        aria-selected={selectedState === st.id}
        class:active={selectedState === st.id}
        style="--st-color: {st.color}"
        onclick={() => (selectedState = st.id)}
      >
        <span class="dot"></span>
        <span>{st.label}</span>
      </button>
    {/each}
  </div>

  <div class="state-detail">
    <p class="mono state-title">status = "{activeState.label}"</p>
    <p class="state-desc">{activeState.rule}</p>
  </div>

  <p class="foot">
    Talks pure-Rust HTTP/JSON to allowlisted <code>scruple-mint</code> federations (SIP-0002 v1.1)
    and unmodified HTTP/1.1 JSON-RPC (<code>X-Scruple-Cookie</code> auto-reload) to upstream
    <code>scruple node v0.0.2 --txindex</code>.
  </p>
</div>

<style>
  .anatomy {
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
    padding: clamp(1rem, 2.5vw, 1.6rem);
  }

  .row-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem;
    flex-wrap: wrap;
    color: var(--rust);
    margin-bottom: 0.8rem;
  }

  .total {
    color: var(--muted);
    font-size: 0.6rem;
  }

  .bar {
    display: flex;
    height: 38px;
    border: 1px solid var(--ink);
    overflow: hidden;
  }

  .bar span {
    display: block;
    height: 100%;
    border-right: 1px solid var(--paper);
  }

  .bar span:last-child {
    border-right: 0;
  }

  .legend {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.9rem 1.1rem;
    margin-top: 1.1rem;
  }

  .cell {
    display: flex;
    gap: 0.5rem;
    align-items: flex-start;
  }

  .swatch {
    width: 9px;
    height: 9px;
    flex-shrink: 0;
    margin-top: 0.35rem;
  }

  .field {
    font-family: var(--mono);
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--ink);
  }

  .note {
    font-size: 0.8rem;
    color: var(--muted);
    line-height: 1.38;
    margin-top: 0.15rem;
  }

  .state-head {
    margin-top: 1.8rem;
    padding-top: 1.3rem;
    border-top: 1px solid var(--line);
  }

  .state-rail {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .state-rail button {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    border: 1px solid var(--line-strong);
    background: var(--paper);
    color: var(--ink-2);
    font-family: var(--mono);
    font-size: 0.64rem;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    padding: 0.48rem 0.72rem;
    transition: background 140ms ease, color 140ms ease, border-color 140ms ease;
  }

  .state-rail button .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--st-color);
  }

  .state-rail button.active {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--paper-hi);
  }

  .state-detail {
    margin-top: 0.9rem;
    padding: 0.85rem 1rem;
    border-left: 3px solid var(--rust);
    background: rgba(168, 58, 30, 0.055);
  }

  .state-title {
    color: var(--rust);
    font-size: 0.64rem;
    text-transform: none;
    letter-spacing: 0.06em;
    margin-bottom: 0.35rem;
  }

  .state-desc {
    font-size: 0.9rem;
    line-height: 1.5;
    color: var(--ink-2);
  }

  .foot {
    margin-top: 1.3rem;
    padding-top: 0.95rem;
    border-top: 1px solid var(--line);
    font-size: 0.86rem;
    color: var(--ink-2);
  }

  code {
    font-family: var(--mono);
    font-size: 0.78em;
    color: var(--rust-deep);
  }

  @media (max-width: 620px) {
    .legend {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
