<script>
  const tabs = [
    {
      id: 'links',
      label: 'Payment Links',
      title: 'no code · create & share in seconds',
      caption: 'Perfect for service businesses, invoices, and in-person counter sales—no developer needed.',
      code: `1. Open your ScruplePay dashboard -> New Invoice
2. Enter the order amount and description (e.g. "Invoice #209")
3. Copy the checkout link or display the QR code at the register
4. Your customer scans & pays in seconds
5. Dashboard updates to "Paid" — ready to deliver or ship!

Example checkout link:
https://pay.yourstore.com/i/inv_209`
    },
    {
      id: 'storefront',
      label: 'Online Store',
      title: 'for your web developer · create a checkout',
      caption: 'Hand this to whoever manages your website to add a "Pay with Scruple" button at checkout.',
      code: `// Create a checkout page for an online order
const response = await fetch("https://pay.yourstore.com/api/v1/stores/YOUR_STORE/invoices", {
  method: "POST",
  headers: {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    amount_xsl: "2.50",
    order_id: "ORD-1042",
    description: "Handcrafted Leather Satchel",
    redirect_url: "https://yourstore.com/orders/ORD-1042/thanks"
  })
});

// Send the customer to the returned checkout_url`
    },
    {
      id: 'alerts',
      label: 'Order Alerts',
      title: 'automatic notifications · instant fulfillment',
      caption: 'When a customer finishes paying, ScruplePay notifies your store automatically so orders ship right away.',
      code: `{
  "event": "invoice.settled",
  "order_id": "ORD-1042",
  "status": "settled",
  "amount_xsl": "2.50",
  "received_xsl": "2.50",
  "processing_fee": "0%"
}

• Verified with a tamper-proof signature
• Retries automatically if your website is briefly offline`
    },
    {
      id: 'team',
      label: 'Team Roles',
      title: 'multi-user dashboard · built for staff',
      caption: 'Invite your team with the exact permissions they need—while keeping payouts restricted to store owners.',
      code: `Owner     -> Full access: store settings, wallets, and 2FA-protected payouts
Manager   -> Day-to-day operations: create invoices, track orders, manage links
Viewer    -> Read-only: ideal for bookkeepers, accountants, and support staff

• Separate login for every team member
• Two-factor authentication required before any money leaves your store`
    }
  ];

  let active = $state('links');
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

  <div class="tabbar" role="tablist" aria-label="Business workflow previews">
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
    color: rgba(243, 239, 228, 0.64);
  }

  pre {
    margin: 0;
    padding: 1rem 1.1rem 1.4rem;
    overflow-x: auto;
  }

  code {
    font-family: var(--mono);
    font-size: 0.74rem;
    line-height: 1.72;
    color: var(--paper-hi);
    white-space: pre;
  }

  @media (max-width: 620px) {
    code {
      font-size: 0.65rem;
    }
  }
</style>
