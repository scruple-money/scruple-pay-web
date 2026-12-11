<script>
  import SeoHead from '$lib/components/SeoHead.svelte';
  import { apiGroups, mcpTools, errorCodes } from '$lib/content/api-reference.js';

  let activeGroup = $state('all');
  let query = $state('');

  let filteredGroups = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return apiGroups
      .filter((g) => activeGroup === 'all' || g.id === activeGroup)
      .map((g) => ({
        ...g,
        endpoints: g.endpoints.filter(
          (ep) =>
            !q ||
            ep.path.toLowerCase().includes(q) ||
            ep.summary.toLowerCase().includes(q) ||
            ep.method.toLowerCase().includes(q) ||
            ep.scope.toLowerCase().includes(q)
        )
      }))
      .filter((g) => g.endpoints.length > 0);
  });

  const apiJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: 'ScruplePay REST API, Webhooks & MCP Reference',
    url: 'https://pay.scruple.money/api/',
    description:
      'Complete REST API, SIP-0002 Ecash checkout & admin wallet endpoints, Hosted Checkout SSE, HMAC-SHA256 webhooks, TOTP 2FA, on-chain wallets, and Streamable HTTP MCP Server reference for ScruplePay.'
  };
</script>

<SeoHead
  title="API & MCP Reference — ScruplePay (pay.scruple.money)"
  description="Browse every ScruplePay endpoint: SIP-0002 Ecash Checkout & Wallet API, Hosted Checkout SSE, Merchant REST API, Admin Auth & TOTP 2FA, On-Chain Watch-Only & HD Hot Wallets, Native MCP Server tools, and error codes."
  path="/api/"
  type="article"
  jsonLd={apiJsonLd}
/>

<article>
  <header class="api-head">
    <div class="container">
      <p class="eyebrow">ScruplePay · Developer Reference</p>
      <h1>REST API &amp;<br /><em>MCP reference.</em></h1>
      <p class="lede">
        Exact integer <code>grains</code> and decimal <code>XSL</code> strings, instant SIP-0002
        ecash token redemption at <code>POST /api/v1/checkout/:id/ecash</code>, scoped
        <code>sp_…</code> Bearer keys, live OpenAPI 3.1 at <code>/api/v1/openapi.json</code>, and
        Streamable HTTP MCP at <code>POST /mcp</code>.
      </p>

      <div class="conventions">
        <div>
          <span class="mono c-k">Error Envelope</span>
          <code>{'{ "error": { "code": "...", "message": "..." } }'}</code>
        </div>
        <div>
          <span class="mono c-k">Atomic Unit</span>
          <code>1 XSL = 100,000,000 grains (ecash ≥ 2 · L1 dust: 5,000)</code>
        </div>
        <div>
          <span class="mono c-k">Rate Limits</span>
          <code>10/m auth &amp; ecash pay · 15/m ecash ops · 120/m checkout · 300/m API &amp; MCP</code>
        </div>
      </div>
    </div>
  </header>

  <section class="container api-body">
    <div class="toolbar">
      <div class="filter-pills" role="tablist" aria-label="Filter endpoint categories">
        <button type="button" class:active={activeGroup === 'all'} onclick={() => (activeGroup = 'all')}>
          All Endpoints
        </button>
        {#each apiGroups as g}
          <button type="button" class:active={activeGroup === g.id} onclick={() => (activeGroup = g.id)}>
            {g.label}
          </button>
        {/each}
      </div>

      <label class="search-box">
        <span class="mono s-lbl">Filter</span>
        <input
          type="search"
          bind:value={query}
          placeholder="Search path, scope, or keyword…"
          aria-label="Filter API endpoints"
        />
      </label>
    </div>

    {#if filteredGroups.length === 0}
      <div class="empty">
        <p class="mono">No matching endpoints</p>
        <p class="small">Try clearing the filter or searching for "ecash", "invoices", "webhooks", "2fa", or "wallet".</p>
      </div>
    {:else}
      {#each filteredGroups as group}
        <section class="group" id={group.id}>
          <div class="group-head">
            <div>
              <h2>{group.label}</h2>
              <p class="group-desc">{group.description}</p>
            </div>
            <span class="mono auth-pill">{group.auth}</span>
          </div>

          <div class="ep-list">
            {#each group.endpoints as ep}
              <article class="ep-card">
                <div class="ep-top">
                  <div class="ep-sig">
                    <span class="method m-{ep.method.toLowerCase()} mono">{ep.method}</span>
                    <code class="ep-path">{ep.path}</code>
                  </div>
                  <span class="ep-scope mono">{ep.scope}</span>
                </div>
                <p class="ep-summary">{ep.summary}</p>
                {#if ep.request || ep.response}
                  <div class="ep-payloads">
                    {#if ep.request}
                      <div>
                        <p class="mono payload-lbl">Example Request Body</p>
                        <pre><code>{ep.request}</code></pre>
                      </div>
                    {/if}
                    {#if ep.response}
                      <div>
                        <p class="mono payload-lbl">Example Response</p>
                        <pre><code>{ep.response}</code></pre>
                      </div>
                    {/if}
                  </div>
                {/if}
              </article>
            {/each}
          </div>
        </section>
      {/each}
    {/if}

    <section class="group" id="mcp-server">
      <div class="group-head">
        <div>
          <h2>Native MCP Server (<code>POST /mcp</code>)</h2>
          <p class="group-desc">
            Stateless Streamable HTTP JSON-RPC 2.0 (<code>2025-03-26</code>) supporting
            <code>initialize</code>, <code>notifications/initialized</code>, <code>ping</code>,
            <code>tools/list</code>, and <code>tools/call</code>. Keys require <code>mcp:access</code>
            plus each tool's domain scope. Ecash notes/seeds, hot-wallet seeds, and outgoing sends or
            melts are strictly never exposed.
          </p>
        </div>
        <span class="mono auth-pill">Bearer sp_... + mcp:access</span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tool Name</th>
              <th>Required Scope</th>
              <th>Input Schema</th>
              <th>Output</th>
            </tr>
          </thead>
          <tbody>
            {#each mcpTools as t}
              <tr>
                <td><code>{t.name}</code></td>
                <td><span class="mono scope-tag">{t.scope}</span></td>
                <td><code>{t.input}</code></td>
                <td>{t.output}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>

    <section class="group" id="error-codes">
      <div class="group-head">
        <div>
          <h2>Canonical Error Codes</h2>
          <p class="group-desc">
            Every error response returns a structured JSON envelope with a stable machine-readable
            <code>code</code> and human-readable <code>message</code>.
          </p>
        </div>
        <span class="mono auth-pill">application/json</span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Error Code</th>
              <th>HTTP</th>
              <th>Condition</th>
            </tr>
          </thead>
          <tbody>
            {#each errorCodes as err}
              <tr>
                <td><code>{err.code}</code></td>
                <td class="mono">{err.status}</td>
                <td>{err.desc}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  </section>
</article>

<style>
  .api-head {
    padding: clamp(2.5rem, 6vw, 4.8rem) 0 clamp(2rem, 4vw, 3rem);
    border-bottom: 1px solid var(--line-strong);
  }

  h1 {
    font-size: clamp(3.4rem, 8vw, 7rem);
    margin: 1.2rem 0 1.3rem;
    line-height: 0.9;
  }

  h1 em {
    font-style: italic;
    color: var(--rust);
  }

  .lede {
    max-width: 64ch;
  }

  .lede code,
  .group-desc code {
    font-family: var(--mono);
    font-size: 0.84em;
    color: var(--rust-deep);
    background: rgba(168, 58, 30, 0.08);
    padding: 0.05em 0.28em;
  }

  .conventions {
    margin-top: 1.8rem;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
  }

  .conventions > div {
    padding: 0.9rem 1.05rem;
    border-right: 1px solid var(--line);
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .conventions > div:last-child {
    border-right: 0;
  }

  .c-k {
    color: var(--rust);
    font-size: 0.58rem;
  }

  .conventions code {
    font-family: var(--mono);
    font-size: 0.74rem;
    color: var(--ink);
    overflow-wrap: anywhere;
  }

  .api-body {
    padding-top: clamp(2rem, 4vw, 3rem);
    padding-bottom: clamp(3.5rem, 7vw, 6rem);
  }

  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem 1.5rem;
    flex-wrap: wrap;
    padding-bottom: 1.4rem;
    border-bottom: 1px solid var(--line-strong);
  }

  .filter-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .filter-pills button {
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
    color: var(--ink-2);
    font-family: var(--mono);
    font-size: 0.6rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 0.5rem 0.8rem;
    transition: background 140ms ease, color 140ms ease, border-color 140ms ease;
  }

  .filter-pills button:hover {
    border-color: var(--ink);
    color: var(--ink);
  }

  .filter-pills button.active {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--paper-hi);
  }

  .search-box {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
    padding: 0.35rem 0.75rem;
    min-width: 260px;
  }

  .s-lbl {
    color: var(--rust);
    font-size: 0.58rem;
  }

  .search-box input {
    border: 0;
    background: transparent;
    width: 100%;
    font-family: var(--mono);
    font-size: 0.76rem;
    outline: none;
  }

  .empty {
    margin: 3rem 0;
    padding: 2rem;
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
    text-align: center;
  }

  .empty .mono {
    color: var(--rust);
    margin-bottom: 0.5rem;
  }

  .group {
    margin-top: clamp(2.6rem, 5vw, 4rem);
  }

  .group-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1.5rem;
    flex-wrap: wrap;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--line-strong);
    margin-bottom: 1.25rem;
  }

  .group-head h2 {
    font-size: clamp(2rem, 3.8vw, 3rem);
    margin-bottom: 0.45rem;
  }

  .group-head h2 code {
    font-family: var(--mono);
    font-size: 0.55em;
    color: var(--rust);
    vertical-align: 0.08em;
  }

  .group-desc {
    max-width: 66ch;
    color: var(--ink-2);
    font-size: 0.96rem;
    line-height: 1.55;
  }

  .auth-pill {
    color: var(--rust);
    border: 1px solid rgba(168, 58, 30, 0.42);
    background: rgba(168, 58, 30, 0.06);
    padding: 0.35rem 0.65rem;
    font-size: 0.6rem;
    white-space: nowrap;
  }

  .ep-list {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .ep-card {
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
    padding: 1rem 1.2rem;
  }

  .ep-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.8rem 1.2rem;
    flex-wrap: wrap;
  }

  .ep-sig {
    display: flex;
    align-items: baseline;
    gap: 0.65rem;
    flex-wrap: wrap;
    min-width: 0;
  }

  .method {
    padding: 0.18rem 0.5rem;
    font-size: 0.58rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: var(--paper-hi);
    background: var(--ink);
  }

  .m-get {
    background: var(--olive);
  }

  .m-post {
    background: var(--rust);
  }

  .m-put,
  .m-patch {
    background: var(--gold);
    color: var(--ink);
  }

  .m-delete {
    background: var(--rust-deep);
  }

  .m-sse {
    background: #2f545c;
  }

  .ep-path {
    font-family: var(--mono);
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--ink);
    overflow-wrap: anywhere;
  }

  .ep-scope {
    font-size: 0.58rem;
    color: var(--muted);
    letter-spacing: 0.08em;
  }

  .ep-summary {
    margin-top: 0.6rem;
    color: var(--ink-2);
    font-size: 0.94rem;
    line-height: 1.5;
  }

  .ep-payloads {
    margin-top: 0.85rem;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 0.9rem;
  }

  .payload-lbl {
    font-size: 0.56rem;
    color: var(--rust);
    margin-bottom: 0.4rem;
  }

  pre {
    margin: 0;
    padding: 0.85rem 0.95rem;
    background: var(--ink);
    color: var(--paper-lo);
    overflow-x: auto;
  }

  pre code {
    font-family: var(--mono);
    font-size: 0.72rem;
    line-height: 1.58;
    white-space: pre;
  }

  .table-wrap {
    overflow-x: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.88rem;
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
    padding: 0.75rem 0.9rem;
    border: 1px solid var(--ink);
  }

  td {
    padding: 0.72rem 0.9rem;
    border: 1px solid var(--line);
    color: var(--ink-2);
    vertical-align: top;
  }

  td code {
    font-family: var(--mono);
    font-size: 0.76rem;
    color: var(--ink);
  }

  .scope-tag {
    color: var(--olive);
    font-size: 0.62rem;
    text-transform: none;
    letter-spacing: 0.04em;
  }

  @media (max-width: 820px) {
    .conventions {
      grid-template-columns: 1fr;
    }

    .conventions > div {
      border-right: 0;
      border-bottom: 1px solid var(--line);
    }

    .conventions > div:last-child {
      border-bottom: 0;
    }

    .search-box {
      width: 100%;
    }
  }
</style>
