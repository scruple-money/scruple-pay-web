<script>
  import { onMount } from 'svelte';

  const SAMPLE_VOUCHER = 'scruple-pay-voucher-250-instant-demo';
  const SAMPLE_ADDRESS = 'xsl1p8v7q4k2m9n3r6w5t0y8c4f1h7j2d9s6a3e5u8x0z2q4m7k9n3';

  const scenarios = {
    online: {
      label: 'Online Store (2.50 XSL)',
      storeName: 'Apothecary Goods',
      orderId: 'ORD-1042',
      description: 'Handcrafted Leather Satchel',
      amountXsl: '2.50',
      instantEnabled: true,
      directEnabled: true,
      defaultTab: 'instant',
      destinationInstant: 'Store Instant Balance',
      destinationDirect: 'Offline Savings Vault'
    },
    cafe: {
      label: 'Coffee Counter (0.05 XSL)',
      storeName: 'Morning Roast Cafe',
      orderId: 'POS-308',
      description: 'Oat Latte & Almond Croissant',
      amountXsl: '0.05',
      instantEnabled: true,
      directEnabled: false,
      defaultTab: 'instant',
      destinationInstant: 'Register Instant Balance',
      destinationDirect: 'Offline Savings Vault'
    },
    invoice: {
      label: 'Client Deposit (150.00 XSL)',
      storeName: 'Northstar Design Studio',
      orderId: 'INV-209',
      description: 'Website Redesign · 50% Deposit',
      amountXsl: '150.00',
      instantEnabled: false,
      directEnabled: true,
      defaultTab: 'direct',
      destinationInstant: 'Store Instant Balance',
      destinationDirect: 'Shared Company Treasury'
    }
  };

  let scenarioKey = $state('online');
  let activeMethodTab = $state('instant'); // 'instant' | 'direct'
  let status = $state('waiting'); // 'waiting' | 'verifying' | 'paid' | 'expired'
  let paidVia = $state(null); // null | 'instant' | 'direct'
  let issueBanner = $state(null); // null | { title: string, msg: string }
  let voucherInput = $state(SAMPLE_VOUCHER);
  let secondsLeft = $state(894);
  let merchantTab = $state('dashboard'); // 'dashboard' | 'developer'
  let copiedField = $state('');
  let seq = $state(1);

  let scenario = $derived(scenarios[scenarioKey]);
  let invoiceCode = $derived(`${scenario.orderId.toLowerCase()}-${seq}`);
  let checkoutLink = $derived(`https://pay.yourstore.com/i/${invoiceCode}`);
  let qrSeed = $derived(`${checkoutLink}:${activeMethodTab}:${scenario.amountXsl}`);

  let statusBadge = $derived.by(() => {
    if (status === 'paid') {
      return {
        label: 'Paid ✓',
        cls: 'settled',
        note: 'Payment verified in full. Your customer is automatically redirected to your thank-you page.'
      };
    }
    if (status === 'expired') {
      return {
        label: 'Expired',
        cls: 'expired',
        note: 'This checkout link timed out without payment. You can generate a fresh link anytime.'
      };
    }
    if (status === 'verifying') {
      return {
        label: 'Verifying…',
        cls: 'processing',
        note: 'Payment detected and being confirmed before marking the order ready to ship.'
      };
    }
    if (activeMethodTab === 'instant' && scenario.instantEnabled) {
      return {
        label: 'Ready to Pay',
        cls: 'new',
        note: 'Customer scans the QR code with their Scruple wallet (or pastes a voucher) for instant confirmation.'
      };
    }
    return {
      label: 'Ready to Pay',
      cls: 'new',
      note: 'Customer scans the QR code or sends the exact total directly to your business vault.'
    };
  });

  // Deterministic 21x21 QR preview seeded from the current order
  let qrCells = $derived.by(() => {
    const size = 21;
    const grid = Array.from({ length: size }, () => Array(size).fill(false));

    function drawFinder(r0, c0) {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || inner;
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    let hash = 2166136261;
    for (let i = 0; i < qrSeed.length; i++) {
      hash ^= qrSeed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinder =
          (r < 8 && c < 8) ||
          (r < 8 && c >= size - 8) ||
          (r >= size - 8 && c < 8) ||
          r === 6 ||
          c === 6;
        if (inFinder) continue;
        hash ^= (r * 31 + c * 17 + seq) & 0xff;
        hash = Math.imul(hash, 16777619) >>> 0;
        grid[r][c] = (hash & 3) !== 0 && (hash & 1) === 1;
      }
    }
    return grid;
  });

  let formattedTimer = $derived.by(() => {
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  });

  let activityLog = $state([
    {
      time: '00:00',
      tag: 'Created',
      summary: 'Checkout page opened for Order ORD-1042 (2.50 XSL)'
    }
  ]);

  let webhookPreview = $derived({
    event: status === 'paid' ? 'invoice.settled' : status === 'expired' ? 'invoice.expired' : 'invoice.created',
    order_id: scenario.orderId,
    store: scenario.storeName,
    status: status === 'paid' ? 'settled' : status === 'expired' ? 'expired' : 'new',
    amount_xsl: scenario.amountXsl,
    received_xsl: status === 'paid' ? scenario.amountXsl : '0.00',
    processing_fee: '0%',
    payment_method:
      paidVia === 'instant'
        ? 'instant_digital_cash'
        : paidVia === 'direct'
          ? 'direct_transfer'
          : null
  });

  function pushActivity(tag, summary) {
    const elapsed = 894 - secondsLeft;
    const m = Math.floor(Math.max(0, elapsed) / 60);
    const s = Math.max(0, elapsed) % 60;
    const time = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    activityLog = [{ time, tag, summary }, ...activityLog].slice(0, 5);
  }

  function simulatePayment() {
    if (status === 'paid' || status === 'expired') return;
    issueBanner = null;
    const method = activeMethodTab === 'instant' && scenario.instantEnabled ? 'instant' : 'direct';
    paidVia = method;
    status = 'paid';
    if (method === 'instant') {
      pushActivity('Verified', `Received ${scenario.amountXsl} XSL instantly — 0% fee`);
      pushActivity('Ready', `Order ${scenario.orderId} marked paid and ready to fulfill`);
    } else {
      pushActivity('Verified', `Direct transfer of ${scenario.amountXsl} XSL confirmed to your vault`);
      pushActivity('Ready', `Order ${scenario.orderId} marked paid — customer redirected`);
    }
  }

  function simulateWrongAmount() {
    if (status === 'paid' || status === 'expired') return;
    issueBanner = {
      title: 'Payment blocked · Wrong amount',
      msg: `The amount sent was less than ${scenario.amountXsl} XSL. ScruplePay rejected it automatically so you never ship an underpaid order.`
    };
    pushActivity('Protected', 'Rejected an underpaid attempt before marking the order paid');
  }

  function simulateExpiry() {
    if (status === 'paid' || status === 'expired') return;
    status = 'expired';
    paidVia = null;
    issueBanner = null;
    secondsLeft = 0;
    pushActivity('Expired', `Checkout link for ${scenario.orderId} timed out with no payment`);
  }

  function selectScenario(key = scenarioKey) {
    scenarioKey = key;
    const next = scenarios[key];
    activeMethodTab = next.defaultTab;
    seq += 1;
    status = 'waiting';
    paidVia = null;
    issueBanner = null;
    voucherInput = SAMPLE_VOUCHER;
    secondsLeft = 894;
    activityLog = [
      {
        time: '00:00',
        tag: 'Created',
        summary: `Checkout page opened for ${next.orderId} (${next.amountXsl} XSL)`
      }
    ];
  }

  async function copyText(key, value) {
    try {
      await navigator.clipboard.writeText(value);
      copiedField = key;
      setTimeout(() => (copiedField = ''), 1400);
    } catch {
      copiedField = '';
    }
  }

  onMount(() => {
    const id = setInterval(() => {
      if (status === 'waiting' && secondsLeft > 1) {
        secondsLeft -= 1;
      }
    }, 1000);
    return () => clearInterval(id);
  });
</script>

<div class="sim-shell">
  <div class="sim-controls">
    <div class="ctrl-group">
      <span class="mono ctrl-label">Choose a sample order</span>
      <div class="pill-row">
        {#each Object.entries(scenarios) as [key, item]}
          <button
            type="button"
            class:active={scenarioKey === key}
            onclick={() => selectScenario(key)}
          >
            {item.label}
          </button>
        {/each}
      </div>
    </div>
  </div>

  <div class="sim-grid">
    <!-- Left: What the customer sees -->
    <div class="checkout-card">
      <div class="chk-top">
        <div>
          <p class="mono chk-store">Customer view · {scenario.storeName} · {scenario.orderId}</p>
          <p class="chk-desc">{scenario.description}</p>
        </div>
        <span class="status-badge {statusBadge.cls} mono">{statusBadge.label}</span>
      </div>

      <div class="chk-amount">
        <div>
          <span class="amount-num">{scenario.amountXsl}</span>
          <span class="amount-sym">XSL <span class="glyph">℈</span></span>
        </div>
        <div class="chk-right-meta">
          <span class="mono grains">0% processing fee</span>
          <span class="mono timer">Expires {formattedTimer}</span>
        </div>
      </div>

      {#if scenario.instantEnabled && scenario.directEnabled}
        <div class="rail-tabs" role="tablist" aria-label="Customer payment option">
          <button
            type="button"
            role="tab"
            aria-selected={activeMethodTab === 'instant'}
            class:active={activeMethodTab === 'instant'}
            onclick={() => {
              activeMethodTab = 'instant';
              issueBanner = null;
            }}
          >
            Instant Payment (Default)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMethodTab === 'direct'}
            class:active={activeMethodTab === 'direct'}
            onclick={() => {
              activeMethodTab = 'direct';
              issueBanner = null;
            }}
          >
            Direct Transfer
          </button>
        </div>
      {/if}

      {#if issueBanner}
        <div class="ds-banner" role="status">
          <span class="mono">{issueBanner.title}</span>
          <p>{issueBanner.msg}</p>
        </div>
      {/if}

      <div class="chk-body">
        <div class="qr-frame" aria-label="Sample payment QR code">
          <svg viewBox="0 0 21 21" shape-rendering="crispEdges">
            <rect width="21" height="21" fill="#faf7ef" />
            {#each qrCells as row, r}
              {#each row as on, c}
                {#if on}
                  <rect x={c} y={r} width="1" height="1" fill="#17140d" />
                {/if}
              {/each}
            {/each}
          </svg>
          <span class="mono qr-cap">Scan with Scruple Wallet</span>
        </div>

        <div class="chk-fields">
          {#if activeMethodTab === 'instant' && scenario.instantEnabled}
            <div class="field-box">
              <span class="mono f-label">Shareable checkout link</span>
              <div class="f-row">
                <code>{checkoutLink}</code>
                <button type="button" class="mini-copy mono" onclick={() => copyText('link', checkoutLink)}>
                  {copiedField === 'link' ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
            </div>

            <div class="field-box token-box">
              <span class="mono f-label">Or paste a digital cash voucher</span>
              <div class="f-row">
                <input
                  type="text"
                  class="token-input"
                  bind:value={voucherInput}
                  disabled={status === 'paid' || status === 'expired'}
                  aria-label="Digital cash voucher"
                />
                <button
                  type="button"
                  class="mini-copy mini-submit mono"
                  disabled={status === 'paid' || status === 'expired'}
                  onclick={simulatePayment}
                >
                  Pay
                </button>
              </div>
            </div>
          {:else}
            <div class="field-box">
              <span class="mono f-label">Direct destination</span>
              <div class="f-row">
                <code>{scenario.destinationDirect}</code>
              </div>
            </div>

            <div class="field-box">
              <span class="mono f-label">Store payment address</span>
              <div class="f-row">
                <code>{SAMPLE_ADDRESS.slice(0, 32)}…</code>
                <button type="button" class="mini-copy mono" onclick={() => copyText('addr', SAMPLE_ADDRESS)}>
                  {copiedField === 'addr' ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
            </div>
          {/if}

          <p class="chk-status-note">{statusBadge.note}</p>
        </div>
      </div>

      <div class="sim-actions">
        <span class="mono act-label">Try simulating a customer:</span>
        <div class="act-btns">
          <button
            type="button"
            class="act-btn primary"
            disabled={status === 'paid' || status === 'expired'}
            onclick={simulatePayment}
          >
            Simulate Customer Payment
          </button>
          <button
            type="button"
            class="act-btn warn"
            disabled={status === 'paid' || status === 'expired'}
            onclick={simulateWrongAmount}
          >
            Wrong Amount
          </button>
          <button
            type="button"
            class="act-btn"
            disabled={status === 'paid' || status === 'expired'}
            onclick={simulateExpiry}
          >
            Expire Link
          </button>
          <button type="button" class="act-btn ghost" onclick={() => selectScenario()}>
            Reset
          </button>
        </div>
      </div>
    </div>

    <!-- Right: What the business owner sees -->
    <div class="inspector">
      <div class="insp-tabs" role="tablist" aria-label="Business dashboard preview">
        <button
          type="button"
          role="tab"
          aria-selected={merchantTab === 'dashboard'}
          class:active={merchantTab === 'dashboard'}
          onclick={() => (merchantTab = 'dashboard')}
        >
          Your Store Dashboard
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={merchantTab === 'developer'}
          class:active={merchantTab === 'developer'}
          onclick={() => (merchantTab = 'developer')}
        >
          For Your Developer
        </button>
      </div>

      {#if merchantTab === 'dashboard'}
        <div class="insp-body">
          <p class="mono insp-route">Live order summary · {scenario.storeName}</p>

          <div class="merchant-summary">
            <div class="ms-row">
              <span class="ms-k">Order status</span>
              <span class="ms-v" class:paid={status === 'paid'} class:expired={status === 'expired'}>
                {status === 'paid'
                  ? 'Paid — Ready to fulfill'
                  : status === 'expired'
                    ? 'Expired (unpaid)'
                    : 'Waiting for payment'}
              </span>
            </div>
            <div class="ms-row">
              <span class="ms-k">Amount collected</span>
              <span class="ms-v">{status === 'paid' ? `${scenario.amountXsl} XSL` : '0.00 XSL'}</span>
            </div>
            <div class="ms-row">
              <span class="ms-k">Processing fee</span>
              <span class="ms-v paid">0% — You keep 100%</span>
            </div>
            <div class="ms-row">
              <span class="ms-k">Funds destination</span>
              <span class="ms-v">
                {paidVia === 'instant'
                  ? scenario.destinationInstant
                  : paidVia === 'direct'
                    ? scenario.destinationDirect
                    : activeMethodTab === 'instant' && scenario.instantEnabled
                      ? scenario.destinationInstant
                      : scenario.destinationDirect}
              </span>
            </div>
          </div>

          <div class="activity-head mono">Recent activity</div>
          <div class="log-list">
            {#each activityLog as item}
              <div class="log-row">
                <span class="mono log-t">{item.time}</span>
                <span class="mono log-ev">{item.tag}</span>
                <span class="log-msg">{item.summary}</span>
              </div>
            {/each}
          </div>

          <p class="merchant-foot">
            {#if status === 'paid'}
              Order confirmed. Your dashboard updates automatically—and if connected to an online
              store, your website is notified right away to release or ship the order.
            {:else}
              Click <strong>Simulate Customer Payment</strong> on the left to watch how an order
              settles in real time.
            {/if}
          </p>
        </div>
      {:else}
        <div class="insp-body">
          <p class="mono insp-route">Automatic store notification (webhook)</p>
          <p class="dev-note">
            Whenever an order status changes, ScruplePay sends a signed notification straight to
            your website so it can unlock downloads or prepare shipping automatically.
          </p>
          <pre class="insp-code"><code>{JSON.stringify(webhookPreview, null, 2)}</code></pre>
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .sim-shell {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .sim-controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 1.2rem 2rem;
    padding-bottom: 1.2rem;
    border-bottom: 1px solid rgba(243, 239, 228, 0.16);
  }

  .ctrl-group {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .ctrl-label {
    color: rgba(243, 239, 228, 0.52);
    font-size: 0.6rem;
  }

  .pill-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .pill-row button {
    background: transparent;
    border: 1px solid rgba(243, 239, 228, 0.25);
    color: rgba(243, 239, 228, 0.72);
    font-family: var(--mono);
    font-size: 0.62rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.48rem 0.85rem;
    transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
  }

  .pill-row button:hover {
    border-color: var(--paper-hi);
    color: var(--paper-hi);
  }

  .pill-row button.active {
    background: var(--rust);
    border-color: var(--rust);
    color: var(--paper-hi);
  }

  .sim-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
    gap: 1.5rem;
    align-items: stretch;
  }

  .checkout-card {
    background: var(--paper-hi);
    color: var(--ink);
    border: 1px solid rgba(243, 239, 228, 0.35);
    padding: clamp(1.2rem, 2.6vw, 1.8rem);
    display: flex;
    flex-direction: column;
    gap: 1.05rem;
  }

  .chk-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    padding-bottom: 0.85rem;
    border-bottom: 1px solid var(--line);
  }

  .chk-store {
    color: var(--rust);
    margin-bottom: 0.3rem;
  }

  .chk-desc {
    font-family: var(--display);
    font-size: 1.55rem;
    line-height: 1.05;
    color: var(--ink);
  }

  .status-badge {
    padding: 0.32rem 0.6rem;
    font-size: 0.58rem;
    white-space: nowrap;
    border: 1px solid currentColor;
  }

  .status-badge.new {
    color: var(--ink-2);
    background: var(--paper-lo);
  }

  .status-badge.processing {
    color: #7c5812;
    background: rgba(168, 134, 58, 0.16);
  }

  .status-badge.settled {
    color: #2f4f32;
    background: rgba(120, 164, 123, 0.22);
    border-color: var(--olive);
  }

  .status-badge.expired {
    color: var(--muted);
    background: rgba(23, 20, 13, 0.08);
  }

  .chk-amount {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.8rem;
    padding: 0.85rem 1rem;
    background: var(--paper);
    border: 1px solid var(--line-strong);
  }

  .amount-num {
    font-family: var(--display);
    font-size: clamp(2.2rem, 3.8vw, 3rem);
    line-height: 0.9;
    color: var(--ink);
  }

  .amount-sym {
    font-family: var(--mono);
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: var(--rust);
    margin-left: 0.4rem;
  }

  .amount-sym .glyph {
    font-family: var(--glyph);
    font-size: 1.15em;
  }

  .chk-right-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.25rem;
  }

  .grains {
    color: var(--olive);
    font-size: 0.62rem;
  }

  .timer {
    color: var(--muted);
    font-size: 0.6rem;
  }

  .rail-tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border: 1px solid var(--line-strong);
    background: var(--paper);
  }

  .rail-tabs button {
    border: 0;
    border-right: 1px solid var(--line-strong);
    background: transparent;
    color: var(--muted);
    font-family: var(--mono);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    padding: 0.62rem 0.7rem;
    transition: background 140ms ease, color 140ms ease;
  }

  .rail-tabs button:last-child {
    border-right: 0;
  }

  .rail-tabs button.active {
    background: var(--ink);
    color: var(--paper-hi);
  }

  .ds-banner {
    padding: 0.72rem 0.9rem;
    border-left: 3px solid var(--rust);
    background: rgba(168, 58, 30, 0.1);
    color: var(--rust-deep);
  }

  .ds-banner .mono {
    display: block;
    margin-bottom: 0.25rem;
    font-weight: 700;
  }

  .ds-banner p {
    font-size: 0.84rem;
    line-height: 1.45;
  }

  .chk-body {
    display: grid;
    grid-template-columns: 164px minmax(0, 1fr);
    gap: 1.2rem;
    align-items: start;
  }

  .qr-frame {
    border: 1px solid var(--ink);
    background: #faf7ef;
    padding: 0.65rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    align-items: center;
  }

  .qr-frame svg {
    width: 100%;
    aspect-ratio: 1;
  }

  .qr-cap {
    font-size: 0.5rem;
    letter-spacing: 0.08em;
    color: var(--muted);
    text-align: center;
  }

  .chk-fields {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    min-width: 0;
  }

  .field-box {
    border: 1px solid var(--line);
    background: var(--paper);
    padding: 0.52rem 0.7rem;
  }

  .token-box {
    border-color: rgba(168, 58, 30, 0.42);
    background: rgba(168, 58, 30, 0.04);
  }

  .f-label {
    display: block;
    font-size: 0.52rem;
    color: var(--muted);
    margin-bottom: 0.28rem;
  }

  .f-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .f-row code {
    font-family: var(--mono);
    font-size: 0.7rem;
    color: var(--ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .token-input {
    flex: 1;
    min-width: 0;
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
    font-family: var(--mono);
    font-size: 0.68rem;
    padding: 0.26rem 0.45rem;
    color: var(--ink);
  }

  .token-input:disabled {
    opacity: 0.55;
  }

  .mini-copy {
    flex-shrink: 0;
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
    color: var(--ink);
    font-size: 0.54rem;
    padding: 0.22rem 0.48rem;
  }

  .mini-copy:hover:not(:disabled) {
    background: var(--ink);
    color: var(--paper-hi);
  }

  .mini-submit {
    background: var(--rust);
    border-color: var(--rust);
    color: var(--paper-hi);
    padding: 0.28rem 0.62rem;
  }

  .mini-submit:hover:not(:disabled) {
    background: var(--olive);
    border-color: var(--olive);
  }

  .mini-submit:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .chk-status-note {
    font-size: 0.85rem;
    line-height: 1.46;
    color: var(--ink-2);
  }

  .sim-actions {
    margin-top: auto;
    padding-top: 0.85rem;
    border-top: 1px dashed var(--line-strong);
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .act-label {
    font-size: 0.58rem;
    color: var(--muted);
  }

  .act-btns {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .act-btn {
    border: 1px solid var(--ink);
    background: var(--paper);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.48rem 0.75rem;
    transition: background 140ms ease, color 140ms ease, border-color 140ms ease;
  }

  .act-btn.primary {
    background: var(--ink);
    color: var(--paper-hi);
  }

  .act-btn.primary:hover:not(:disabled) {
    background: var(--olive);
    border-color: var(--olive);
  }

  .act-btn.warn:hover:not(:disabled) {
    background: var(--rust);
    border-color: var(--rust);
    color: var(--paper-hi);
  }

  .act-btn.ghost {
    border-color: var(--line-strong);
    background: transparent;
    color: var(--muted);
  }

  .act-btn:hover:not(:disabled) {
    background: var(--ink);
    color: var(--paper-hi);
  }

  .act-btn:disabled {
    opacity: 0.36;
    cursor: not-allowed;
  }

  .inspector {
    border: 1px solid rgba(243, 239, 228, 0.22);
    background: rgba(243, 239, 228, 0.035);
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .insp-tabs {
    display: flex;
    border-bottom: 1px solid rgba(243, 239, 228, 0.16);
  }

  .insp-tabs button {
    flex: 1;
    background: transparent;
    border: 0;
    border-right: 1px solid rgba(243, 239, 228, 0.16);
    color: rgba(243, 239, 228, 0.56);
    font-family: var(--mono);
    font-size: 0.62rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    padding: 0.85rem 0.9rem;
  }

  .insp-tabs button:last-child {
    border-right: 0;
  }

  .insp-tabs button.active {
    color: var(--paper-hi);
    background: rgba(243, 239, 228, 0.06);
    box-shadow: inset 0 -2px 0 var(--rust);
  }

  .insp-body {
    padding: 1.1rem 1.2rem;
    display: flex;
    flex-direction: column;
    gap: 0.95rem;
    flex: 1;
    min-width: 0;
  }

  .insp-route {
    color: var(--sage);
    font-size: 0.62rem;
    letter-spacing: 0.08em;
  }

  .merchant-summary {
    border: 1px solid rgba(243, 239, 228, 0.16);
    background: rgba(0, 0, 0, 0.25);
    padding: 0.4rem 0.9rem;
  }

  .ms-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem;
    padding: 0.55rem 0;
    border-bottom: 1px dashed rgba(243, 239, 228, 0.14);
    font-size: 0.88rem;
  }

  .ms-row:last-child {
    border-bottom: 0;
  }

  .ms-k {
    color: rgba(243, 239, 228, 0.55);
  }

  .ms-v {
    color: var(--paper-hi);
    font-weight: 500;
    text-align: right;
  }

  .ms-v.paid {
    color: var(--sage);
  }

  .ms-v.expired {
    color: rgba(243, 239, 228, 0.5);
  }

  .activity-head {
    color: rgba(243, 239, 228, 0.52);
    font-size: 0.58rem;
  }

  .log-list {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    padding-bottom: 0.7rem;
    border-bottom: 1px solid rgba(243, 239, 228, 0.14);
  }

  .log-row {
    display: grid;
    grid-template-columns: auto auto minmax(0, 1fr);
    gap: 0.6rem;
    align-items: baseline;
    font-size: 0.82rem;
  }

  .log-t {
    color: rgba(243, 239, 228, 0.42);
    font-size: 0.58rem;
  }

  .log-ev {
    color: var(--rust);
    font-size: 0.58rem;
    letter-spacing: 0.06em;
  }

  .log-msg {
    color: rgba(243, 239, 228, 0.82);
    line-height: 1.4;
  }

  .merchant-foot,
  .dev-note {
    font-size: 0.86rem;
    line-height: 1.5;
    color: rgba(243, 239, 228, 0.66);
    margin-top: auto;
  }

  .merchant-foot strong {
    color: var(--paper-hi);
  }

  .insp-code {
    margin: 0;
    padding: 0.9rem 1rem;
    background: rgba(0, 0, 0, 0.35);
    border: 1px solid rgba(243, 239, 228, 0.12);
    overflow: auto;
    flex: 1;
  }

  .insp-code code {
    font-family: var(--mono);
    font-size: 0.74rem;
    line-height: 1.65;
    color: rgba(243, 239, 228, 0.88);
    white-space: pre;
  }

  @media (max-width: 980px) {
    .sim-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 580px) {
    .chk-body {
      grid-template-columns: 1fr;
    }

    .qr-frame {
      max-width: 190px;
    }

    .chk-right-meta {
      align-items: flex-start;
    }
  }
</style>
