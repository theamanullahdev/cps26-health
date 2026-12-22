#!/usr/bin/env bash
# Run the whole demo on this laptop with no internet: a local Solana validator with the Behest program,
# an embedded Postgres, and a stand-in for the language model. Phones on the laptop's hotspot can join.
#
#   bash scripts/offline.sh          start (first run seeds the chain and builds; needs internet once for the build)
#   bash scripts/offline.sh stop     stop the validator and the web server
#   bash scripts/offline.sh reset    stop and wipe the local ledger and database
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"
PORT="${PORT:-3200}"
RPC="http://127.0.0.1:8899"
PROGRAM_ID="DfQJQ6ujUTkeexwW872phetVZMGxWeTDJ3seSaTWVQ8Z"
mkdir -p .offline

stop() {
  # Each piece runs in its own process group, so this also stops the server npx started.
  for f in web validator; do [ -f ".offline/$f.pid" ] && kill -- "-$(cat ".offline/$f.pid")" 2>/dev/null || true; done
  rm -f .offline/web.pid .offline/validator.pid
}
case "${1:-start}" in
  stop) stop; echo "stopped"; exit 0 ;;
  reset) stop; sleep 1; rm -rf .offline/ledger .offline/pgdata .offline/seeded; echo "wiped"; exit 0 ;;
esac

export OFFLINE=1 SOLANA_RPC="$RPC" SOLANA_RPC_FALLBACK="$RPC" OFFLINE_DB_DIR="$PWD/.offline/pgdata" NEXT_DIST_DIR=".next-offline"
rpc_up() { curl -s -m 2 "$RPC" -H 'content-type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}' | grep -q '"ok"'; }

# 1. Local chain. The ledger persists across restarts, but it grows by about 1 GB an hour while running,
#    so a stopped ledger over 500 MB is wiped and seeded fresh (about 20 seconds).
if ! rpc_up && [ -d .offline/ledger ] && [ "$(du -sm .offline/ledger | cut -f1)" -gt 500 ]; then
  echo "local ledger is large, starting fresh"; rm -rf .offline/ledger .offline/pgdata .offline/seeded
fi
if ! rpc_up; then
  echo "starting local Solana validator…"
  setsid nohup solana-test-validator --ledger .offline/ledger --bpf-program "$PROGRAM_ID" program/target/deploy/behest.so \
    --rpc-port 8899 --quiet > .offline/validator.log 2>&1 &
  echo $! > .offline/validator.pid
  for _ in $(seq 60); do rpc_up && break; sleep 1; done
  rpc_up || { echo "validator did not start, see .offline/validator.log"; exit 1; }
fi

# 2. Seed once: fund the admin and relayer, then the same idempotent seed scripts the devnet uses.
if [ ! -f .offline/seeded ]; then
  RELAYER=$(node --env-file=.env.local -e 'const {Keypair}=require("@solana/web3.js");const bs58=require("@coral-xyz/anchor").utils.bytes.bs58;console.log(Keypair.fromSecretKey(bs58.decode(process.env.RELAYER_SECRET)).publicKey.toBase58())')
  solana airdrop 500 --url "$RPC" > /dev/null
  solana airdrop 100 "$RELAYER" --url "$RPC" > /dev/null
  node --env-file=.env.local --experimental-strip-types scripts/seed-chain.ts
  node --env-file=.env.local --experimental-strip-types scripts/seed-db.ts
  touch .offline/seeded
fi

# 3. Build once, into its own folder (fonts download at build time, so build while online).
if [ ! -f .next-offline/BUILD_ID ] || [ "${REBUILD:-}" = 1 ]; then
  echo "building the offline bundle…"
  npx next build
fi

# 4. Serve on every interface so phones on the hotspot can reach it.
if ! curl -s -m 2 -o /dev/null "http://127.0.0.1:$PORT"; then
  setsid nohup npx next start -H 0.0.0.0 -p "$PORT" > .offline/web.log 2>&1 &
  echo $! > .offline/web.pid
  for _ in $(seq 30); do curl -s -m 2 -o /dev/null "http://127.0.0.1:$PORT" && break; sleep 1; done
fi

LAN=$(hostname -I 2>/dev/null | tr ' ' '\n' | grep -E '^(192\.168|10\.|172\.)' | head -1 || true)
echo
echo "Behest offline is running."
echo "  this laptop:   http://localhost:$PORT"
[ -n "$LAN" ] && echo "  phones (same Wi-Fi or hotspot):   http://$LAN:$PORT/try    board: http://$LAN:$PORT/live"
echo "  stop:  bash scripts/offline.sh stop"
