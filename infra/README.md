# AWS infrastructure

Quiztopia runs as a Docker container on **two EC2 instances in two Availability Zones** behind an
**Application Load Balancer**. GitHub Actions deploys new images through **AWS Systems Manager (SSM)**. There is
no SSH and there are no long-lived AWS keys.

```mermaid
flowchart LR
  U[Players' browsers] -->|HTTP :80| ALB[Application Load Balancer<br/>alb-sg: 80 from internet]
  ALB -->|HTTP :3000<br/>health: /api/health| A[EC2 #1 AZ a<br/>Docker: quiztopia]
  ALB -->|HTTP :3000| B[EC2 #2 AZ b<br/>Docker: quiztopia]
  A & B -->|HTTPS| S[(Supabase<br/>Auth, Postgres, Realtime)]
  A & B -->|pull image| G[GHCR]
  GH[GitHub Actions] -->|OIDC role| IAM[IAM deploy role]
  IAM -->|ssm:SendCommand| A & B
  IAM -->|register / deregister| ALB
```

## Why each service

| Service | Why we use it |
|---|---|
| **EC2** (2 × t3.micro, Amazon Linux 2023) | Runs our Docker image. Two instances in two AZs make load balancing and failover demonstrable. t3 is x86, so one `linux/amd64` image works. |
| **Application Load Balancer** | One public URL that spreads requests across both instances (round robin) and stops sending traffic to an instance that fails its health check. |
| **Target group + health check** | Defines *where* the ALB sends traffic (instances on port 3000) and *how* it checks them (`GET /api/health` must return 200). |
| **Security groups** | Firewalls: only the ALB is public. The instances accept port 3000 **only from the ALB's security group**, and port 22 is closed. |
| **IAM** | Least privilege: GitHub Actions assumes a role through OIDC (no stored keys) that can only run the deploy command on our tagged instances and update our target group. Instances have a role that can only read our one parameter. Nobody uses the root user. |
| **Systems Manager (Run Command + Parameter Store)** | Deploys without SSH. Parameter Store keeps the Supabase secret key encrypted for the instances. |

## Setup order (one-time, done by OPS)

1. [Network](aws/01-network.md): pick the VPC and two public subnets.
2. [Security groups](aws/02-security-groups.md): `alb-sg` and `app-sg`.
3. [IAM](aws/03-iam.md): GitHub OIDC provider, deploy role, instance role.
4. [EC2](aws/04-ec2.md): launch 2 instances with the user-data script.
5. [ALB](aws/05-alb.md): target group, load balancer, listener.
6. Add the GitHub Secrets and Variables listed in `docs/blueprint/06-contracts.md` §6.5, then merge to `main`.
7. After judging: [teardown](aws/06-teardown.md).

## Cost notes
- The ALB and every **public IPv4 address** are billed per hour even when idle (public IPv4: $0.005 per address per hour
  since Feb 2024). Check current prices in the AWS Pricing Calculator for your region.
- New AWS accounts (created on or after 15 July 2025) get a credit-based Free plan. t3.micro is an eligible instance type.
- Set a **budget alarm** on day one: Billing → Budgets → monthly cost budget with an email alert.
