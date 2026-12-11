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
          'Free, open-source checkout and payment software for businesses to accept Scruple payments online, by invoice, or in person with 0% processing fees, instant confirmation, and no chargebacks.',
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
    { value: 'Instant', label: 'Checkout confirmation' },
    { value: 'Zero', label: 'Chargebacks or account holds' },
    { value: '100%', label: 'Control of your revenue' }
  ];

  const pillars = [
    {
      num: '01',
      title: 'Stop losing 3% to card fees',
      body: 'Card processors take a percentage of every sale, tack on monthly fees, and make you wait days for your own money. ScruplePay is free software you run yourself—so you keep 100% of every order.'
    },
    {
      num: '02',
      title: 'Paid in seconds, no chargebacks',
      body: 'Customers scan a QR code and pay immediately—whether it is a quick coffee at the counter or a large client invoice. Once confirmed, payments are final with no surprise disputes or frozen balances.'
    },
    {
      num: '03',
      title: 'No technical background needed',
      body: 'Run everything from a clean store dashboard. Create payment links in seconds, add staff accounts with safe permissions, or hand our simple developer guide to whoever manages your website.'
    }
  ];

  const walletComparison = [
    {
      property: 'Checkout speed',
      instant: 'Instant (clears in seconds)',
      vault: 'Fast (instant or standard)',
      treasury: 'Fast (instant or standard)',
      builtin: 'Fast (instant or standard)',
      highlight: true
    },
    {
      property: 'Order size',
      instant: 'Even tiny purchases & tips',
      vault: 'Standard & large orders',
      treasury: 'Large orders & deposits',
      builtin: 'Standard store orders',
      highlight: true
    },
    {
      property: 'Where spending keys live',
      instant: 'Encrypted on your server',
      vault: '100% offline (never online)',
      treasury: 'Offline across co-owners',
      builtin: 'Encrypted on your server',
      highlight: true
    },
    {
      property: 'Payouts from dashboard',
      instant: 'Yes (Owner + 2FA code)',
      vault: 'Managed offline by owner',
      treasury: 'Requires multi-person approval',
      builtin: 'Yes (Owner + 2FA code)'
    },
    {
      property: 'Best suited for',
      instant: 'Everyday checkouts, cafes & digital goods',
      vault: 'Businesses prioritizing maximum offline safety',
      treasury: 'Partnerships & larger company reserves',
      builtin: 'Hands-off setup & easy supplier payouts'
    }
  ];

  const securityFeatures = [
    {
      title: 'No middleman holds your money',
      body: 'Payments go straight to wallets you control. There is no third-party payment company sitting on your revenue, holding rolling reserves, or suspending your merchant account.'
    },
    {
      title: 'No chargeback fraud',
      body: 'Once a Scruple payment is verified, it cannot be reversed behind your back. Protect your margins from fraudulent disputes and costly chargeback penalties.'
    },
    {
      title: 'Two-factor lock on every payout',
      body: 'Moving money out of your store always requires an owner login plus a live 6-digit code from an authenticator app—protecting your balance even if a password is ever compromised.'
    },
    {
      title: 'Automatic payment verification',
      body: 'ScruplePay checks every incoming payment automatically. Incomplete, expired, or conflicting payments are caught immediately before an order is ever marked ready to ship.'
    },
    {
      title: 'Safe permissions for your team',
      body: 'Give cashiers access to ring up sales and let bookkeepers view or export order history, while keeping wallet settings and payouts strictly locked to store owners.'
    },
    {
      title: 'Encrypted & easy to back up',
      body: 'Sensitive store records stay encrypted on your own server. Write down a simple 24-word recovery phrase during setup so you can always restore access to your funds.'
    }
  ];

  const businessCapabilities = [
    { name: 'Payment Links', badge: 'No code', purpose: 'Create a checkout link in seconds and send it by email, text, or invoice' },
    { name: 'Counter QR', badge: 'In-person', purpose: 'Show a QR code on a tablet or register and see confirmation live' },
    { name: 'Online Store', badge: 'Websites', purpose: 'Connect your e-commerce checkout so paid orders fulfill automatically' },
    { name: 'Team Accounts', badge: 'Multi-user', purpose: 'Separate owner, manager, and view-only roles for cashiers and accountants' },
    { name: 'Multiple Stores', badge: 'Multi-brand', purpose: 'Manage multiple locations, brands, or storefronts from one dashboard' },
    { name: 'Automation Ready', badge: 'AI & tools', purpose: 'Connect invoicing and order lookups to modern automation tools safely' }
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
  title="ScruplePay — Accept Scruple payments with zero fees"
  description="Free, open-source checkout software for businesses to accept Scruple payments online, by invoice, or at the counter—0% processing fees, instant confirmation, and no chargebacks."
  path="/"
  jsonLd={homeJsonLd}
/>

<section class="hero">
  <div class="container hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">ScruplePay · Direct Business Payments</p>
      <h1>Accept Scruple<br /><em>with zero fees.</em></h1>
      <p class="lede">
        ScruplePay gives your business a clean checkout for <strong>Scruple (℈)</strong> payments
        online, by invoice, or at the counter—with <strong>0% processing fees</strong>, instant
        confirmation, and zero chargebacks. Money goes straight to you, with no middleman in between.
      </p>
      <div class="hero-actions">
        <a class="btn" href="#deploy">Get started <span class="arr">↓</span></a>
        <a class="btn btn-ghost" href="#checkout-demo">Try live checkout</a>
        <a class="btn btn-ghost" href="/docs/">Setup guide <span class="arr">→</span></a>
      </div>
      <div class="hero-meta mono">
        <span>0% Processing Fees</span>
        <span>Instant Settlement</span>
        <span>No Chargebacks</span>
        <span>Online &amp; In-Person</span>
        <span>Free &amp; Open Source</span>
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
      <span class="num">01 / WHY SCRUPLEPAY</span>
      <h2>A checkout built<br /><em>for your bottom line.</em></h2>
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
        <p class="lede">Simple for your customers. Complete control for your business.</p>
        <p>
          You don't need to know anything about blockchains or digital currencies to accept Scruple.
          ScruplePay handles the checkout screen, verifies every payment automatically, and tells
          you the exact second an order is paid and ready to hand over or ship.
        </p>
        <p>
          By default, stores accept <strong>Instant Digital Cash</strong> so everyday sales clear
          immediately—even for small counter purchases or digital goods—with no awkward waiting.
          For larger orders or long-term savings, you can also accept <strong>Direct Transfers</strong>
          straight into an offline vault that only you control.
        </p>
      </div>

      <aside class="definition">
        <p class="word">scru·ple·pay</p>
        <p class="mono pos">merchant checkout · direct payments</p>
        <ol>
          <li><strong>Clean customer checkout</strong> — Every order gets a mobile-friendly page with a scannable QR code and live confirmation.</li>
          <li><strong>Straight to your wallet</strong> — No payment processor holds your balance, delays your payouts, or takes a 3% cut.</li>
          <li><strong>Built for real businesses</strong> — Manage multiple stores, staff roles, two-factor payout locks, and online orders in one place.</li>
        </ol>
        <p class="mono foot">0% fees · Instant &amp; direct payouts · Free &amp; open source</p>
      </aside>
    </div>
  </div>
</section>

<section class="section dark" id="checkout-demo">
  <div class="container">
    <div class="sec-head" data-reveal>
      <span class="num">02 / LIVE PREVIEW</span>
      <h2>Scan, pay, done.<br /><em>See what your customers see.</em></h2>
    </div>

    <div class="demo-intro" data-reveal>
      <p class="lede">
        Every invoice gets a clean hosted page that updates automatically the moment your customer
        pays—then sends them right back to your thank-you page. Try a sample order below and watch
        both the customer view and your store dashboard update live.
      </p>
      <p class="mono demo-note">Interactive preview · Click "Simulate payment" below</p>
    </div>

    <div data-reveal>
      <CheckoutSimulator />
    </div>
  </div>
</section>

<div class="deep-banner">
  <div class="container deep-inner">
    <p class="mono deep-label">Working with a web developer?</p>
    <p class="deep-text">
      Send them our <a class="text-link" href="/docs/">Setup Guide</a> and
      <a class="text-link" href="/api/">Developer API Reference</a> to connect ScruplePay to your
      online store, or review the <a class="text-link" href="/architecture/">technical architecture</a>.
    </p>
  </div>
</div>

<section class="section" id="wallets">
  <div class="container">
    <div class="sec-head" data-reveal>
      <span class="num">03 / PAYOUTS &amp; STORAGE</span>
      <h2>Your money,<br /><em>stored your way.</em></h2>
    </div>

    <div class="compare-intro" data-reveal>
      <p class="lede">
        Choose the setup that fits how your business handles cash. Most stores start with
        <strong>Instant Digital Cash</strong> for fast checkouts, and pair it with an offline
        savings vault whenever they want to move larger balances into long-term storage.
      </p>
    </div>

    <div class="table-wrap" data-reveal>
      <table class="compare-table">
        <thead>
          <tr>
            <th>What Matters</th>
            <th class="col-rec">Instant Digital Cash (Default)</th>
            <th>Offline Savings Vault</th>
            <th>Shared Company Treasury</th>
            <th>Built-in Store Wallet</th>
          </tr>
        </thead>
        <tbody>
          {#each walletComparison as row}
            <tr>
              <td><strong>{row.property}</strong></td>
              <td class="col-rec" class:good={row.highlight}>{row.instant}</td>
              <td>{row.vault}</td>
              <td>{row.treasury}</td>
              <td>{row.builtin}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <div class="vs-cards vs-cards-4" data-reveal>
      <article class="vs-card vs-card-featured">
        <p class="mono vs-tag">Default · Fast Everyday Sales</p>
        <h3>Instant Digital Cash</h3>
        <p>
          Designed for smooth, instant checkouts where customers never wait around for a screen to
          confirm. Works for everything from small tips and coffee orders to full retail purchases,
          and lets you withdraw to long-term savings whenever you choose.
        </p>
      </article>
      <article class="vs-card">
        <p class="mono vs-tag">Option 01 · Maximum Security</p>
        <h3>Offline Savings Vault</h3>
        <p>
          Keep your business funds completely offline. Your ScruplePay server only generates fresh
          payment codes and watches for incoming funds—it never holds the keys to spend your money,
          giving you bank-vault peace of mind.
        </p>
      </article>
      <article class="vs-card">
        <p class="mono vs-tag">Option 02 · Partnerships &amp; Teams</p>
        <h3>Shared Company Treasury</h3>
        <p>
          Send customer payments straight into a joint company vault that requires sign-off from
          multiple partners or executives before funds can move. Ideal for high-value invoices and
          shared business accounts.
        </p>
      </article>
      <article class="vs-card">
        <p class="mono vs-tag">Option 03 · All-in-One Convenience</p>
        <h3>Built-in Store Wallet</h3>
        <p>
          Prefer an effortless, all-in-one setup? Turn on the built-in store wallet for automatic
          payment tracking and direct supplier payouts or refunds right from your dashboard—always
          protected by two-factor authentication.
        </p>
      </article>
    </div>
  </div>
</section>

<section class="section alt" id="workflows">
  <div class="container">
    <div class="sec-head" data-reveal>
      <span class="num">04 / FITS YOUR BUSINESS</span>
      <h2>Sell online, in person,<br /><em>or by invoice.</em></h2>
    </div>

    <div class="dev-grid" data-reveal>
      <div class="dev-copy">
        <p class="lede">
          Start accepting payments with zero coding—and plug into your online store whenever you're ready.
        </p>
        <p>
          Use the built-in dashboard to create payment links for clients, ring up customers at the
          counter, or manage multiple store locations. When you want your website to create checkouts
          automatically, our developer tools make integration straightforward.
        </p>

        <div class="mcp-box">
          <div class="mcp-head">
            <span class="mono">Included out of the box</span>
            <a class="mono text-link" href="/api/">Developer docs →</a>
          </div>
          <div class="mcp-list">
            {#each businessCapabilities as cap}
              <div class="mcp-row">
                <code>{cap.name}</code>
                <span class="scope mono">{cap.badge}</span>
                <span class="mcp-desc">{cap.purpose}</span>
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
      <span class="num">05 / SAFETY &amp; PROTECTION</span>
      <h2>Built to protect<br /><em>your revenue.</em></h2>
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
      <span class="num">06 / GET STARTED</span>
      <h2>Up and running<br /><em>in minutes.</em></h2>
    </div>

    <div class="run-grid" data-reveal>
      <div class="run-copy">
        <p class="lede">
          ScruplePay is free, open-source software that runs on your own small cloud server—no
          merchant applications, no monthly SaaS markups, and no percentage cuts.
        </p>

        <aside class="receipt">
          <div class="stamp" aria-hidden="true">0% Fees · Free</div>
          <p class="mono receipt-head">At a glance for business owners</p>
          <dl>
            <div><dt class="mono">Software Cost</dt><dd>Free &amp; open source (MIT)</dd></div>
            <div><dt class="mono">Processing Fee</dt><dd>0% — keep 100% of sales</dd></div>
            <div><dt class="mono">Server Hosting</dt><dd>~$5–$10/mo standard cloud server</dd></div>
            <div><dt class="mono">Setup Time</dt><dd>~10 minutes via browser wizard</dd></div>
            <div><dt class="mono">Coding Needed</dt><dd>None for links &amp; counter sales</dd></div>
            <div><dt class="mono">Backup</dt><dd>Simple 24-word recovery phrase</dd></div>
          </dl>
          <p class="receipt-foot">
            Use your own business domain like <code>pay.yourstore.com</code> with automatic HTTPS security.
          </p>
        </aside>

        <ul class="reqs">
          <li><span class="mono">Step 01</span> Start ScruplePay on your server (or share the setup guide with your IT person)</li>
          <li><span class="mono">Step 02</span> Open your browser to create your owner login and name your store</li>
          <li><span class="mono">Step 03</span> Write down your 24-word backup phrase and turn on two-factor login</li>
          <li><span class="mono">Step 04</span> Create your first payment link or connect your online checkout</li>
        </ul>

        <p class="small">
          Need step-by-step instructions for your IT team? Read the
          <a class="text-link" href="/docs/">Setup Guide</a> or view the
          <a class="text-link" href="https://github.com/scruple-money/scruple-pay" target="_blank" rel="noopener noreferrer">open-source project on GitHub</a>.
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
      <p class="eyebrow">Ready to keep 100% of every sale?</p>
      <h2>Start accepting Scruple today.</h2>
      <p class="lede">
        Launch your own checkout in minutes, walk through our setup guide, or share the API docs
        with whoever builds your website.
      </p>
      <div class="cta-actions">
        <a class="btn" href="/docs/">Read setup guide <span class="arr">→</span></a>
        <a class="btn btn-ghost" href="#checkout-demo">Try checkout demo</a>
        <a class="btn btn-ghost" href="/api/">Developer API</a>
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
    grid-template-columns: 7.4rem auto minmax(0, 1fr);
    gap: 0.4rem 0.75rem;
    align-items: baseline;
    padding: 0.65rem 0.95rem;
    border-bottom: 1px solid var(--line);
    font-size: 0.84rem;
  }

  .mcp-row:last-child {
    border-bottom: 0;
  }

  .mcp-row code {
    font-family: var(--serif);
    font-size: 0.94rem;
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
    padding: 0.14rem 0.42rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    white-space: nowrap;
  }

  .mcp-desc {
    color: var(--muted);
    font-size: 0.84rem;
    line-height: 1.38;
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

  .receipt-foot code {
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
    min-width: 5.5rem;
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
