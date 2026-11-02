# 5. Application Load Balancer

## Target group `quiztopia-tg`

| Setting | Our value | AWS default | Why we changed it |
|---|---|---|---|
| Target type | `instance` | | We register EC2 instances. |
| Protocol / port | HTTP / **3000** | | The container listens on 3000. |
| Health check path | **`/api/health`** | `/` | A route made for the check: fast, never redirects, no database call. |
| Interval | **10 s** | 30 s | Notice a dead instance faster. |
| Timeout | 5 s | 5 s | |
| Healthy threshold | **2** | 5 | A fresh deploy goes back into service after about 20 s instead of 2.5 min. |
| Unhealthy threshold | 2 | 2 | 2 failed checks × 10 s ≈ **20 s** to take a broken instance out. |
| Success codes | `200` | `200` | |
| Deregistration delay | **30 s** | 300 s | Rolling deploys don't wait 5 minutes per instance. |

```bash
aws elbv2 create-target-group --name quiztopia-tg --protocol HTTP --port 3000 \
  --vpc-id <vpc-id> --target-type instance \
  --health-check-path /api/health --health-check-interval-seconds 10 \
  --health-check-timeout-seconds 5 --healthy-threshold-count 2 \
  --unhealthy-threshold-count 2 --matcher HttpCode=200

aws elbv2 modify-target-group-attributes --target-group-arn <tg-arn> \
  --attributes Key=deregistration_delay.timeout_seconds,Value=30

aws elbv2 register-targets --target-group-arn <tg-arn> --targets Id=<instance-1-id> Id=<instance-2-id>
```

Save the target group ARN as the GitHub **variable** `TARGET_GROUP_ARN`.

## Load balancer `quiztopia-alb`
1. EC2 → **Load Balancers** → *Create* → **Application Load Balancer**.
2. Scheme **Internet-facing**, IPv4. VPC = default. Mappings: the **two subnets in two AZs** from step 1.
3. Security group: **`alb-sg`** only.
4. Listener **HTTP :80** → forward to `quiztopia-tg`.
5. Create, then copy the **DNS name** (`quiztopia-alb-….elb.amazonaws.com`) into:
   - the GitHub variables `ALB_DNS_NAME` and `NEXT_PUBLIC_SITE_URL` (`http://<dns-name>`);
   - Supabase Dashboard → Authentication → URL Configuration → **Site URL** and **Redirect URLs** (`http://<dns-name>/**`).

Defaults we rely on: ALBs use **round robin**, cross-zone load balancing is always on, and sticky sessions are off.
That's why `/api/health` shows both instance ids in turn.

### Optional: HTTPS
ACM can't issue certificates for `*.elb.amazonaws.com` names. With our own domain: request a public ACM certificate
(DNS validation), add an **HTTPS :443** listener with it, open 443 in `alb-sg`, and change the :80 listener to redirect to
HTTPS. Then point a DNS record at the ALB and use `https://<domain>` everywhere above.

## Check it works
```bash
# Both instances should show up in turn
for i in $(seq 1 10); do curl -s http://<alb-dns-name>/api/health; echo; done

# Target health (both "healthy")
aws elbv2 describe-target-health --target-group-arn <tg-arn>
```
If **all** targets are unhealthy, the ALB still routes to them (it "fails open"), so always check target health
instead of assuming the site is fine.
