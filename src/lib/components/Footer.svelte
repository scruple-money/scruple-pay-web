<footer class="site-footer">
  <div class="inner">
    <div class="top">
      <div class="brand-block">
        <div class="footer-brand-row">
          <img class="footer-logo" src="/scruple-logo-dark.svg" alt="Scruple" width="215" height="60" />
          <span class="footer-pay-pill mono">Pay</span>
        </div>
        <p class="mono tag">0% Processing Fees · Instant Payments · Your Store</p>
        <p class="blurb">
          Free, open-source checkout software for accepting Scruple payments online or in person.
          Keep 100% of every sale, get paid instantly, and stay in complete control of your money.
        </p>
      </div>

      <div class="cols">
        <div>
          <p class="mono head">For Businesses</p>
          <a href="/#features">Why ScruplePay</a>
          <a href="/#checkout-demo">Interactive checkout demo</a>
          <a href="/#wallets">Payout &amp; wallet options</a>
          <a href="/#workflows">Online &amp; in-person sales</a>
          <a href="/#security">Safety &amp; protection</a>
          <a href="/#deploy">Get started</a>
        </div>
        <div>
          <p class="mono head">Setup &amp; Guides</p>
          <a href="/docs/">Setup guide</a>
          <a href="/docs/#sip-0002-ecash-wallet-default-payment-method">Instant payment setup</a>
          <a href="/docs/#on-chain-xsl-wallet-modes">Vault &amp; wallet options</a>
          <a href="/docs/#two-factor-authentication-totp-2fa">Two-factor security</a>
          <a href="/docs/#environment-configuration">Server settings</a>
        </div>
        <div>
          <p class="mono head">For Developers</p>
          <a href="/api/">API &amp; webhooks reference</a>
          <a href="/api/#mcp-server">Automation &amp; AI tools</a>
          <a href="/architecture/">Technical architecture</a>
          <a href="https://github.com/scruple-money/scruple-pay" target="_blank" rel="noopener noreferrer">Open-source code <span class="arr">↗</span></a>
          <a href="https://github.com/scruple-money/scruple-pay/blob/main/SECURITY.md" target="_blank" rel="noopener noreferrer">Security policy <span class="arr">↗</span></a>
        </div>
        <div>
          <p class="mono head">Scruple Network</p>
          <a href="https://scruple.money" target="_blank" rel="noopener noreferrer">What is Scruple? <span class="arr">↗</span></a>
          <a href="https://explorer.scruple.money" target="_blank" rel="noopener noreferrer">Payment explorer <span class="arr">↗</span></a>
          <a href="https://docs.scruple.money" target="_blank" rel="noopener noreferrer">Help &amp; docs <span class="arr">↗</span></a>
          <a href="https://talk.scruple.money" target="_blank" rel="noopener noreferrer">Community forum <span class="arr">↗</span></a>
          <p class="stat">ScruplePay v0.1.0</p>
          <p class="stat">Free &amp; open source (MIT)</p>
        </div>
      </div>
    </div>

    <div class="bottom">
      <p>© 2026 Scruple. Free, open-source payment software for businesses.</p>
      <p class="mono">pay.scruple.money · Direct Scruple Payments</p>
    </div>
  </div>
</footer>

<style>
  .site-footer {
    background: var(--ink);
    color: var(--paper-lo);
    overflow: hidden;
  }

  .inner {
    max-width: var(--max);
    margin: 0 auto;
    padding: clamp(2.5rem, 6vw, 5rem) var(--gutter) 1.5rem;
  }

  .top {
    display: grid;
    grid-template-columns: 1fr 1.5fr;
    gap: clamp(2rem, 6vw, 5rem);
    padding-bottom: clamp(2rem, 5vw, 4rem);
    border-bottom: 1px solid rgba(243, 239, 228, 0.18);
  }

  .brand-block {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  .footer-brand-row {
    display: flex;
    align-items: center;
    gap: 0.9rem;
  }

  .footer-logo {
    height: clamp(44px, 5vw, 56px);
    width: auto;
    display: block;
  }

  .footer-pay-pill {
    color: var(--paper-hi);
    border: 1px solid var(--rust);
    background: rgba(168, 58, 30, 0.24);
    padding: 0.3rem 0.55rem;
    font-size: 0.68rem;
    letter-spacing: 0.2em;
  }

  .tag {
    margin-top: 1rem;
    color: rgba(243, 239, 228, 0.55);
  }

  .blurb {
    margin-top: 0.85rem;
    max-width: 38ch;
    font-size: 0.94rem;
    line-height: 1.55;
    color: rgba(243, 239, 228, 0.62);
  }

  .cols {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 2rem;
  }

  .head {
    color: var(--rust);
    margin-bottom: 1rem;
  }

  .cols a,
  .cols .stat {
    display: block;
    font-size: 0.96rem;
    line-height: 1.7;
    color: rgba(243, 239, 228, 0.72);
    transition: color 140ms ease;
  }

  .cols a:hover {
    color: var(--paper-hi);
  }

  .cols a .arr {
    color: var(--rust);
  }

  .cols .stat {
    font-family: var(--mono);
    font-size: 0.66rem;
    letter-spacing: 0.06em;
    text-transform: none;
    color: rgba(243, 239, 228, 0.5);
  }

  .bottom {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1.5rem;
    flex-wrap: wrap;
    padding-top: 1.5rem;
    font-size: 0.82rem;
    color: rgba(243, 239, 228, 0.48);
  }

  .bottom .mono {
    color: rgba(243, 239, 228, 0.38);
  }

  @media (max-width: 980px) {
    .top {
      grid-template-columns: 1fr;
    }

    .cols {
      grid-template-columns: repeat(2, 1fr);
      gap: 1.6rem;
    }
  }

  @media (max-width: 560px) {
    .cols {
      grid-template-columns: 1fr;
      gap: 1.6rem;
    }
  }
</style>
