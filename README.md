# scruple-pay-web (`pay.scruple.money`)

Dedicated microsite and documentation portal for **ScruplePay** — the open-source, self-hosted payment processor and hosted checkout server for **Scruple (`XSL` / `℈`)**, with **SIP-0002 post-quantum ecash (`scruple-mint`)** as the default payment rail alongside on-chain XSL.

Built with **Svelte 5 + SvelteKit** (`@sveltejs/adapter-static`), prerendered to a fully static site matching the editorial branding and self-hosted typography of [`scruple-web`](../scruple-web).

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Product showcase, interactive Hosted Checkout + SSE/Webhook simulator, wallet custody comparison, REST/Webhook/MCP code workbench, security architecture anatomy, and Docker quickstart |
| `/docs/` | Complete operator & developer documentation with sticky reading-progress table of contents and print styles |
| `/api/` | Filterable REST API, Admin Auth/2FA, Wallet, Native MCP Server (`/mcp`), and canonical error code reference |
| `/architecture/` | System & security architecture specification (also downloadable at `/architecture.md`) |

## Commands

```bash
npm install      # install dependencies
npm run dev      # local Vite dev server
npm run check    # svelte-check diagnostics
npm run build    # prerender static site into build/
npm run preview  # preview production static build
npm run og       # regenerate static/og-image.png (requires chromium)
```
