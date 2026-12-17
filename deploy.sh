#!/usr/bin/env bash
#
# Ship Topo Shoe Finder to the MGG droplet (PM2 "toposhoefinder", port 3001, /var/www/toposhoefinder).
#
#   ./deploy.sh --dry-run    drift check + show what would change; touches nothing
#   ./deploy.sh              drift check, build, ship, swap, restart, verify
#   ./deploy.sh --first      first run with this script (no DEPLOYED_SHA yet): ships after you've
#                            read the --dry-run output
#   ./deploy.sh --force      override a refused drift check (look first!)
#   ./deploy.sh --no-build   ship the .next already built here
#   ./deploy.sh --rollback   swap the previous release back in and restart
#
# WHAT SHIPS: the self-contained `output: 'standalone'` bundle (server.js + traced node_modules)
# plus .next/static and public/. No source, no npm install on the droplet (next build OOMs it,
# and a server-side install would pull whatever the lockfile resolves there). PM2 runs
# $REMOTE/server.js with PORT=3001 from its saved env.
#
# HOW: rsync into $REMOTE.incoming, then mv $REMOTE -> $REMOTE.prev, incoming -> $REMOTE, restart.
# The old release stays in $REMOTE.prev for --rollback.
#
# WHY A DRIFT CHECK: on 2026-08-14 a raw scp clobbered cards-landing because nobody looked at the
# server copy first. Before anything is written:
#   1. Lineage: the droplet records the SHA it was deployed from (DEPLOYED_SHA). If that is not an
#      ancestor of HEAD, someone deployed from elsewhere -> refuse.
#   2. Build: the droplet records the BUILD_ID this script shipped (DEPLOYED_BUILD_ID). If the
#      live .next/BUILD_ID differs, a build was shipped some other way -> refuse.
#   3. Release: every shipped file's sha256 is in MANIFEST.sha256. Any file changed, removed or
#      added on the server since -> refuse, and list it. (Next's runtime ISR/route caches excluded.)
#   4. Contents: public/ on the droplet is compared (checksums) with that SHA's copy.
#
# Never shipped or touched: .env* (carried over from the live release if present).
set -euo pipefail

HOST=root@167.172.119.28
APP=toposhoefinder
REMOTE=/var/www/toposhoefinder
SITE=https://toposhoefinder.mikegrowsgreens.com
LOCAL="$(cd "$(dirname "$0")" && pwd)"
SSH=(ssh -o BatchMode=yes "$HOST")
RSH="ssh -o BatchMode=yes"

FORCE=0 FIRST=0 DRY=0 BUILD=1 ROLLBACK=0
for a in "$@"; do
  case "$a" in
    --force) FORCE=1 ;;
    --first) FIRST=1 ;;
    --dry-run) DRY=1 ;;
    --no-build) BUILD=0 ;;
    --rollback) ROLLBACK=1 ;;
    *) echo "unknown flag: $a" >&2; exit 2 ;;
  esac
done

verify() {
  echo "==> verify"
  local code=000
  for _ in 1 2 3 4 5 6; do
    sleep 3
    code=$(curl -s -o /dev/null -w '%{http_code}' -m 15 "$SITE/finder" || true)
    [ "$code" = 200 ] && break
  done
  echo "    $SITE/finder -> $code"
  local root
  root=$(curl -s -o /dev/null -w '%{http_code}' -m 15 "$SITE/" || true)
  echo "    $SITE/ -> $root (expect 307 to /finder)"
  if [ "$code" != 200 ] || [ "$root" != 307 ]; then
    echo "FAILED: site not answering as expected. ./deploy.sh --rollback restores the previous release." >&2
    "${SSH[@]}" "pm2 logs $APP --lines 30 --nostream" || true
    exit 1
  fi
}

rollback() {
  echo "==> rolling back to $REMOTE.prev"
  "${SSH[@]}" "set -e; test -d $REMOTE.prev; rm -rf $REMOTE.failed; if [ -d $REMOTE ]; then mv $REMOTE $REMOTE.failed; fi; mv $REMOTE.prev $REMOTE; pm2 restart $APP --update-env >/dev/null; pm2 save >/dev/null"
}

if [ "$ROLLBACK" = 1 ]; then
  rollback
  verify
  echo "==> rolled back (bad release kept in $REMOTE.failed)"
  exit 0
fi

cd "$LOCAL"
SHA=$(git rev-parse HEAD)
if [ -n "$(git status --porcelain)" ]; then
  echo "REFUSING: uncommitted changes. Deploy a commit, not a working tree." >&2
  exit 1
fi
git fetch -q origin main || true
if [ "$(git rev-parse origin/main 2>/dev/null || true)" != "$SHA" ]; then
  echo "WARNING: HEAD ($SHA) is not origin/main. Fine for a hotfix branch; otherwise pull first."
fi

STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT

# --- Drift check -------------------------------------------------------------
DEPLOYED=$("${SSH[@]}" "cat $REMOTE/DEPLOYED_SHA 2>/dev/null || true")
if [ -n "$DEPLOYED" ]; then
  echo "==> droplet is on ${DEPLOYED:0:7}; shipping ${SHA:0:7}"
  if ! git cat-file -e "$DEPLOYED^{commit}" 2>/dev/null; then
    echo "REFUSING: the droplet's DEPLOYED_SHA $DEPLOYED is not in this repo. git fetch, or look at the server." >&2
    [ "$FORCE" = 1 ] || exit 1
  elif ! git merge-base --is-ancestor "$DEPLOYED" HEAD; then
    echo "REFUSING: $DEPLOYED is not an ancestor of $SHA (deployed from elsewhere, or a divergent branch)." >&2
    [ "$FORCE" = 1 ] || exit 1
  fi
  BUILDS=$("${SSH[@]}" "cat $REMOTE/DEPLOYED_BUILD_ID $REMOTE/.next/BUILD_ID 2>/dev/null | tr '\n' ' '")
  read -r REC LIVE <<<"$BUILDS"
  if [ "${REC:-}" != "${LIVE:-x}" ]; then
    echo "REFUSING: live BUILD_ID (${LIVE:-none}) is not the one this script shipped (${REC:-none})." >&2
    [ "$FORCE" = 1 ] || exit 1
  fi
  if ! MAN=$("${SSH[@]}" "cd $REMOTE && if [ ! -f MANIFEST.sha256 ]; then echo 'no MANIFEST.sha256 on the server'; else sha256sum --quiet -c MANIFEST.sha256 2>&1; find . -type f ! -name 'DEPLOYED_*' ! -name MANIFEST.sha256 ! -name '.env*' ! -path './.next/server/route-cache/*' ! -path './.next/cache/*' | sort | diff - <(cut -c67- MANIFEST.sha256 | sort) | grep '^<'; fi || true"); then
    MAN="(manifest check failed to run)"
  fi
  if [ -n "$MAN" ]; then
    echo "Release files changed on the server since ${DEPLOYED:0:7} (< = added there):"
    printf '%s\n' "$MAN" | head -40 | sed 's/^/    /'
    [ "$FORCE" = 1 ] || { echo "REFUSING: look at them first; --force overrides." >&2; exit 1; }
  else
    echo "==> release files match MANIFEST.sha256"
  fi
  BASE=$DEPLOYED
else
  echo "==> no DEPLOYED_SHA on the droplet (first deploy with this script)"
  [ "$FIRST" = 1 ] || [ "$DRY" = 1 ] || {
    echo "REFUSING: run ./deploy.sh --dry-run, read what it prints, then ./deploy.sh --first." >&2
    exit 1
  }
  BASE=$SHA
fi

# public/ on the server vs BASE's copy. -c checksums, -n changes nothing.
mkdir -p "$STAGE/base"
git archive "$BASE" public | tar -x -C "$STAGE/base"
# rsync on its own line: a failed comparison must stop the deploy, never read as "no drift".
if ! RAW=$(rsync -rcn --delete --itemize-changes --exclude '._*' -e "$RSH" "$STAGE/base/public/" "$HOST:$REMOTE/public/"); then
  echo "REFUSING: the drift check itself failed (ssh/rsync). Nothing was changed." >&2
  exit 1
fi
DRIFT=$(printf '%s\n' "$RAW" | grep -E '^([<>c.][fL]|\*deleting)' | grep -v '^\.[fL] ' || true)
if [ -n "$DRIFT" ]; then
  echo "Server public/ files that differ from ${BASE:0:7}:"
  printf '%s\n' "$DRIFT" | sed 's/^/    /'
  if [ "$BASE" = "$SHA" ]; then
    echo "    (first deploy: these are what this deploy changes, plus anything edited on the server. Read them.)"
  elif [ "$FORCE" != 1 ]; then
    echo "REFUSING: someone changed public/ on the server since ${BASE:0:7}. Port anything worth keeping" >&2
    echo "into git, then re-run with --force." >&2
    exit 1
  fi
else
  echo "==> no drift: server public/ matches ${BASE:0:7}"
fi
echo "==> live release top level (replaced wholesale; kept as $REMOTE.prev):"
"${SSH[@]}" "ls -A $REMOTE" | tr '\n' ' ' | sed 's/^/    /'; echo

if [ "$DRY" = 1 ]; then
  echo "==> dry run: nothing built, shipped or restarted."
  exit 0
fi

# --- Build (local) -----------------------------------------------------------
if [ "$BUILD" = 1 ]; then
  echo "==> building locally"
  npm ci --no-audit --no-fund
  npm run typecheck   # next.config ignores type errors at build time; gate them here
  npm run lint
  npm run build
  echo "$SHA" >.next/BUILT_FROM_SHA
fi
[ -f .next/BUILD_ID ] && [ -f .next/standalone/server.js ] || { echo "no standalone build — build first" >&2; exit 1; }
[ "$(cat .next/BUILT_FROM_SHA 2>/dev/null)" = "$SHA" ] || { echo "REFUSING: .next was not built from HEAD by this script — drop --no-build" >&2; exit 1; }
BUILD_ID=$(cat .next/BUILD_ID)

# --- Stage -------------------------------------------------------------------
mkdir -p "$STAGE/rel/.next"
cp -R .next/standalone/. "$STAGE/rel/"
cp -R .next/static "$STAGE/rel/.next/static"
git archive HEAD public | tar -x -C "$STAGE/rel"
rm -f "$STAGE/rel/.next/BUILT_FROM_SHA"
if [ -n "$(find "$STAGE/rel" -name '.env*' -print -quit)" ]; then
  echo "REFUSING: a .env file ended up in the release bundle." >&2; exit 1
fi
(cd "$STAGE/rel" && find . -type f -print0 | sort -z | xargs -0 shasum -a 256 >../MANIFEST.sha256 && mv ../MANIFEST.sha256 MANIFEST.sha256)
echo "$SHA" >"$STAGE/rel/DEPLOYED_SHA"
echo "$BUILD_ID" >"$STAGE/rel/DEPLOYED_BUILD_ID"

# --- Ship + swap -------------------------------------------------------------
echo "==> uploading release ${SHA:0:7} (BUILD_ID $BUILD_ID) to $REMOTE.incoming"
rsync -az --delete --no-owner --no-group -e "$RSH" "$STAGE/rel/" "$HOST:$REMOTE.incoming/"

echo "==> swapping releases + restarting pm2 $APP"
# If anything after the first mv fails, put the old release back and restart it.
"${SSH[@]}" "set -e
  for f in $REMOTE/.env $REMOTE/.env.*; do [ -e \"\$f\" ] && cp -p \"\$f\" $REMOTE.incoming/ || true; done
  rm -rf $REMOTE.prev
  mv $REMOTE $REMOTE.prev
  trap 'echo SWAP FAILED, restoring previous release >&2; rm -rf $REMOTE.failed; [ -d $REMOTE ] && mv $REMOTE $REMOTE.failed; mv $REMOTE.prev $REMOTE; pm2 restart $APP --update-env >/dev/null' ERR
  mv $REMOTE.incoming $REMOTE
  pm2 restart $APP --update-env >/dev/null
  trap - ERR
  pm2 save >/dev/null"

if ! (verify); then
  echo "==> verify failed: auto-rollback" >&2
  rollback
  verify
  echo "FAILED: new release did not come up; previous release restored (bad one in $REMOTE.failed)." >&2
  exit 1
fi
REMOTE_ID=$("${SSH[@]}" "cat $REMOTE/.next/BUILD_ID")
[ "$BUILD_ID" = "$REMOTE_ID" ] || { echo "FAILED: BUILD_ID mismatch ($BUILD_ID local, $REMOTE_ID droplet)" >&2; exit 1; }
echo "    BUILD_ID parity: $BUILD_ID"
echo "==> deployed ${SHA:0:7} (previous release in $REMOTE.prev; ./deploy.sh --rollback to restore)"
