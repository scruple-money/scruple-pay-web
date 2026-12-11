<script>
  import { page } from '$app/state';

  let open = $state(false);

  const links = [
    { href: '/#features', label: 'Features' },
    { href: '/#checkout-demo', label: 'Live Demo' },
    { href: '/docs/', label: 'Docs' },
    { href: '/api/', label: 'API & MCP' },
    { href: '/architecture/', label: 'Architecture' },
    { href: 'https://github.com/scruple-money/scruple-pay', label: 'GitHub', external: true },
    { href: 'https://scruple.money', label: 'Scruple', external: true }
  ];

  let path = $derived(page.url.pathname);

  function close() {
    open = false;
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && close()} />

<header class="site-header">
  <div class="bar">
    <a class="brand" href="/" aria-label="ScruplePay home" onclick={close}>
      <img class="brand-logo" src="/scruple-logo.svg" alt="Scruple" width="136" height="38" />
      <span class="brand-divider" aria-hidden="true"></span>
      <span class="brand-sub mono">Pay</span>
    </a>

    <nav class="nav" aria-label="Primary">
      {#each links as link}
        <a
          href={link.href}
          class:active={!link.external && link.href.startsWith('/') && !link.href.includes('#') && path.startsWith(link.href)}
          target={link.external ? '_blank' : undefined}
          rel={link.external ? 'noopener noreferrer' : undefined}
        >{link.label}{#if link.external}<span class="ext" aria-hidden="true">↗</span>{/if}</a>
      {/each}
    </nav>

    <div class="actions">
      <a class="btn btn-sm" href="/#deploy">Self-host <span class="arr">↓</span></a>
      <button
        class="menu-btn"
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onclick={() => (open = !open)}
      >
        <span class="menu-label">{open ? 'Close' : 'Menu'}</span>
        <span class="menu-icon" class:is-open={open} aria-hidden="true"></span>
      </button>
    </div>
  </div>

  {#if open}
    <div class="mobile" id="mobile-menu">
      <nav aria-label="Mobile">
        {#each links as link, i}
          <a
            href={link.href}
            onclick={close}
            target={link.external ? '_blank' : undefined}
            rel={link.external ? 'noopener noreferrer' : undefined}
          >
            <span class="idx mono">0{i + 1}</span>
            <span>{link.label}{#if link.external}<span class="ext" aria-hidden="true">↗</span>{/if}</span>
          </a>
        {/each}
      </nav>
      <div class="mobile-foot">
        <p class="mono">SIP-0002 Ecash · On-Chain XSL · Rust + Svelte 5</p>
        <a class="btn" href="/#deploy" onclick={close}>Deploy with Docker <span class="arr">↓</span></a>
      </div>
    </div>
  {/if}
</header>

<style>
  .site-header {
    position: sticky;
    top: 0;
    z-index: 100;
    background: rgba(243, 239, 228, 0.9);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--line);
  }

  .bar {
    max-width: var(--max);
    margin: 0 auto;
    height: var(--header-h);
    padding-inline: var(--gutter);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    flex-shrink: 0;
  }

  .brand-logo {
    height: 36px;
    width: auto;
    display: block;
  }

  .brand-divider {
    width: 1px;
    height: 20px;
    background: var(--line-strong);
  }

  .brand-sub {
    color: var(--rust);
    font-size: 0.6875rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    padding: 0.22rem 0.45rem;
    border: 1px solid rgba(168, 58, 30, 0.42);
    background: rgba(250, 247, 239, 0.72);
    line-height: 1;
  }

  .nav {
    display: flex;
    align-items: center;
    gap: clamp(0.9rem, 1.8vw, 1.85rem);
  }

  .nav a {
    font-family: var(--mono);
    font-size: 0.625rem;
    font-weight: 500;
    letter-spacing: 0.13em;
    text-transform: uppercase;
    color: var(--ink-2);
    padding: 0.4rem 0;
    border-bottom: 1px solid transparent;
    transition: color 140ms ease, border-color 140ms ease;
    white-space: nowrap;
  }

  .nav a:hover,
  .nav a.active {
    color: var(--rust);
    border-color: var(--rust);
  }

  .nav a .ext,
  .mobile nav a .ext {
    margin-left: 0.28em;
    color: var(--rust);
    font-size: 0.8em;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    flex-shrink: 0;
  }

  .menu-btn {
    display: none;
    align-items: center;
    gap: 0.5rem;
    background: transparent;
    border: 0;
    padding: 0.5rem 0;
  }

  .menu-label {
    font-family: var(--mono);
    font-size: 0.625rem;
    letter-spacing: 0.13em;
    text-transform: uppercase;
  }

  .menu-icon {
    width: 18px;
    height: 10px;
    position: relative;
    display: block;
  }

  .menu-icon::before,
  .menu-icon::after {
    content: '';
    position: absolute;
    left: 0;
    width: 18px;
    height: 1px;
    background: var(--ink);
    transition: transform 160ms ease, top 160ms ease;
  }

  .menu-icon::before {
    top: 1px;
  }

  .menu-icon::after {
    top: 8px;
  }

  .menu-icon.is-open::before {
    top: 4px;
    transform: rotate(45deg);
  }

  .menu-icon.is-open::after {
    top: 4px;
    transform: rotate(-45deg);
  }

  .mobile {
    border-top: 1px solid var(--line);
    background: var(--paper);
    padding: 1.5rem var(--gutter) 2rem;
  }

  .mobile nav {
    display: flex;
    flex-direction: column;
  }

  .mobile nav a {
    display: flex;
    align-items: baseline;
    gap: 1rem;
    padding: 0.9rem 0;
    border-bottom: 1px solid var(--line);
    font-family: var(--display);
    font-size: 2rem;
  }

  .mobile nav a .idx {
    color: var(--rust);
    font-size: 0.58rem;
  }

  .mobile nav a .ext {
    font-size: 0.5em;
  }

  .mobile-foot {
    margin-top: 1.4rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .mobile-foot p {
    color: var(--muted);
  }

  @media (max-width: 1100px) {
    .nav {
      display: none;
    }

    .menu-btn {
      display: flex;
    }
  }

  @media (max-width: 620px) {
    .actions .btn {
      display: none;
    }

    .brand-logo {
      height: 30px;
    }
  }
</style>
