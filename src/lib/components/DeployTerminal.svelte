<script>
  const tabs = [
    {
      id: 'checklist',
      label: 'Setup Overview',
      caption: 'Everything happens in a guided browser setup—no complicated configuration required.',
      commands: [
        '# 1. Pick a small cloud server (e.g. DigitalOcean, Hetzner, Linode)',
        '#    Any basic Linux server (~$5-$10/mo) with Docker works great.',
        '',
        '# 2. Launch ScruplePay (or ask your IT person / web developer)',
        '#    Takes about 2 minutes with a single start command.',
        '',
        '# 3. Open your browser and finish the 3-step welcome wizard:',
        '   -> Create your owner login & enable 2FA',
        '   -> Name your store & save your 24-word recovery phrase on paper',
        '   -> Choose Instant Digital Cash or link your offline savings vault',
        '',
        '# 4. Create your first payment link and start accepting Scruple!'
      ]
    },
    {
      id: 'docker',
      label: 'Quick Launch (Docker)',
      caption: 'Share these four lines with your IT admin or web developer to spin up your server.',
      commands: [
        '# Download ScruplePay',
        'git clone https://github.com/scruple-money/scruple-pay.git',
        'cd scruple-pay',
        'cp .env.example .env',
        '',
        '# Start your checkout server',
        'docker compose up -d',
        '',
        '# Open http://localhost:8080 (or your business domain) to finish setup'
      ]
    },
    {
      id: 'domain',
      label: 'Custom Domain',
      caption: 'Put your checkout on your own branded address like pay.yourbusiness.com with automatic HTTPS.',
      commands: [
        '# 1. Point pay.yourbusiness.com to your server IP in your DNS settings',
        '',
        '# 2. Add these 5 lines to Caddy for automatic HTTPS certificates:',
        'pay.yourbusiness.com {',
        '    reverse_proxy 127.0.0.1:8080 {',
        '        flush_interval -1',
        '    }',
        '}',
        '',
        '# Customers now see your own brand and domain at every checkout!'
      ]
    }
  ];

  let active = $state('checklist');
  let copied = $state(false);
  let tab = $derived(tabs.find((t) => t.id === active) ?? tabs[0]);

  async function copy() {
    const text = tab.commands.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
      setTimeout(() => (copied = false), 1600);
    } catch {
      copied = false;
    }
  }
</script>

<div class="terminal">
  <div class="chrome">
    <div class="dots" aria-hidden="true"><span></span><span></span><span></span></div>
    <span class="title mono">scruplepay · {tab.label.toLowerCase()}</span>
    <button class="copy mono" type="button" onclick={copy}>{copied ? 'Copied ✓' : 'Copy'}</button>
  </div>

  <div class="tabbar" role="tablist" aria-label="Getting started steps">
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

  <pre><code>{#each tab.commands as line}{#if line.startsWith('#')}<span class="comment">{line}</span>{:else}<span class="cmd">{line}</span>{/if}
{/each}</code></pre>
</div>

<style>
  .terminal {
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
    padding: 0.7rem 0.9rem;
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
    color: rgba(243, 239, 228, 0.55);
    flex: 1;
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
    color: rgba(243, 239, 228, 0.5);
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
    font-size: 0.85rem;
    color: rgba(243, 239, 228, 0.62);
  }

  pre {
    margin: 0;
    padding: 1rem 1.1rem 1.4rem;
    overflow-x: auto;
  }

  code {
    font-family: var(--mono);
    font-size: 0.75rem;
    line-height: 1.75;
  }

  .comment {
    color: rgba(243, 239, 228, 0.52);
  }

  .cmd {
    color: var(--paper-hi);
  }

  @media (max-width: 620px) {
    code {
      font-size: 0.66rem;
    }
  }
</style>
