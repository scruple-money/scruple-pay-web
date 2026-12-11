<script>
  import { onMount } from 'svelte';

  let { toc, numbered = false, label = 'Contents', footLeft = 'ScruplePay · XSL · ℈', footRight = 'v0.1.0 · MIT' } = $props();
  let active = $state('');
  let progress = $state(0);

  onMount(() => {
    const headings = Array.from(document.querySelectorAll('.doc h2[id], .doc h3[id]'));

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            active = entry.target.id;
          }
        }
      },
      { rootMargin: '-15% 0px -70% 0px', threshold: 0 }
    );

    headings.forEach((h) => observer.observe(h));

    const onScroll = () => {
      const doc = document.querySelector('.doc');
      if (!doc) return;
      const start = doc.getBoundingClientRect().top + window.scrollY - 120;
      const end = start + doc.scrollHeight - window.innerHeight;
      const p = ((window.scrollY - start) / Math.max(end - start, 1)) * 100;
      progress = Math.min(100, Math.max(0, p));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  });
</script>

<aside class="toc" aria-label={label}>
  <div class="toc-head">
    <span class="mono">{label}</span>
    <span class="mono pct">{Math.round(progress)}%</span>
  </div>
  <div class="meter" aria-hidden="true"><span style="width: {progress}%"></span></div>

  <nav>
    {#each toc as item}
      <a
        href={'#' + item.id}
        class:sub={item.level === 3}
        class:active={active === item.id}
      >
        {#if numbered}
          <span class="num">{item.num}</span>
        {/if}
        <span class="txt">{item.text}</span>
      </a>
    {/each}
  </nav>

  <div class="toc-foot">
    <p class="mono">{footLeft}</p>
    <p class="mono">{footRight}</p>
  </div>
</aside>

<style>
  .toc {
    position: sticky;
    top: calc(var(--header-h) + 28px);
    align-self: start;
    border-top: 1px solid var(--line-strong);
    padding-top: 0.8rem;
  }

  .toc-head {
    display: flex;
    justify-content: space-between;
    color: var(--rust);
  }

  .pct {
    color: var(--muted);
  }

  .meter {
    height: 2px;
    background: var(--line);
    margin: 0.7rem 0 1.1rem;
  }

  .meter span {
    display: block;
    height: 100%;
    background: var(--rust);
    transition: width 120ms linear;
  }

  nav {
    display: flex;
    flex-direction: column;
    max-height: calc(100vh - var(--header-h) - 220px);
    overflow-y: auto;
    padding-right: 0.5rem;
    scrollbar-width: thin;
    scrollbar-color: var(--line-strong) transparent;
  }

  nav a {
    display: flex;
    gap: 0.6rem;
    padding: 0.38rem 0;
    font-size: 0.84rem;
    line-height: 1.3;
    color: var(--ink-2);
    border-left: 1px solid transparent;
    padding-left: 0.55rem;
    margin-left: -0.55rem;
    transition: color 120ms ease, border-color 120ms ease;
  }

  nav a .num {
    font-family: var(--mono);
    font-size: 0.56rem;
    color: var(--rust);
    padding-top: 0.2rem;
    min-width: 1.4rem;
    flex-shrink: 0;
  }

  nav a.sub {
    font-size: 0.78rem;
    color: var(--muted);
    padding-top: 0.25rem;
    padding-bottom: 0.25rem;
  }

  nav a.sub .num {
    color: var(--muted);
  }

  nav a:hover,
  nav a.active {
    color: var(--rust);
    border-left-color: var(--rust);
  }

  .toc-foot {
    margin-top: 1.2rem;
    padding-top: 0.9rem;
    border-top: 1px solid var(--line);
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    color: var(--muted);
  }

  .toc-foot .mono {
    font-size: 0.5rem;
    letter-spacing: 0.08em;
  }

  @media (max-width: 1000px) {
    .toc {
      position: static;
    }

    nav {
      max-height: none;
    }
  }

  @media print {
    .toc {
      position: static;
      display: block;
      border-top: 0;
      padding-top: 0;
      break-after: page;
    }

    .meter,
    .pct,
    .toc-foot {
      display: none;
    }

    nav {
      display: block;
      max-height: none;
      overflow: visible;
      columns: 2;
      column-gap: 10mm;
      margin-top: 6mm;
    }

    nav a {
      break-inside: avoid;
      font-size: 8.6pt;
      padding-top: 1.3mm;
      padding-bottom: 1.3mm;
      border-bottom: 0.3pt solid #ccc;
    }
  }
</style>
