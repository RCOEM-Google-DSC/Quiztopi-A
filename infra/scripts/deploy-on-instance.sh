#!/bin/bash
# Runs ON an EC2 instance (as root, sent by SSM Run Command from infra/scripts/rolling-deploy.sh).
# Usage: deploy-on-instance.sh <image> <version> <commit-sha>
set -euo pipefail

IMAGE="$1"
VERSION="$2"
SHA="$3"
ENV_FILE=/opt/quiztopia/app.env

# Instance id and region from the metadata service (IMDSv2 needs a token).
TOKEN=$(curl -fsS -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 300")
INSTANCE_ID=$(curl -fsS -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/instance-id)
REGION=$(curl -fsS -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/placement/region)

# The secret lives in SSM Parameter Store (written by the deploy workflow from GitHub Secrets).
SECRET=$(aws ssm get-parameter --region "$REGION" --name /quiztopia/prod/SUPABASE_SECRET_KEY \
  --with-decryption --query Parameter.Value --output text)

mkdir -p /opt/quiztopia
umask 077
cat > "$ENV_FILE" <<EOF
SUPABASE_SECRET_KEY=$SECRET
APP_VERSION=$VERSION
GIT_COMMIT_SHA=$SHA
INSTANCE_ID=$INSTANCE_ID
EOF

echo "Pulling $IMAGE"
docker pull "$IMAGE"

docker rm -f quiztopia >/dev/null 2>&1 || true
docker run -d --name quiztopia --restart unless-stopped -p 3000:3000 --env-file "$ENV_FILE" "$IMAGE"

# Wait until the new container answers its health check locally.
for _ in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3000/api/health; then
    echo
    echo "Healthy: $VERSION on $INSTANCE_ID"
    # Keep recent images for quick rollbacks, drop old ones.
    docker image prune -af --filter "until=168h" >/dev/null || true
    exit 0
  fi
  sleep 2
done

echo "New container did not become healthy:" >&2
docker logs --tail 80 quiztopia >&2 || true
exit 1
