<script>
  import DocToc from '$lib/components/DocToc.svelte';
  import SeoHead from '$lib/components/SeoHead.svelte';

  const archJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: 'ScruplePay Technical Architecture & Security Specification',
        version: '0.1.0',
        url: 'https://pay.scruple.money/architecture/',
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'Scruple', url: 'https://scruple.money/' },
        description:
          'Deep technical architecture and security specification for engineers auditing or extending ScruplePay.'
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
  title="Technical Architecture — ScruplePay (pay.scruple.money)"
  description="Under-the-hood engineering and security specification for developers and security auditors reviewing ScruplePay."
  path="/architecture/"
  type="article"
  jsonLd={archJsonLd}
/>

<article>
  <header class="spec-head">
    <div class="container">
      <p class="eyebrow">ScruplePay · For Engineers &amp; Security Auditors</p>
      <h1>Technical<br /><em>architecture.</em></h1>
      <p class="lede">
        Want to see how ScruplePay works under the hood? This reference documents the internal
        system design, storage layout, payment protocols, and security boundaries for engineers and
        security reviewers.
      </p>
      <div class="meta-row">
        <span class="mono">Engineering Reference</span>
        <span class="mono">v0.1.0</span>
        <a class="mono link" href="/architecture.md">Download Markdown ↓</a>
        <a class="mono link" href="/docs/">Setup Guide →</a>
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
