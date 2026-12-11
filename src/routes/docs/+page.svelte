<script>
  import DocToc from '$lib/components/DocToc.svelte';
  import SeoHead from '$lib/components/SeoHead.svelte';

  const docsJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: 'ScruplePay Operator & Developer Documentation',
        name: 'ScruplePay Documentation',
        version: '0.1.0',
        url: 'https://pay.scruple.money/docs/',
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'Scruple', url: 'https://scruple.money/' },
        description:
          'Complete self-hosting, SIP-0002 post-quantum ecash (scruple-mint), on-chain wallet custody, TOTP 2FA, hosted checkout, signed webhooks, MCP server, and environment configuration documentation for ScruplePay.'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'ScruplePay', item: 'https://pay.scruple.money/' },
          { '@type': 'ListItem', position: 2, name: 'Documentation', item: 'https://pay.scruple.money/docs/' }
        ]
      }
    ]
  };

  let { data } = $props();
</script>

<SeoHead
  title="Documentation — ScruplePay (pay.scruple.money)"
  description="Deploy and operate ScruplePay: Docker Compose quickstart, SIP-0002 post-quantum ecash (scruple-mint) setup, external node config, watch-only cold wallets, v2 multisig vaults, optional 2FA-enforced HD hot wallets, HMAC webhooks, and MCP server."
  path="/docs/"
  type="article"
  jsonLd={docsJsonLd}
/>

<article>
  <header class="doc-head">
    <div class="container">
      <p class="eyebrow">ScruplePay · Operator &amp; Developer Guide</p>
      <h1>Complete<br /><em>documentation.</em></h1>
      <p class="lede">
        Everything needed to self-host ScruplePay in production, connect allowlisted SIP-0002 ecash
        mints, configure watch-only cold storage or a 2FA-protected HD hot wallet, verify HMAC
        webhooks, and connect AI agents over MCP.
      </p>
      <div class="meta-row">
        <span class="mono">SIP-0002 v1.1 Ecash</span>
        <span class="mono">Scruple node v0.0.2</span>
        <a class="mono link" href="/api/">API &amp; MCP Reference →</a>
        <a class="mono link" href="/architecture/">Architecture Spec →</a>
        <button class="mono link no-print" type="button" onclick={() => window.print()}>Print ↓</button>
      </div>
    </div>
  </header>

  <div class="container layout">
    <DocToc toc={data.toc} numbered={true} label="Guide" />
    <div class="doc">
      {@html data.html}

      <footer class="colophon">
        <p class="mono">ScruplePay · Documentation v0.1.0 · MIT License</p>
        <p>
          Looking for endpoint schemas or database internals? Browse the
          <a href="/api/">API &amp; MCP Reference</a> or read the
          <a href="/architecture/">Architecture Specification</a>.
        </p>
      </footer>
    </div>
  </div>
</article>

<style>
  .doc-head {
    padding: clamp(2.5rem, 6vw, 5rem) 0 clamp(2rem, 4vw, 3rem);
    border-bottom: 1px solid var(--line-strong);
  }

  h1 {
    font-size: clamp(3.4rem, 8vw, 7.2rem);
    margin: 1.2rem 0 1.4rem;
    line-height: 0.9;
  }

  h1 em {
    font-style: italic;
    color: var(--rust);
  }

  .lede {
    max-width: 60ch;
  }

  .meta-row {
    display: flex;
    align-items: center;
    gap: 1.4rem;
    flex-wrap: wrap;
    margin-top: 1.6rem;
    padding-top: 1rem;
    border-top: 1px solid var(--line);
    color: var(--muted);
  }

  .link {
    background: none;
    border: 0;
    padding: 0;
    color: var(--rust);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }

  .layout {
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr);
    gap: clamp(1.5rem, 4vw, 4.5rem);
    padding-top: clamp(2rem, 5vw, 3.5rem);
    padding-bottom: clamp(3rem, 7vw, 6rem);
  }

  .colophon {
    margin-top: 3rem;
    padding-top: 1.2rem;
    border-top: 1px solid var(--line-strong);
  }

  .colophon .mono {
    color: var(--rust);
    margin-bottom: 0.5rem;
  }

  @media (max-width: 1000px) {
    .layout {
      grid-template-columns: 1fr;
    }
  }

  @media print {
    .doc-head {
      break-after: page;
      border-bottom: 0;
    }

    .layout {
      display: block;
      padding: 0;
    }
  }
</style>
