#!/usr/bin/env bash
# Runs the explorer frontend on the Mac in dev mode (hot reload) on http://localhost:3000,
# reading data from the deployed devnet API. No Docker needed: for design work only.
# Settings come from envs/frontend.design.env.
set -eo pipefail
cd "$(dirname "$0")/../frontend"

cp ../local/envs/frontend.design.env .env.local

rm -rf ./public/assets/configs ./public/assets/multichain ./public/assets/envs.js
npx dotenv -e .env.local -- bash -c './deploy/scripts/download_assets.sh ./public/assets/configs'
# logos and icons come from this repo's local/branding (the deployed devnet may still serve older files)
cp ../local/branding/roxchain-logo.svg ./public/assets/configs/network_logo.svg
cp ../local/branding/roxchain-logo-dark.svg ./public/assets/configs/network_logo_dark.svg
cp ../local/branding/roxchain-icon.svg ./public/assets/configs/network_icon.svg
cp ../local/branding/roxchain-icon-dark.svg ./public/assets/configs/network_icon_dark.svg
source ./deploy/scripts/build_sprite.sh
npx dotenv -v NEXT_PUBLIC_ICON_SPRITE_HASH="${NEXT_PUBLIC_ICON_SPRITE_HASH}" -e .env.local -- \
  bash -c './deploy/scripts/make_envs_script.sh && next dev --turbopack -p 3000'
