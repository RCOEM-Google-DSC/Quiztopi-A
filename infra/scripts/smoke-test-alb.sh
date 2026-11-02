#!/bin/bash
# Proves the deploy worked AND that load balancing works:
# calls the ALB health endpoint repeatedly and fails unless every response reports the expected version
# and at least MIN_INSTANCES different EC2 instances answered.
# Usage: smoke-test-alb.sh <base-url> <expected-version>     e.g. http://my-alb.elb.amazonaws.com 1.4.0
set -euo pipefail

BASE_URL="${1%/}"
EXPECTED="$2"
MIN_INSTANCES="${MIN_INSTANCES:-2}"
declare -A SEEN=()

for i in $(seq 1 20); do
  BODY=$(curl -fsS --max-time 5 "$BASE_URL/api/health")
  VERSION=$(echo "$BODY" | jq -r .version)
  INSTANCE=$(echo "$BODY" | jq -r .instanceId)
  echo "#$i version=$VERSION instance=$INSTANCE"
  if [ "$VERSION" != "$EXPECTED" ]; then
    echo "Expected version $EXPECTED but got $VERSION" >&2
    exit 1
  fi
  SEEN[$INSTANCE]=1
  sleep 0.5
done

COUNT=${#SEEN[@]}
echo "Distinct instances that answered: $COUNT (${!SEEN[*]})"
if [ "$COUNT" -lt "$MIN_INSTANCES" ]; then
  echo "Expected at least $MIN_INSTANCES instances behind the load balancer." >&2
  exit 1
fi
echo "Smoke test passed."
