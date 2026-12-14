#!/usr/bin/env bash
# Downloads the MediaPipe web library and the face model into web/lib and web/models.
set -euo pipefail
VERSION=0.10.14
cd "$(dirname "$0")/.."

tmp=$(mktemp -d)
(cd "$tmp" && npm pack "@mediapipe/tasks-vision@${VERSION}" >/dev/null && tar xzf "mediapipe-tasks-vision-${VERSION}.tgz")

mkdir -p web/lib/wasm web/models
cp "$tmp/package/vision_bundle.mjs" web/lib/
cp "$tmp"/package/wasm/* web/lib/wasm/
curl -fsSL -o web/models/face_landmarker.task \
  https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task

ls -la web/lib web/lib/wasm web/models
