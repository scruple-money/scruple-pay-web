<script>
  let ticks = $derived(Array.from({ length: 120 }, (_, i) => i));
</script>

<div class="seal" aria-hidden="true">
  <svg viewBox="0 0 600 600" role="presentation">
    <defs>
      <path id="pay-ring-path" d="M 300,300 m -250,0 a 250,250 0 1,1 500,0 a 250,250 0 1,1 -500,0" />
    </defs>

    <circle cx="300" cy="300" r="286" fill="var(--paper-hi)" stroke="var(--ink)" stroke-width="1.2" />
    <circle cx="300" cy="300" r="278" fill="none" stroke="var(--ink)" stroke-width="0.6" stroke-opacity="0.5" />
    <circle cx="300" cy="300" r="212" fill="none" stroke="var(--ink)" stroke-width="0.9" stroke-opacity="0.8" />
    <circle cx="300" cy="300" r="204" fill="none" stroke="var(--rust)" stroke-width="0.9" stroke-opacity="0.75" />

    <g class="ticks">
      {#each ticks as i}
        <line
          x1="300"
          y1={i % 5 === 0 ? 60 : 66}
          x2="300"
          y2={i % 5 === 0 ? 74 : 71}
          transform="rotate({i * 3} 300 300)"
          stroke="var(--ink)"
          stroke-width={i % 5 === 0 ? 1.1 : 0.5}
          stroke-opacity={i % 5 === 0 ? 0.9 : 0.55}
        />
      {/each}
    </g>

    <text class="ring-text">
      <textPath href="#pay-ring-path" startOffset="2%">
        SCRUPLEPAY · ZERO FEES · INSTANT CHECKOUT · NO MIDDLEMEN ·
      </textPath>
    </text>

    <line x1="300" y1="120" x2="300" y2="140" stroke="var(--rust)" stroke-width="1" />
    <text x="300" y="160" text-anchor="middle" class="small-caps">PAY.SCRUPLE.MONEY</text>

    <g transform="translate(182, 182) scale(0.921875)">
      <circle cx="128" cy="128" r="128" fill="#78A47B" />
      <path d="M114.28 200.00Q96.23 200.00 85.64 195.88Q75.04 191.76 70.33 185.29Q65.63 178.81 65.63 171.36Q65.63 162.92 71.02 158.11Q76.42 153.31 85.64 153.31Q86.81 168.02 93.78 177.73Q100.74 187.44 114.87 187.44Q126.05 187.44 133.31 180.48Q140.57 173.51 144.30 161.45Q148.02 149.38 148.42 133.69L102.31 133.69L102.31 121.92L148.42 121.92Q147.83 96.22 141.35 82.39Q134.88 68.56 118.99 68.56Q109.57 68.56 104.08 72.97Q98.58 77.38 96.23 83.96Q93.88 90.53 93.88 97.20Q82.69 97.20 75.83 93.57Q68.96 89.94 68.96 81.31Q68.96 75.03 73.77 69.24Q78.57 63.46 89.17 59.73Q99.76 56.00 117.22 56.00Q139.19 56.00 153.42 64.53Q167.64 73.07 174.51 88.37Q181.37 103.67 181.37 124.27Q181.37 147.81 173.43 164.78Q165.48 181.75 150.48 190.88Q135.47 200.00 114.28 200.00Z" fill="#FFFFFF" />
    </g>

    <line x1="300" y1="438" x2="300" y2="454" stroke="var(--rust)" stroke-width="1" />
    <text x="300" y="472" text-anchor="middle" class="small-caps">0% FEES · INSTANT · DIRECT</text>

    <g stroke="var(--ink)" stroke-opacity="0.22" stroke-width="0.7">
      <line x1="300" y1="16" x2="300" y2="44" />
      <line x1="300" y1="556" x2="300" y2="584" />
      <line x1="16" y1="300" x2="44" y2="300" />
      <line x1="556" y1="300" x2="584" y2="300" />
    </g>
  </svg>
</div>

<style>
  .seal {
    width: 100%;
    filter: drop-shadow(0 18px 40px rgba(23, 20, 13, 0.08));
  }

  svg {
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .ticks {
    transform-origin: 300px 300px;
    animation: spin 180s linear infinite;
  }

  .ring-text {
    font-family: var(--mono);
    font-size: 12.2px;
    font-weight: 500;
    letter-spacing: 0.31em;
    fill: var(--ink);
  }

  .small-caps {
    font-family: var(--mono);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.2em;
    fill: var(--rust);
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ticks {
      animation: none;
    }
  }
</style>
