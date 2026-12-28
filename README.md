# RoxChain Explorer

Block explorer for the RoxChain network, based on **Blockscout**.

## What's in this repo

| Folder | Upstream | Version | Commit | Licence |
|---|---|---|---|---|
| `backend/` | [blockscout/blockscout](https://github.com/blockscout/blockscout) (indexer + API, Elixir) | `v10.2.6` (15 Apr 2026) | `90f7dd8e9348123b74dfd23f69ab7da76191a820` | GPL-3.0 |
| `frontend/` | [blockscout/frontend](https://github.com/blockscout/frontend) (UI, Next.js) | `v2.7.2` (6 Apr 2026) | `446c409eeb54274aab90ff371a705f9699cd84ef` | GPL-3.0 |

Both folders are copied unchanged from those tags, without their git history.

## Why these versions

These are the **last GPL-3.0 releases**. Later versions use the "Blockscout Software Licence":
- backend from `v11.0.0`, 22 Apr 2026;
- frontend from `v2.7.3`, 21 Apr 2026.

That licence requires a "Powered by Blockscout" footer, can be changed or revoked by Blockscout at any time, and needs a commercial licence for paid use. **Don't merge or copy code from newer upstream versions into this repo.**

Other consequences:
- **No public Docker images for these versions.** Since v10, Blockscout publishes its images to a private registry, so we build ours from these folders: `backend/docker/Dockerfile` and `frontend/Dockerfile`.
- **No upstream fixes after these versions** that we can use. We patch the code ourselves.
- **GPL-3.0 obligations:** keep the licence files and notices, and mark files we modify. If we ever *distribute* the explorer (for example, give it to a client to run), we must provide its source under GPL-3.0. Running it ourselves as a website doesn't trigger this.
- **Optional microservices** (stats, smart-contract-verifier, sig-provider, visualizer, from [blockscout/blockscout-rs](https://github.com/blockscout/blockscout-rs)): MIT until 28 Apr 2026, the new licence after. If we add them, use releases from before that date.

## Changes from upstream

- **Backend:**
  - Code for other chains removed (Optimism, Arbitrum, Celo, zkSync, Filecoin, and so on); only the default chain type remains.
  - Shows RoxChain's fixed transaction fee and who paid it (see [Transaction fees](#transaction-fees)).
- **Frontend:**
  - The transaction page shows the fee payer next to the fee.
  - RoxChain branding: logo, favicons, colours, footer, titles. "Blockscout" removed from the UI.
  - Removed: all ads and sponsored banners, the page-view tracking call to Blockscout, the API docs page, the contract verification pages, the "Other" menu and the "Add network" button.
  - Sidebar groups are listed in place (heading + links) instead of fly-out menus.
  - Unit names come from settings (`bitrox` / `Gbitrox` instead of wei / Gwei).
  - New settings: `NEXT_PUBLIC_HOMEPAGE_HERO_TITLE`, `NEXT_PUBLIC_NETWORK_TESTNET_LABEL`, `NEXT_PUBLIC_NETWORK_BLOCK_PERIOD_SECONDS`, `NEXT_PUBLIC_NETWORK_CURRENCY_FIXED_USD_PRICE` (fixed coin price, `1` = 1 ROX is 1 USD; fees are shown in USD with it), the home page stat `avg_tx_fee` in `NEXT_PUBLIC_HOMEPAGE_STATS`, and `NEXT_PUBLIC_NAVIGATION_HIDDEN_PAGES` (pages left out of the menus).
  - RoxChain design (see [Design](#design)): colours, fonts and the home page banner are part of the theme, not of the env files.
  - No side menu: one header with the logo, the search and the settings (`NEXT_PUBLIC_NAVIGATION_LAYOUT=horizontal`).
  - Home page: live block feed (a new row every block) and live latest transactions, both scrollable lists that render only the rows in view; live "Total blocks" counter, block time and transaction fee tiles; a daily transactions bar chart whose last bar is today, counted live; a transaction types donut chart of today's transactions. Nothing needs a page reload.
  - Settings menu: only the Light and Dark themes; the address settings are removed.
  - Address page: one page instead of tabs. At the top three boxes (overview with a token picker, a sent/received donut chart, the balance chart), then the former tabs as stacked sections, each with its own paging. Transactions show on one line what moved (ROX or a token), how much, and IN or OUT. The token picker filters the token transfers. The separate list of balance changes is left out.
  - Transaction page: one page instead of tabs. A summary (the amount that moved, from whom to whom, with full addresses), three boxes (status, fee, gas units), then the token transfers if there are any, the full list of details, and the other former tabs as sections. Internal transactions, logs and the raw trace are shown only for a transaction that involves a contract. Dollar amounts are shown in full.
  - Mobile header: the full RoxChain logo instead of the square icon.
  - Footer: "RoxChain is a product of" with the Rox Custody logo.
  - Hidden for now, through settings: the validator of each block (`"miner"` in `NEXT_PUBLIC_VIEWS_BLOCK_HIDDEN_FIELDS`), the Top accounts page (`NEXT_PUBLIC_VIEWS_ADDRESS_HIDDEN_VIEWS`), the "Wallet addresses" and "Total transactions" tiles (left out of `NEXT_PUBLIC_HOMEPAGE_STATS`), and every page link of the menus (`NEXT_PUBLIC_NAVIGATION_HIDDEN_PAGES`; the pages still open by their address). Change those values to show them again.
  - **A deployment only gets all of this with the matching settings**: compare its frontend settings with `deploy/devnet/frontend.env`. In particular, remove `NEXT_PUBLIC_COLOR_THEME_OVERRIDES` and `NEXT_PUBLIC_HOMEPAGE_HERO_BANNER_CONFIG` (they replace the theme's colours and banner), and serve the new logo files from `local/branding/`.

## Design

The RoxChain look is defined in `frontend/toolkit/theme/`:

- `foundations/colors.ts`: the RoxChain blue scale (`#386ADE` main blue, `#103070` navy, same as roxchain.io), cool grey neutrals and the dark background.
- Light mode: a softly tinted page (`bg.canvas`) with white panels (`bg.card`) on top; dark mode uses one background.
- `foundations/typography.ts`: Space Grotesk for headings, Inter for text.
- `foundations/semanticTokens.ts` and `recipes/`: tables, links, navigation.

The logo in `local/branding/roxchain-logo.svg` (and `-dark`) is the official RoxChain lockup; the square icon is used on mobile and for the favicon.

To work on the design without Docker, run `local/run-frontend-design.sh`: the frontend runs on http://localhost:3000 with hot reload and reads data from a deployed explorer API, currently the main network (settings in `local/envs/frontend.design.env`).

## Running locally

`local/` runs the explorer against the RoxChain devnet RPC (`https://ro-dev.roxchain.io`):

```sh
cd local
cp .env.example .env                         # then set POSTGRES_PASSWORD and SECRET_KEY_BASE (not committed)
docker compose -p roxchain-explorer up -d   # Postgres, backend, nginx proxy on http://localhost:8088
./run-frontend-dev.sh                        # frontend in dev mode (hot reload) on the Mac
```

Settings are in `local/envs/backend.env` and `local/envs/frontend.env`, logos in `local/branding/`. Secrets live only in `local/.env`, which is not committed.

Notes:
- In `frontend.env`, values containing `#` (colours) must be in single quotes, or they are cut at the `#`.
- The proxy forwards `/rpc` to the devnet RPC, because the RPC node rejects browser calls from other origins (CORS). In production, allow the explorer's domain in the RPC nodes' CORS settings or keep the proxy.
- Always point the backend at the history/RPC nodes, never at pruned validators.
- The devnet RPC accepts at most 20 requests per JSON-RPC batch and has TRACE disabled, so `backend.env` lowers the indexer batch sizes and sets `FETCH_REWARDS_WAY=manual`. Without these, block fetches fail and leave gaps in the indexed chain.

## Transaction fees

Gas is free on RoxChain (gas price 0). The chain charges a **fixed fee for every transaction** instead, from the genesis block on, set in the genesis `config` of the RoxChain Besu node (`roxchain-besu`, `"roxFixedFee"`, see its `ROXCHAIN.md`). The chain takes it from a **fee-payer** account and credits it to a **treasury** account; senders need no ROX. Both balances really change on-chain.

Besu reports it in each receipt as `roxFee` (wei), `roxFeePayer` and `roxFeeTreasury`. The explorer stores the fee and the fee payer in `transactions.rox_fee` and `rox_fee_payer_hash`, shows `rox_fee` as the transaction fee with the fee payer next to it, and refreshes the fee payer's and the treasury's balances in every block where they change. A chain without the rule shows the normal `gas used × gas price`.

When the chain is restarted from genesis, reset the explorer's database too (it holds the old chain's blocks).
## Devnet deployment

`https://devnet.explorer.roxchain.io` runs on the sandbox host from `deploy/devnet/` (not from `local/`). Every push to `main` deploys it with `.github/workflows/devnet-workflow.yaml`: the images are built on GitHub, loaded on the host, and `docker compose up -d` is run in `deploy/devnet/`.

- Settings: `deploy/devnet/backend.env` and `deploy/devnet/frontend.env`. Change them here and push; don't edit them on the host, or `git pull` on the host fails and blocks the next deploy.
- Secrets: `deploy/devnet/.env` on the host only (see `.env.example`).
- The host's nginx (not in this repo) routes the domain to the containers; see the comment at the top of `deploy/devnet/docker-compose.yml`.
