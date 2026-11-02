# 6. Teardown checklist (run right after judging)

Things that cost money while they exist. Delete them in this order and tick each one.

- [ ] **Load balancer** `quiztopia-alb` (billed per hour, plus capacity units).
- [ ] **Target group** `quiztopia-tg`.
- [ ] **EC2 instances** `quiztopia-1` and `quiztopia-2`: *Terminate*, not just stop (stopped instances still keep their EBS volumes).
- [ ] **EBS volumes** left over (EC2 → Volumes, status *available*).
- [ ] **Elastic IPs / public IPv4 addresses** not attached to anything ($0.005 per hour each).
- [ ] **SSM parameter** `/quiztopia/prod/SUPABASE_SECRET_KEY`.
- [ ] **Security groups** `alb-sg` and `app-sg` (after the ALB and instances are gone).
- [ ] **IAM roles** `quiztopia-github-deploy` and `quiztopia-ec2`, and the GitHub **OIDC provider** if nothing else uses it.
- [ ] **GitHub:** delete the secret `AWS_DEPLOY_ROLE_ARN` (otherwise the next merge to `main` fails trying to deploy), or disable `deploy.yml`.
- [ ] **Supabase:** pause or delete the project if it's no longer needed.
- [ ] Check **Billing → Bills** the next day to confirm nothing is still running.

Keep the GHCR and Docker Hub images. They are free to keep and prove the pipeline worked.
