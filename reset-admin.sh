#!/usr/bin/env bash
# Resets the live admin login in the Turso database. Run from Git Bash: bash reset-admin.sh
set -e
cd "$(dirname "$0")"

read -r -p "Turso database URL: " TURSO_DATABASE_URL
read -r -s -p "Turso auth token: " TURSO_AUTH_TOKEN
echo
read -r -p "Admin email: " ADMIN_EMAIL

ADMIN_USERNAME="${ADMIN_USERNAME:-yashwanth_admin}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-Yashwanth@Gold2026!}"
ADMIN_NAME="${ADMIN_NAME:-Yashwanth Dry Fruits and Spices}"

TURSO_DATABASE_URL="$TURSO_DATABASE_URL" \
TURSO_AUTH_TOKEN="$TURSO_AUTH_TOKEN" \
ADMIN_EMAIL="$ADMIN_EMAIL" \
ADMIN_USERNAME="$ADMIN_USERNAME" \
ADMIN_PASSWORD="$ADMIN_PASSWORD" \
ADMIN_NAME="$ADMIN_NAME" \
npx tsx db/reset-admin.ts
