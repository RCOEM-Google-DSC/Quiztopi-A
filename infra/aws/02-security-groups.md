# 2. Security groups

Two security groups, both in the default VPC.

## `alb-sg` (attached to the load balancer)

| Direction | Protocol / port | Source / destination | Why |
|---|---|---|---|
| Inbound | TCP 80 | `0.0.0.0/0` | Public HTTP traffic from players. |
| Inbound | TCP 443 | `0.0.0.0/0` | Only if we add HTTPS (needs a domain + ACM certificate). |
| Outbound | TCP 3000 | `app-sg` | Forward requests and health checks to the app. |

## `app-sg` (attached to both EC2 instances)

| Direction | Protocol / port | Source / destination | Why |
|---|---|---|---|
| Inbound | TCP 3000 | **`alb-sg`** (security group reference, not an IP range) | **Only the load balancer can reach the app.** |
| Inbound | *nothing else* | | **No port 22.** We use SSM, which needs no inbound ports because the SSM agent connects out. |
| Outbound | All traffic | `0.0.0.0/0` | HTTPS to Supabase, GHCR / Docker Hub and the SSM endpoints. |

## Steps (console)
1. EC2 → **Security Groups** → *Create security group* → name `app-sg`, VPC = default. No inbound rules yet.
2. Create `alb-sg`: inbound HTTP 80 from `0.0.0.0/0`. Outbound: Custom TCP 3000 → destination `app-sg`.
3. Edit `app-sg` → inbound: Custom TCP 3000, source = **`alb-sg`**.

## How to prove it in the demo
- `curl http://<instance-public-ip>:3000/api/health` from a laptop **times out**: the instance is not public.
- `curl http://<alb-dns-name>/api/health` works.
