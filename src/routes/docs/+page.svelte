<script>
  import DocToc from '$lib/components/DocToc.svelte';
  import SeoHead from '$lib/components/SeoHead.svelte';

  const docsJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: 'ScruplePay Setup & Operator Guide',
        name: 'ScruplePay Setup Guide',
        version: '0.1.0',
        url: 'https://pay.scruple.money/docs/',
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'Scruple', url: 'https://scruple.money/' },
        description:
          'Step-by-step setup and operator guide for ScruplePay: launching your checkout server, configuring instant digital cash and offline savings vaults, enabling two-factor security, and connecting online stores.'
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
  title="Setup Guide — ScruplePay (pay.scruple.money)"
  description="Step-by-step guide to launching ScruplePay for your business: quick installation, custom domain HTTPS, instant payments, offline savings vaults, two-factor security, and store notifications."
  path="/docs/"
  type="article"
  jsonLd={docsJsonLd}
/>

<article>
  <header class="doc-head">
    <div class="container">
      <p class="eyebrow">ScruplePay · Setup &amp; Operator Guide</p>
      <h1>Setup<br /><em>guide.</em></h1>
      <p class="lede">
        Everything you or your IT team need to launch ScruplePay, connect your custom domain,
        choose how your store holds funds, turn on two-factor security, and integrate with your
        website.
      </p>
      <div class="meta-row">
        <span class="mono">ScruplePay v0.1.0</span>
        <span class="mono">Free &amp; Open Source</span>
        <a class="mono link" href="/api/">Developer API →</a>
        <a class="mono link" href="/architecture/">Technical Architecture →</a>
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
