#!/bin/sh
# The CircleCI artifact viewer serves html/ under a path prefix. Rewrite
# root-relative links and redirect targets, and use explicit index.html
# paths so previews also work in viewers without directory indexes.
# `sed -i.bak -E` behaves the same with GNU and BSD sed.
#
# Usage: sh scripts/circleci-preview.sh "/output/job/$JOB_ID/artifacts/$NODE/html"
set -e
PREFIX="$1"
if [ -z "$PREFIX" ]; then
  echo "Usage: $0 <artifact-base-path>" >&2
  exit 1
fi
find html -name '*.html' -exec sed -i.bak -E \
  -e 's@((href="|content="0;url=)[^":]*/)(["#])@\1index.html\3@g' \
  -e "s@((href|src)=\"|content=\"0;url=)/([^/])@\1$PREFIX/\3@g" \
  -e "s@url\(\"/([^/])@url(\"$PREFIX/\1@g" \
  {} +
find html -name '*.html.bak' -delete
echo "https://output.circle-artifacts.com${PREFIX}/index.html"
