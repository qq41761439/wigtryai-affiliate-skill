#!/usr/bin/env bash
# WigTryAI public API zero-dependency read-only smoke check.
# Uses bash + curl + standard utilities only. No API key, no jq, GET only.
set -u

BASE="https://wigtryai.com"
UA="WigTryAI-Curl-Quickstart/1.0"
MAX_PREVIEW_BYTES=160
TOTAL=0
FAILED=0
BODY_FILE=""

cleanup() {
  if [ -n "$BODY_FILE" ]; then
    rm -f "$BODY_FILE"
  fi
}
trap cleanup 0 1 2 15

for cmd in curl mktemp head tr; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    printf 'Missing required command: %s\n' "$cmd" >&2
    exit 2
  fi
done

BODY_FILE="$(mktemp "${TMPDIR:-/tmp}/wigtryai-curl-quickstart.XXXXXX")" || {
  printf 'Could not create temporary file.\n' >&2
  exit 2
}

probe() {
  label="$1"
  url="$2"
  TOTAL=$((TOTAL + 1))
  : > "$BODY_FILE"

  http_code="$(curl --request GET --proto '=https' --proto-redir '=https' --location --max-redirs 3 --connect-timeout 10 --max-time 20 --silent --show-error --user-agent "$UA" --output "$BODY_FILE" --write-out '%{http_code}' "$url")"
  curl_rc=$?

  printf '\n[%s/4] %s\n' "$TOTAL" "$label"
  printf 'GET %s\n' "$url"

  if [ "$curl_rc" -ne 0 ]; then
    FAILED=$((FAILED + 1))
    printf 'HTTP status: none (curl exit %s)\n' "$curl_rc"
    printf 'Preview: (no HTTP response)\n'
    printf 'Result: FAIL\n'
    return 0
  fi

  printf 'HTTP status: %s\n' "$http_code"

  preview="$(LC_ALL=C head -c "$MAX_PREVIEW_BYTES" "$BODY_FILE" | LC_ALL=C tr -c '[:print:]' ' ')"
  if [ -z "$preview" ]; then
    printf 'Preview (first %s bytes): (empty body)\n' "$MAX_PREVIEW_BYTES"
  else
    printf 'Preview (first %s bytes; non-printable bytes shown as spaces):\n' "$MAX_PREVIEW_BYTES"
    printf '%s\n' "$preview"
  fi

  case "$http_code" in
    2??)
      printf 'Result: PASS\n'
      ;;
    *)
      FAILED=$((FAILED + 1))
      printf 'Result: FAIL (expected HTTP 2xx)\n'
      ;;
  esac
  return 0
}

printf 'WigTryAI public endpoint smoke check\n'
printf 'Read-only, GET only, zero API key, zero jq dependency.\n'

probe 'Public affiliate program terms' "$BASE/api/v1/affiliate/program"
probe 'Public blog campaigns' "$BASE/api/v1/affiliate/campaigns?channel=blog"
probe 'Public style search sample (q=bob)' "$BASE/api/v1/styles?q=bob&limit=3"
probe 'MCP OAuth protected-resource metadata' "$BASE/.well-known/oauth-protected-resource/api/mcp"

printf '\nSummary: %s probes, %s passed, %s failed\n' "$TOTAL" "$((TOTAL - FAILED))" "$FAILED"

if [ "$FAILED" -ne 0 ]; then
  exit 1
fi
exit 0
