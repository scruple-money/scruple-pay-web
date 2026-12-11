<script>
  const paymentFlow = [
    { name: '1. Create Order', weight: 25, color: '#17140d', note: 'Share a link or show a QR code' },
    { name: '2. Customer Pays', weight: 25, color: '#a83a1e', note: 'Scans from any Scruple wallet' },
    { name: '3. Auto-Verified', weight: 25, color: '#a8863a', note: 'Checked for full, valid payment' },
    { name: '4. Straight to You', weight: 25, color: '#59613f', note: 'Funds land in your wallet · 0% fee' }
  ];

  const states = [
    {
      id: 'ready',
      label: 'Ready to Pay',
      color: '#3d392c',
      rule: 'A checkout link and QR code are active for your customer with a clear countdown timer so pricing stays locked.'
    },
    {
      id: 'confirming',
      label: 'Confirming',
      color: '#a8863a',
      rule: 'A direct transfer has been spotted and is finishing verification. If anything looks unusual, ScruplePay holds the order until it is 100% confirmed.'
    },
    {
      id: 'paid',
      label: 'Paid',
      color: '#59613f',
      rule: 'Payment verified in full. Instant digital cash clears immediately; your dashboard updates and your customer is sent back to your thank-you page.'
    },
    {
      id: 'expired',
      label: 'Expired',
      color: '#6f6959',
      rule: 'The customer did not pay before the checkout window closed. No action needed—they can simply start a fresh checkout if they return.'
    },
    {
      id: 'attention',
      label: 'Needs Review',
      color: '#a83a1e',
      rule: 'If a customer pays the wrong amount or sends funds after a link expires, ScruplePay flags it clearly in your dashboard so nothing is ever lost.'
    }
  ];

  let selectedState = $state('paid');
  let activeState = $derived(states.find((s) => s.id === selectedState) ?? states[2]);
</script>

<div class="anatomy">
  <div class="row-head">
    <span class="mono">How every payment moves</span>
    <span class="mono total">Direct from customer to business</span>
  </div>

  <div class="bar" role="img" aria-label="Four-step ScruplePay payment flow">
    {#each paymentFlow as step}
      <span style="width: {step.weight}%; background: {step.color}" title="{step.name} · {step.note}"></span>
    {/each}
  </div>

  <div class="legend">
    {#each paymentFlow as step}
      <div class="cell">
        <span class="swatch" style="background: {step.color}"></span>
        <div>
          <p class="field">{step.name}</p>
          <p class="note">{step.note}</p>
        </div>
      </div>
    {/each}
  </div>

  <div class="row-head state-head">
    <span class="mono">Order status guide</span>
    <span class="mono total">Click a status to see how ScruplePay handles it</span>
  </div>

  <div class="state-rail" role="tablist" aria-label="Order statuses">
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
    <p class="mono state-title">Order status: {activeState.label}</p>
    <p class="state-desc">{activeState.rule}</p>
  </div>

  <p class="foot">
    Zero middlemen, zero surprise freezes, and clear records for every single order—all on software
    your business owns.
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
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.9rem 1.2rem;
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
    font-size: 0.82rem;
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
    letter-spacing: 0.08em;
    margin-bottom: 0.35rem;
  }

  .state-desc {
    font-size: 0.92rem;
    line-height: 1.5;
    color: var(--ink-2);
  }

  .foot {
    margin-top: 1.3rem;
    padding-top: 0.95rem;
    border-top: 1px solid var(--line);
    font-size: 0.88rem;
    color: var(--ink-2);
  }

  @media (max-width: 620px) {
    .legend {
      grid-template-columns: 1fr;
    }
  }
</style>
