#!/bin/bash
# EC2 user data (runs once, as root, on first boot of each Amazon Linux 2023 instance).
set -euxo pipefail

# Docker
dnf install -y docker
systemctl enable --now docker
usermod -aG docker ec2-user

# SSM Agent is normally preinstalled on AL2023; make sure it is running (we deploy through SSM, never SSH).
systemctl enable --now amazon-ssm-agent || true

# App folder for the runtime env file (holds the secret, so root-only).
mkdir -p /opt/quiztopia
chmod 700 /opt/quiztopia
