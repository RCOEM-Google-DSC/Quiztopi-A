#!/bin/bash
# Runs on the GitHub Actions runner. Updates every instance in the target group, ONE AT A TIME,
# so the other instance keeps serving traffic (no downtime):
#   deregister -> wait for drain -> SSM: run deploy-on-instance.sh -> register -> wait until healthy
# Usage: rolling-deploy.sh <image> <version> <commit-sha>
# Needs: AWS credentials (OIDC role), TARGET_GROUP_ARN, AWS_REGION; jq and the AWS CLI.
set -euo pipefail

IMAGE="$1"
VERSION="$2"
SHA="$3"
: "${TARGET_GROUP_ARN:?TARGET_GROUP_ARN is required}"

SCRIPT_B64=$(base64 -w0 "$(dirname "$0")/deploy-on-instance.sh")
INSTANCES=$(aws elbv2 describe-target-health --target-group-arn "$TARGET_GROUP_ARN" \
  --query 'TargetHealthDescriptions[].Target.Id' --output text)
if [ -z "$INSTANCES" ]; then
  echo "No instances are registered in the target group." >&2
  exit 1
fi

for ID in $INSTANCES; do
  echo "::group::Deploying $VERSION to $ID"
  aws elbv2 deregister-targets --target-group-arn "$TARGET_GROUP_ARN" --targets "Id=$ID"
  aws elbv2 wait target-deregistered --target-group-arn "$TARGET_GROUP_ARN" --targets "Id=$ID"

  jq -n --arg b64 "$SCRIPT_B64" --arg image "$IMAGE" --arg version "$VERSION" --arg sha "$SHA" \
    '{commands: [
        "echo \($b64) | base64 -d > /tmp/quiztopia-deploy.sh",
        "bash /tmp/quiztopia-deploy.sh \($image) \($version) \($sha)"
      ]}' > /tmp/ssm-params.json

  COMMAND_ID=$(aws ssm send-command --instance-ids "$ID" --document-name AWS-RunShellScript \
    --comment "quiztopia $VERSION" --parameters file:///tmp/ssm-params.json \
    --query Command.CommandId --output text)

  if ! aws ssm wait command-executed --command-id "$COMMAND_ID" --instance-id "$ID"; then
    echo "Deploy failed on $ID:" >&2
    aws ssm get-command-invocation --command-id "$COMMAND_ID" --instance-id "$ID" \
      --query '[Status, StandardOutputContent, StandardErrorContent]' --output text >&2 || true
    # Put the instance back (it keeps running whatever container it had) and stop the rollout.
    aws elbv2 register-targets --target-group-arn "$TARGET_GROUP_ARN" --targets "Id=$ID"
    exit 1
  fi

  aws elbv2 register-targets --target-group-arn "$TARGET_GROUP_ARN" --targets "Id=$ID"
  aws elbv2 wait target-in-service --target-group-arn "$TARGET_GROUP_ARN" --targets "Id=$ID"
  echo "$ID is healthy on $VERSION"
  echo "::endgroup::"
done
