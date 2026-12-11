<script>
  import { onMount } from 'svelte';

  const FEDERATION_ID = 'b7e4c19a3d5f082e4a6c19b7d3e5f8024a6c19b7d3e5f8024a6c19b7d3e5f802';
  const FEDERATION_SHORT = 'b7e4c19a…d3e5f802';
  const FEDERATION_NAME = 'Scruple Mainnet Mint (3-of-4 BFT)';
  const FEDERATION_URL = 'https://mint.scruple.money';
  const SAMPLE_TOKEN =
    'scashAAQIDt-TBmjNfCC5KbBm30-X4AkpsGbfT5fgCSmwZt9Pl-AIBgICAgQAAAAAAAAAAAAAA';

  const railPresets = {
    dual: {
      label: 'Dual-Rail (Ecash Default)',
      ecashEnabled: true,
      onchainEnabled: true,
      defaultMethod: 'ecash',
      amountGrains: 250000000,
      amountXsl: '2.5',
      orderId: 'ORD-1042',
      description: 'Mechanical Keyboard · Edition 04'
    },
    ecashOnly: {
      label: 'Ecash-Only (Sub-Dust 500 gr)',
      ecashEnabled: true,
      onchainEnabled: false,
      defaultMethod: 'ecash',
      amountGrains: 500,
      amountXsl: '0.000005',
      orderId: 'API-9081',
      description: 'Pay-per-query Inference Credit (Sub-Dust)'
    },
    onchainOnly: {
      label: 'On-Chain Only',
      ecashEnabled: false,
      onchainEnabled: true,
      defaultMethod: 'onchain',
      amountGrains: 250000000,
      amountXsl: '2.5',
      orderId: 'ORD-1042',
      description: 'Mechanical Keyboard · Edition 04'
    }
  };

  const walletPresets = {
    pool: {
      label: 'Address Pool (v1)',
      address: 'xsl1p8v7q4k2m9n3r6w5t0y8c4f1h7j2d9s6a3e5u8x0z2q4m7k9n3r6w5t0y8c4f',
      shortAddr: 'xsl1p8v7q4k2m9n3r6w5t0y8c4f1h7j2d9s6a3e5u8x0z2q4m7k9n3',
      badge: 'Watch-Only · Zero keys'
    },
    multisig: {
      label: 'v2 Multisig Vault',
      address: 'xsl1z3m9k7p2w5q8n4r6t1y0c3f8h2j5d7s9a4e6u1x3z5q8m2k7p4n6r9w1t3y0c',
      shortAddr: 'xsl1z3m9k7p2w5q8n4r6t1y0c3f8h2j5d7s9a4e6u1x3z5q8m2k7p4',
      badge: '2-of-3 SQIsign Vault'
    },
    hot: {
      label: 'HD Hot Wallet',
      address: 'xsl1p4r9t2y6w8q1m5k3n7c0f2h9j4d6s1a8e3u5x7z9q2m4k6n8r1w3t5y7c9f2h',
      shortAddr: 'xsl1p4r9t2y6w8q1m5k3n7c0f2h9j4d6s1a8e3u5x7z9q2m4k6n8r1',
      badge: 'Auto-derived · BIP-39 HD'
    }
  };

  let railMode = $state('dual'); // 'dual' | 'ecashOnly' | 'onchainOnly'
  let activeRailTab = $state('ecash'); // 'ecash' | 'onchain'
  let walletMode = $state('pool');
  let requiredConfs = $state(0);
  let status = $state('new'); // 'new' | 'processing' | 'settled' | 'expired'
  let paidMethod = $state(null); // null | 'ecash' | 'onchain'
  let confirmations = $state(0);
  let receivedGrains = $state(0);
  let doubleSpend = $state(false);
  let ecashError = $state(null); // null | { code: string, msg: string }
  let tokenInput = $state(SAMPLE_TOKEN);
  let secondsLeft = $state(894);
  let inspectorTab = $state('sse');
  let copiedField = $state('');
  let invoiceSeq = $state(1);

  let railCfg = $derived(railPresets[railMode]);
  let preset = $derived(walletPresets[walletMode]);
  let invoiceId = $derived(`inv_8f3a2c9e1d4b07a${invoiceSeq}6e5c`);
  let paymentUri = $derived(
    railCfg.onchainEnabled ? `scruple:${preset.address}?amount=${railCfg.amountXsl}` : null
  );
  let ecashRequestUri = $derived(
    railCfg.ecashEnabled
      ? `scruple-ecash:${FEDERATION_ID}?amount=${railCfg.amountGrains}&mint=${encodeURIComponent(FEDERATION_URL)}&memo=${invoiceId}`
      : null
  );
  let ecashCli = $derived(
    railCfg.ecashEnabled
      ? `scruple-cash send --fed-id ${FEDERATION_ID} --amount ${railCfg.amountGrains} --memo ${invoiceId}`
      : null
  );
  let activeQrPayload = $derived(
    activeRailTab === 'ecash' && ecashRequestUri ? ecashRequestUri : (paymentUri ?? invoiceId)
  );
  let txid = $derived(
    paidMethod === 'onchain' || (receivedGrains > 0 && paidMethod !== 'ecash')
      ? '9d4e7a1c8f2b5039e6d1a4c7b8025f3e1a9c4d7b2e6f8013c5a7e9d2b4f6081a'
      : null
  );
  let effectiveRequired = $derived(doubleSpend ? Math.max(1, requiredConfs) : requiredConfs);

  let statusMeta = $derived.by(() => {
    if (status === 'settled' && paidMethod === 'ecash') {
      return {
        label: 'Settled · Ecash',
        cls: 'settled',
        desc: 'scashA… token swapped via STARK proof & verified with ML-DSA-65 quorum attestation. Merchant absorbs 1 gr swap fee.'
      };
    }
    if (status === 'settled') {
      return {
        label: 'Settled · On-Chain',
        cls: 'settled',
        desc: 'On-chain payment verified. Redirecting customer to merchant order page.'
      };
    }
    if (status === 'expired') {
      return {
        label: 'Expired',
        cls: 'expired',
        desc: 'Invoice window elapsed with no payment detected.'
      };
    }
    if (status === 'processing' && doubleSpend) {
      return {
        label: 'Double-Spend Guard',
        cls: 'danger',
        desc: 'dsproof detected in mempool. 0-conf blocked — waiting for 1 on-chain confirmation.'
      };
    }
    if (status === 'processing') {
      return {
        label: `Confirming (${confirmations}/${effectiveRequired})`,
        cls: 'processing',
        desc: 'Transaction seen in mempool. Watching Scruple node for required confirmations.'
      };
    }
    if (activeRailTab === 'ecash' && railCfg.ecashEnabled) {
      return {
        label: 'Awaiting Ecash',
        cls: 'new',
        desc: 'Scan SIP-0002 QR or paste a scashA… bearer token for instant finality (0 L1 confirmations needed).'
      };
    }
    return {
      label: 'Awaiting Payment',
      cls: 'new',
      desc: 'Scan QR or send exact XSL amount on-chain. Live updates stream over SSE.'
    };
  });

  // Deterministic 21x21 QR-style visual matrix seeded from activeQrPayload
  let qrCells = $derived.by(() => {
    const size = 21;
    const grid = Array.from({ length: size }, () => Array(size).fill(false));

    function drawFinder(r0, c0) {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || inner;
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    let hash = 2166136261;
    for (let i = 0; i < activeQrPayload.length; i++) {
      hash ^= activeQrPayload.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinder =
          (r < 8 && c < 8) ||
          (r < 8 && c >= size - 8) ||
          (r >= size - 8 && c < 8) ||
          r === 6 ||
          c === 6;
        if (inFinder) continue;
        hash ^= (r * 31 + c * 17 + invoiceSeq) & 0xff;
        hash = Math.imul(hash, 16777619) >>> 0;
        grid[r][c] = (hash & 3) !== 0 && (hash & 1) === 1;
      }
    }
    return grid;
  });

  let formattedTimer = $derived.by(() => {
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  });

  let eventLog = $state([
    {
      event: 'invoice.created',
      time: '00:00',
      summary: 'Dual-rail invoice ready (default: SIP-0002 ecash + on-chain XSL)'
    }
  ]);

  let latestSnapshot = $derived({
    id: invoiceId,
    store_name: 'Apothecary Goods',
    order_id: railCfg.orderId,
    amount_grains: railCfg.amountGrains,
    amount_xsl: railCfg.amountXsl,
    received_grains: receivedGrains,
    received_xsl: receivedGrains > 0 ? railCfg.amountXsl : '0',
    default_payment_method: railCfg.defaultMethod,
    ecash_enabled: railCfg.ecashEnabled,
    onchain_enabled: railCfg.onchainEnabled,
    paid_method: paidMethod,
    ecash: railCfg.ecashEnabled
      ? {
          enabled: true,
          accepted_mints: [
            {
              federation_id: FEDERATION_ID,
              name: FEDERATION_NAME,
              urls: [FEDERATION_URL],
              swap_fee_grains: 1
            }
          ],
          amount_grains: railCfg.amountGrains,
          memo: invoiceId,
          payment_request_uri: ecashRequestUri
        }
      : null,
    payment_address: railCfg.onchainEnabled ? preset.address : null,
    payment_uri: paymentUri,
    network: 'mainnet',
    status,
    status_reason: doubleSpend && status === 'processing' ? 'double_spend_detected' : null,
    confirmations,
    required_confirmations: requiredConfs,
    double_spend_detected: doubleSpend,
    payments:
      paidMethod === 'ecash'
        ? [
            {
              payment_method: 'ecash',
              federation_id: FEDERATION_ID,
              amount_grains: railCfg.amountGrains,
              fee_grains: 1,
              net_grains: railCfg.amountGrains - 1
            }
          ]
        : txid
          ? [
              {
                payment_method: 'onchain',
                txid,
                amount_grains: railCfg.amountGrains,
                amount_xsl: railCfg.amountXsl,
                confirmations,
                double_spend_detected: doubleSpend
              }
            ]
          : []
  });

  let latestWebhookEvent = $derived(
    status === 'settled'
      ? 'invoice.settled'
      : status === 'processing'
        ? 'invoice.processing'
        : status === 'expired'
          ? 'invoice.expired'
          : 'invoice.created'
  );

  let webhookSig = $derived(
    status === 'settled'
      ? 'sha256=e8f4b2c19a7d05f63c8b2a19d4e7f0c2a5b8d1e4f7093c6a8b2d5e1f4c7a90b3'
      : status === 'processing'
        ? 'sha256=4b9c1e7a2d5f803c6a9b4e1d7f2a5c8e0b3d6f9a1c4e7b2d5f8a0c3e6b9d1f4a'
        : status === 'expired'
          ? 'sha256=a1c3e5f7092b4d6f8a0c2e4b6d8f0a2c4e6b8d0f2a4c6e8b0d2f4a6c8e0b2d4f'
          : 'sha256=7f3a9c2e5b8d104f6a9c2e5b8d104f6a9c2e5b8d104f6a9c2e5b8d104f6a9c2e'
  );

  function pushLog(event, summary) {
    const elapsed = 894 - secondsLeft;
    const m = Math.floor(Math.max(0, elapsed) / 60);
    const s = Math.max(0, elapsed) % 60;
    const time = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    eventLog = [{ event, time, summary }, ...eventLog].slice(0, 5);
  }

  function simulateEcashSwap() {
    if (status === 'expired' || status === 'settled' || !railCfg.ecashEnabled) return;
    ecashError = null;
    receivedGrains = railCfg.amountGrains;
    paidMethod = 'ecash';
    status = 'settled';
    pushLog(
      'ecash.checkstate',
      'Pre-checked nullifier via /v1/checkstate (UNSPENT) -> STARK swap queued'
    );
    pushLog(
      'invoice.settled',
      `POST /v1/swap attested (3/4 ML-DSA-65) -> settled instantly (net ${(railCfg.amountGrains - 1).toLocaleString()} gr)`
    );
  }

  function simulateUntrustedMint() {
    if (status === 'expired' || status === 'settled') return;
    ecashError = {
      code: 'ECASH_UNTRUSTED_MINT',
      msg: 'Token federation_id is not in store allowlist. Rejected before touching wallet (rogue mints are never auto-joined).'
    };
    pushLog('400 ECASH_UNTRUSTED_MINT', 'Rejected rogue mint token before STARK proving');
  }

  function simulateUnderpaidEcash() {
    if (status === 'expired' || status === 'settled') return;
    ecashError = {
      code: 'ECASH_UNDERPAID',
      msg: `Submitted token carries fewer than ${railCfg.amountGrains.toLocaleString()} grains. Rejected BEFORE swap — customer bearer token remains unspent.`
    };
    pushLog('400 ECASH_UNDERPAID', 'Rejected underpayment pre-swap; customer token preserved');
  }

  function simulatePayment() {
    if (status === 'expired' || status === 'settled' || !railCfg.onchainEnabled) return;
    ecashError = null;
    receivedGrains = railCfg.amountGrains;
    confirmations = 0;
    if (requiredConfs === 0 && !doubleSpend) {
      paidMethod = 'onchain';
      status = 'settled';
      pushLog('invoice.settled', '0-conf mempool tx verified (no dsproofs) -> settled (onchain)');
    } else {
      status = 'processing';
      pushLog(
        'invoice.processing',
        `Mempool tx detected (0/${effectiveRequired} confirmations)`
      );
    }
  }

  function simulateBlock() {
    if (!railCfg.onchainEnabled) return;
    ecashError = null;
    if (receivedGrains === 0 || status === 'expired') {
      receivedGrains = railCfg.amountGrains;
      confirmations = 1;
    } else {
      confirmations += 1;
    }
    const needed = doubleSpend ? Math.max(1, requiredConfs) : requiredConfs;
    if (confirmations >= needed) {
      paidMethod = 'onchain';
      status = 'settled';
      pushLog(
        'invoice.settled',
        `Block mined (${confirmations} conf) -> invoice settled (onchain)`
      );
    } else {
      status = 'processing';
      pushLog(
        'invoice.processing',
        `Block mined (${confirmations}/${needed} confirmations)`
      );
    }
  }

  function simulateDsproof() {
    if (status === 'expired' || !railCfg.onchainEnabled) return;
    doubleSpend = true;
    receivedGrains = railCfg.amountGrains;
    if (confirmations < 1) {
      paidMethod = null;
      status = 'processing';
      pushLog(
        'dsproof.alert',
        'Conflict proof seen via RPC dsproofs -> 0-conf blocked; 1 conf required'
      );
    }
  }

  function simulateExpiry() {
    if (status === 'settled') return;
    status = 'expired';
    paidMethod = null;
    ecashError = null;
    receivedGrains = 0;
    confirmations = 0;
    secondsLeft = 0;
    pushLog('invoice.expired', 'Expiry deadline reached with 0 grains received');
  }

  function resetInvoice(
    newRail = railMode,
    newPolicy = requiredConfs,
    newWallet = walletMode
  ) {
    railMode = newRail;
    requiredConfs = newPolicy;
    walletMode = newWallet;
    const nextCfg = railPresets[newRail];
    activeRailTab = nextCfg.defaultMethod;
    invoiceSeq += 1;
    status = 'new';
    paidMethod = null;
    confirmations = 0;
    receivedGrains = 0;
    doubleSpend = false;
    ecashError = null;
    tokenInput = SAMPLE_TOKEN;
    secondsLeft = 894;
    eventLog = [
      {
        event: 'invoice.created',
        time: '00:00',
        summary:
          newRail === 'ecashOnly'
            ? 'Sub-dust ecash-only invoice (500 gr < 5,000 gr L1 dust floor)'
            : newRail === 'onchainOnly'
              ? `On-chain only ${walletPresets[newWallet].label} invoice (${newPolicy}-conf policy)`
              : `Dual-rail invoice (default: SIP-0002 ecash · fallback: ${walletPresets[newWallet].label})`
      }
    ];
  }

  async function copyText(key, value) {
    try {
      await navigator.clipboard.writeText(value);
      copiedField = key;
      setTimeout(() => (copiedField = ''), 1400);
    } catch {
      copiedField = '';
    }
  }

  onMount(() => {
    const id = setInterval(() => {
      if (status === 'new' && secondsLeft > 1) {
        secondsLeft -= 1;
      }
    }, 1000);
    return () => clearInterval(id);
  });
</script>

<div class="sim-shell">
  <div class="sim-controls">
    <div class="ctrl-group">
      <span class="mono ctrl-label">Invoice payment rail</span>
      <div class="pill-row">
        {#each Object.entries(railPresets) as [key, item]}
          <button
            type="button"
            class:active={railMode === key}
            onclick={() => resetInvoice(key, requiredConfs, walletMode)}
          >
            {item.label}
          </button>
        {/each}
      </div>
    </div>

    {#if railCfg.onchainEnabled}
      <div class="ctrl-group">
        <span class="mono ctrl-label">On-chain confirmation policy</span>
        <div class="pill-row">
          <button type="button" class:active={requiredConfs === 0} onclick={() => resetInvoice(railMode, 0, walletMode)}>
            0-conf (Default)
          </button>
          <button type="button" class:active={requiredConfs === 1} onclick={() => resetInvoice(railMode, 1, walletMode)}>
            1 conf (~5m)
          </button>
          <button type="button" class:active={requiredConfs === 3} onclick={() => resetInvoice(railMode, 3, walletMode)}>
            3 conf (~15m)
          </button>
        </div>
      </div>

      <div class="ctrl-group">
        <span class="mono ctrl-label">On-chain wallet mode</span>
        <div class="pill-row">
          {#each Object.entries(walletPresets) as [key, item]}
            <button type="button" class:active={walletMode === key} onclick={() => resetInvoice(railMode, requiredConfs, key)}>
              {item.label}
            </button>
          {/each}
        </div>
      </div>
    {/if}
  </div>

  <div class="sim-grid">
    <!-- Left: Interactive Hosted Checkout Card -->
    <div class="checkout-card">
      <div class="chk-top">
        <div>
          <p class="mono chk-store">Apothecary Goods · {railCfg.orderId}</p>
          <p class="chk-desc">{railCfg.description}</p>
        </div>
        <span class="status-badge {statusMeta.cls} mono">{statusMeta.label}</span>
      </div>

      <div class="chk-amount">
        <div>
          <span class="amount-num">{railCfg.amountXsl}</span>
          <span class="amount-sym">XSL <span class="glyph">℈</span></span>
        </div>
        <div class="chk-right-meta">
          <span class="mono grains">{railCfg.amountGrains.toLocaleString()} grains</span>
          <span class="mono timer">Expires {formattedTimer}</span>
        </div>
      </div>

      {#if railCfg.ecashEnabled && railCfg.onchainEnabled}
        <div class="rail-tabs" role="tablist" aria-label="Checkout payment method">
          <button
            type="button"
            role="tab"
            aria-selected={activeRailTab === 'ecash'}
            class:active={activeRailTab === 'ecash'}
            onclick={() => {
              activeRailTab = 'ecash';
              ecashError = null;
            }}
          >
            Ecash (Instant · Default)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeRailTab === 'onchain'}
            class:active={activeRailTab === 'onchain'}
            onclick={() => {
              activeRailTab = 'onchain';
              ecashError = null;
            }}
          >
            On-Chain XSL
          </button>
        </div>
      {/if}

      {#if ecashError}
        <div class="ds-banner" role="status">
          <span class="mono">400 {ecashError.code}</span>
          <p>{ecashError.msg}</p>
        </div>
      {/if}

      {#if doubleSpend}
        <div class="ds-banner" role="status">
          <span class="mono">DSPROOF ALERT</span>
          <p>
            Conflicting transaction detected in mempool. 0-conf settlement is automatically blocked
            until an on-chain block confirms this payment.
          </p>
        </div>
      {/if}

      {#if activeRailTab === 'ecash' && railCfg.ecashEnabled}
        <div class="chk-body">
          <div class="qr-frame" aria-label="SIP-0002 Ecash payment request QR">
            <svg viewBox="0 0 21 21" shape-rendering="crispEdges">
              <rect width="21" height="21" fill="#faf7ef" />
              {#each qrCells as row, r}
                {#each row as on, c}
                  {#if on}
                    <rect x={c} y={r} width="1" height="1" fill="#17140d" />
                  {/if}
                {/each}
              {/each}
            </svg>
            <span class="mono qr-cap">SIP-0002 QR · Instant</span>
          </div>

          <div class="chk-fields">
            <div class="field-box">
              <span class="mono f-label">Accepted mint federation (allowlisted)</span>
              <div class="f-row">
                <code>{FEDERATION_NAME} · {FEDERATION_SHORT}</code>
              </div>
            </div>

            <div class="field-box">
              <span class="mono f-label">CLI helper (scruple-cash send)</span>
              <div class="f-row">
                <code>{ecashCli}</code>
                <button type="button" class="mini-copy mono" onclick={() => copyText('cli', ecashCli ?? '')}>
                  {copiedField === 'cli' ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
            </div>

            <div class="field-box token-box">
              <span class="mono f-label">Submit bearer token (POST /api/v1/checkout/:id/ecash)</span>
              <div class="f-row">
                <input
                  type="text"
                  class="token-input"
                  bind:value={tokenInput}
                  disabled={status === 'settled' || status === 'expired'}
                  aria-label="SIP-0002 bearer token"
                />
                <button
                  type="button"
                  class="mini-copy mini-submit mono"
                  disabled={status === 'settled' || status === 'expired'}
                  onclick={simulateEcashSwap}
                >
                  Pay
                </button>
              </div>
            </div>

            <p class="chk-status-note">{statusMeta.desc}</p>
          </div>
        </div>

        <div class="sim-actions">
          <span class="mono act-label">Simulate SIP-0002 ecash events:</span>
          <div class="act-btns">
            <button
              type="button"
              class="act-btn primary"
              disabled={status === 'settled' || status === 'expired'}
              onclick={simulateEcashSwap}
            >
              1. Redeem scashA… (Instant)
            </button>
            <button
              type="button"
              class="act-btn warn"
              disabled={status === 'settled' || status === 'expired'}
              onclick={simulateUntrustedMint}
            >
              Untrusted mint
            </button>
            <button
              type="button"
              class="act-btn warn"
              disabled={status === 'settled' || status === 'expired'}
              onclick={simulateUnderpaidEcash}
            >
              Underpaid token
            </button>
            <button
              type="button"
              class="act-btn"
              disabled={status === 'settled' || status === 'expired'}
              onclick={simulateExpiry}
            >
              Expire
            </button>
            <button type="button" class="act-btn ghost" onclick={() => resetInvoice()}>
              Reset
            </button>
          </div>
        </div>
      {:else}
        <div class="chk-body">
          <div class="qr-frame" aria-label="Offline QR code for {paymentUri}">
            <svg viewBox="0 0 21 21" shape-rendering="crispEdges">
              <rect width="21" height="21" fill="#faf7ef" />
              {#each qrCells as row, r}
                {#each row as on, c}
                  {#if on}
                    <rect x={c} y={r} width="1" height="1" fill="#17140d" />
                  {/if}
                {/each}
              {/each}
            </svg>
            <span class="mono qr-cap">Offline QR · {preset.badge}</span>
          </div>

          <div class="chk-fields">
            <div class="field-box">
              <span class="mono f-label">Bech32m payment address</span>
              <div class="f-row">
                <code>{preset.shortAddr}…</code>
                <button type="button" class="mini-copy mono" onclick={() => copyText('addr', preset.address)}>
                  {copiedField === 'addr' ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
            </div>

            <div class="field-box">
              <span class="mono f-label">Scruple wallet URI</span>
              <div class="f-row">
                <code>scruple:{preset.shortAddr.slice(0, 18)}…?amount={railCfg.amountXsl}</code>
                <button type="button" class="mini-copy mono" onclick={() => copyText('uri', paymentUri ?? '')}>
                  {copiedField === 'uri' ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
            </div>

            <p class="chk-status-note">{statusMeta.desc}</p>
          </div>
        </div>

        <div class="sim-actions">
          <span class="mono act-label">Simulate on-chain events:</span>
          <div class="act-btns">
            <button
              type="button"
              class="act-btn primary"
              disabled={status === 'settled' || status === 'expired'}
              onclick={simulatePayment}
            >
              1. Broadcast tx (0-conf)
            </button>
            <button
              type="button"
              class="act-btn"
              disabled={status === 'expired' || status === 'settled'}
              onclick={simulateBlock}
            >
              2. Mine block (+1 conf)
            </button>
            <button
              type="button"
              class="act-btn warn"
              disabled={status === 'expired' || (status === 'settled' && confirmations > 0)}
              onclick={simulateDsproof}
            >
              Trigger dsproof
            </button>
            <button
              type="button"
              class="act-btn"
              disabled={status === 'settled' || status === 'expired'}
              onclick={simulateExpiry}
            >
              Expire
            </button>
            <button type="button" class="act-btn ghost" onclick={() => resetInvoice()}>
              Reset
            </button>
          </div>
        </div>
      {/if}
    </div>

    <!-- Right: Live SSE & Webhook Inspector -->
    <div class="inspector">
      <div class="insp-tabs" role="tablist" aria-label="Wire protocol inspector">
        <button
          type="button"
          role="tab"
          aria-selected={inspectorTab === 'sse'}
          class:active={inspectorTab === 'sse'}
          onclick={() => (inspectorTab = 'sse')}
        >
          Live SSE (/events)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={inspectorTab === 'webhook'}
          class:active={inspectorTab === 'webhook'}
          onclick={() => (inspectorTab = 'webhook')}
        >
          Signed Webhook
        </button>
      </div>

      {#if inspectorTab === 'sse'}
        <div class="insp-body">
          <p class="mono insp-route">GET /api/v1/checkout/{invoiceId}/events</p>
          <div class="log-list">
            {#each eventLog as item}
              <div class="log-row">
                <span class="mono log-t">{item.time}</span>
                <span class="mono log-ev">{item.event}</span>
                <span class="log-msg">{item.summary}</span>
              </div>
            {/each}
          </div>
          <pre class="insp-code"><code>event: invoice
data: {JSON.stringify(latestSnapshot, null, 2)}</code></pre>
        </div>
      {:else}
        <div class="insp-body">
          <p class="mono insp-route">POST https://shop.example.com/webhooks/scruplepay</p>
          <div class="wh-headers">
            <div><span class="h-k">X-ScruplePay-Event:</span> <span class="h-v">{latestWebhookEvent}</span></div>
            <div><span class="h-k">X-ScruplePay-Delivery:</span> <span class="h-v">whd_01a2b3c4d5e67890{invoiceSeq}</span></div>
            <div><span class="h-k">X-ScruplePay-Timestamp:</span> <span class="h-v">1796523600</span></div>
            <div><span class="h-k">X-ScruplePay-Sig:</span> <span class="h-v">{webhookSig.slice(0, 44)}…</span></div>
          </div>
          <pre class="insp-code"><code>{JSON.stringify(
  {
    id: `whd_01a2b3c4d5e67890${invoiceSeq}`,
    event: latestWebhookEvent,
    created_at: '2026-12-11T14:06:12Z',
    store_id: '7a4c9f12-3b8e-4d5a-9c10-2e6f8a1b4c3d',
    data: { invoice: latestSnapshot }
  },
  null,
  2
)}</code></pre>
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .sim-shell {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .sim-controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 1.2rem 2rem;
    padding-bottom: 1.2rem;
    border-bottom: 1px solid rgba(243, 239, 228, 0.16);
  }

  .ctrl-group {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .ctrl-label {
    color: rgba(243, 239, 228, 0.52);
    font-size: 0.6rem;
  }

  .pill-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .pill-row button {
    background: transparent;
    border: 1px solid rgba(243, 239, 228, 0.25);
    color: rgba(243, 239, 228, 0.72);
    font-family: var(--mono);
    font-size: 0.62rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.45rem 0.75rem;
    transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
  }

  .pill-row button:hover {
    border-color: var(--paper-hi);
    color: var(--paper-hi);
  }

  .pill-row button.active {
    background: var(--rust);
    border-color: var(--rust);
    color: var(--paper-hi);
  }

  .sim-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
    gap: 1.5rem;
    align-items: stretch;
  }

  .checkout-card {
    background: var(--paper-hi);
    color: var(--ink);
    border: 1px solid rgba(243, 239, 228, 0.35);
    padding: clamp(1.2rem, 2.6vw, 1.8rem);
    display: flex;
    flex-direction: column;
    gap: 1.05rem;
  }

  .chk-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    padding-bottom: 0.85rem;
    border-bottom: 1px solid var(--line);
  }

  .chk-store {
    color: var(--rust);
    margin-bottom: 0.3rem;
  }

  .chk-desc {
    font-family: var(--display);
    font-size: 1.55rem;
    line-height: 1.05;
    color: var(--ink);
  }

  .status-badge {
    padding: 0.32rem 0.6rem;
    font-size: 0.58rem;
    white-space: nowrap;
    border: 1px solid currentColor;
  }

  .status-badge.new {
    color: var(--ink-2);
    background: var(--paper-lo);
  }

  .status-badge.processing {
    color: #7c5812;
    background: rgba(168, 134, 58, 0.16);
  }

  .status-badge.settled {
    color: #2f4f32;
    background: rgba(120, 164, 123, 0.22);
    border-color: var(--olive);
  }

  .status-badge.danger {
    color: var(--rust-deep);
    background: rgba(168, 58, 30, 0.15);
    border-color: var(--rust);
  }

  .status-badge.expired {
    color: var(--muted);
    background: rgba(23, 20, 13, 0.08);
  }

  .chk-amount {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.8rem;
    padding: 0.85rem 1rem;
    background: var(--paper);
    border: 1px solid var(--line-strong);
  }

  .amount-num {
    font-family: var(--display);
    font-size: clamp(2.2rem, 3.8vw, 3rem);
    line-height: 0.9;
    color: var(--ink);
  }

  .amount-sym {
    font-family: var(--mono);
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: var(--rust);
    margin-left: 0.4rem;
  }

  .amount-sym .glyph {
    font-family: var(--glyph);
    font-size: 1.15em;
  }

  .chk-right-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.25rem;
  }

  .grains {
    color: var(--ink-2);
    font-size: 0.62rem;
  }

  .timer {
    color: var(--muted);
    font-size: 0.6rem;
  }

  .rail-tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border: 1px solid var(--line-strong);
    background: var(--paper);
  }

  .rail-tabs button {
    border: 0;
    border-right: 1px solid var(--line-strong);
    background: transparent;
    color: var(--muted);
    font-family: var(--mono);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    padding: 0.62rem 0.7rem;
    transition: background 140ms ease, color 140ms ease;
  }

  .rail-tabs button:last-child {
    border-right: 0;
  }

  .rail-tabs button.active {
    background: var(--ink);
    color: var(--paper-hi);
  }

  .ds-banner {
    padding: 0.72rem 0.9rem;
    border-left: 3px solid var(--rust);
    background: rgba(168, 58, 30, 0.1);
    color: var(--rust-deep);
  }

  .ds-banner .mono {
    display: block;
    margin-bottom: 0.25rem;
    font-weight: 700;
  }

  .ds-banner p {
    font-size: 0.84rem;
    line-height: 1.45;
  }

  .chk-body {
    display: grid;
    grid-template-columns: 164px minmax(0, 1fr);
    gap: 1.2rem;
    align-items: start;
  }

  .qr-frame {
    border: 1px solid var(--ink);
    background: #faf7ef;
    padding: 0.65rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    align-items: center;
  }

  .qr-frame svg {
    width: 100%;
    aspect-ratio: 1;
  }

  .qr-cap {
    font-size: 0.5rem;
    letter-spacing: 0.08em;
    color: var(--muted);
    text-align: center;
  }

  .chk-fields {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    min-width: 0;
  }

  .field-box {
    border: 1px solid var(--line);
    background: var(--paper);
    padding: 0.52rem 0.7rem;
  }

  .token-box {
    border-color: rgba(168, 58, 30, 0.42);
    background: rgba(168, 58, 30, 0.04);
  }

  .f-label {
    display: block;
    font-size: 0.52rem;
    color: var(--muted);
    margin-bottom: 0.28rem;
  }

  .f-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .f-row code {
    font-family: var(--mono);
    font-size: 0.7rem;
    color: var(--ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .token-input {
    flex: 1;
    min-width: 0;
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
    font-family: var(--mono);
    font-size: 0.68rem;
    padding: 0.26rem 0.45rem;
    color: var(--ink);
  }

  .token-input:disabled {
    opacity: 0.55;
  }

  .mini-copy {
    flex-shrink: 0;
    border: 1px solid var(--line-strong);
    background: var(--paper-hi);
    color: var(--ink);
    font-size: 0.54rem;
    padding: 0.22rem 0.48rem;
  }

  .mini-copy:hover:not(:disabled) {
    background: var(--ink);
    color: var(--paper-hi);
  }

  .mini-submit {
    background: var(--rust);
    border-color: var(--rust);
    color: var(--paper-hi);
    padding: 0.28rem 0.62rem;
  }

  .mini-submit:hover:not(:disabled) {
    background: var(--olive);
    border-color: var(--olive);
  }

  .mini-submit:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .chk-status-note {
    font-size: 0.85rem;
    line-height: 1.46;
    color: var(--ink-2);
  }

  .sim-actions {
    margin-top: auto;
    padding-top: 0.85rem;
    border-top: 1px dashed var(--line-strong);
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .act-label {
    font-size: 0.58rem;
    color: var(--muted);
  }

  .act-btns {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .act-btn {
    border: 1px solid var(--ink);
    background: var(--paper);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.48rem 0.7rem;
    transition: background 140ms ease, color 140ms ease, border-color 140ms ease;
  }

  .act-btn.primary {
    background: var(--ink);
    color: var(--paper-hi);
  }

  .act-btn.primary:hover:not(:disabled) {
    background: var(--olive);
    border-color: var(--olive);
  }

  .act-btn.warn:hover:not(:disabled) {
    background: var(--rust);
    border-color: var(--rust);
    color: var(--paper-hi);
  }

  .act-btn.ghost {
    border-color: var(--line-strong);
    background: transparent;
    color: var(--muted);
  }

  .act-btn:hover:not(:disabled) {
    background: var(--ink);
    color: var(--paper-hi);
  }

  .act-btn:disabled {
    opacity: 0.36;
    cursor: not-allowed;
  }

  .inspector {
    border: 1px solid rgba(243, 239, 228, 0.22);
    background: rgba(243, 239, 228, 0.035);
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .insp-tabs {
    display: flex;
    border-bottom: 1px solid rgba(243, 239, 228, 0.16);
  }

  .insp-tabs button {
    flex: 1;
    background: transparent;
    border: 0;
    border-right: 1px solid rgba(243, 239, 228, 0.16);
    color: rgba(243, 239, 228, 0.56);
    font-family: var(--mono);
    font-size: 0.62rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    padding: 0.85rem 0.9rem;
  }

  .insp-tabs button:last-child {
    border-right: 0;
  }

  .insp-tabs button.active {
    color: var(--paper-hi);
    background: rgba(243, 239, 228, 0.06);
    box-shadow: inset 0 -2px 0 var(--rust);
  }

  .insp-body {
    padding: 1rem 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
    flex: 1;
    min-width: 0;
  }

  .insp-route {
    color: var(--sage);
    font-size: 0.62rem;
    letter-spacing: 0.08em;
    text-transform: none;
    overflow-wrap: anywhere;
  }

  .log-list {
    display: flex;
    flex-direction: column;
    gap: 0.38rem;
    padding-bottom: 0.7rem;
    border-bottom: 1px solid rgba(243, 239, 228, 0.14);
  }

  .log-row {
    display: grid;
    grid-template-columns: auto auto minmax(0, 1fr);
    gap: 0.55rem;
    align-items: baseline;
    font-size: 0.78rem;
  }

  .log-t {
    color: rgba(243, 239, 228, 0.42);
    font-size: 0.58rem;
  }

  .log-ev {
    color: var(--rust);
    font-size: 0.58rem;
    text-transform: none;
    letter-spacing: 0.04em;
  }

  .log-msg {
    color: rgba(243, 239, 228, 0.78);
    line-height: 1.35;
  }

  .wh-headers {
    font-family: var(--mono);
    font-size: 0.68rem;
    line-height: 1.65;
    padding: 0.65rem 0.8rem;
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid rgba(243, 239, 228, 0.12);
    overflow-wrap: anywhere;
  }

  .h-k {
    color: var(--sage);
  }

  .h-v {
    color: rgba(243, 239, 228, 0.84);
  }

  .insp-code {
    margin: 0;
    padding: 0.85rem 0.9rem;
    background: rgba(0, 0, 0, 0.35);
    border: 1px solid rgba(243, 239, 228, 0.12);
    overflow: auto;
    max-height: 330px;
    flex: 1;
  }

  .insp-code code {
    font-family: var(--mono);
    font-size: 0.7rem;
    line-height: 1.55;
    color: rgba(243, 239, 228, 0.86);
    white-space: pre;
  }

  @media (max-width: 980px) {
    .sim-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 580px) {
    .chk-body {
      grid-template-columns: 1fr;
    }

    .qr-frame {
      max-width: 190px;
    }

    .chk-right-meta {
      align-items: flex-start;
    }
  }
</style>
