<script>
  import DocToc from '$lib/components/DocToc.svelte';
  import SeoHead from '$lib/components/SeoHead.svelte';

  const archJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: 'ScruplePay Architecture & Security Specification',
        version: '0.1.0',
        url: 'https://pay.scruple.money/architecture/',
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'Scruple', url: 'https://scruple.money/' },
        description:
          'Technical architecture specification for ScruplePay: SIP-0002 post-quantum ecash (Winterfell STARKs + ML-DSA-65 BFT federations), unmodified Scruple node JSON-RPC integration, SQIsign HD key derivation, SQLite WAL schema, dual-rail invoice FSM, and SSRF-hardened webhooks and mint clients.'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'ScruplePay', item: 'https://pay.scruple.money/' },
          { '@type': 'ListItem', position: 2, name: 'Architecture', item: 'https://pay.scruple.money/architecture/' }
        ]
      }
    ]
  };

  let { data } = $props();
</script>

<SeoHead
  title="Architecture Specification — ScruplePay (pay.scruple.money)"
  description="Deep technical specification of ScruplePay: SIP-0002 v1.1 post-quantum ecash (scruple-mint), Scruple node RPC wire format, deterministic SQIsign HD derivation, SQLite WAL schema, dual-rail invoice state machine, and security boundaries."
  path="/architecture/"
  type="article"
  jsonLd={archJsonLd}
/>

<article>
  <header class="spec-head">
    <div class="container">
      <p class="eyebrow">ScruplePay · System Specification</p>
      <h1>Architecture &amp;<br /><em>security spec.</em></h1>
      <p class="lede">
        The internal engineering blueprint of ScruplePay: SIP-0002 v1.1 post-quantum ecash
        federations, unmodified upstream RPC integration, deterministic SQIsign HD signing, SQLite
        WAL schema, dual-rail invoice transitions, and defense-in-depth security invariants.
      </p>
      <div class="meta-row">
        <span class="mono">SIP-0002 v1.1 + L1</span>
        <span class="mono">Rust + SQLite WAL</span>
        <a class="mono link" href="/architecture.md">Download Markdown ↓</a>
        <a class="mono link" href="/docs/">Operator Docs →</a>
        <button class="mono link no-print" type="button" onclick={() => window.print()}>Print ↓</button>
      </div>
    </div>
  </header>

  <div class="container layout">
    <DocToc toc={data.toc} numbered={false} label="Sections" />
    <div class="doc">
      {@html data.html}

      <footer class="colophon">
        <p class="mono">ScruplePay · Architecture Specification v0.1.0</p>
        <p>
          Want hands-on deployment steps or endpoint payloads? Continue to the
          <a href="/docs/">Operator Documentation</a> or <a href="/api/">API &amp; MCP Reference</a>.
        </p>
      </footer>
    </div>
  </div>
</article>

<style>
  .spec-head {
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
    .spec-head {
      break-after: page;
      border-bottom: 0;
    }

    .layout {
      display: block;
      padding: 0;
    }
  }
</style>
