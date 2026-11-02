# 3. IAM (least privilege, no root)

## People
- **Root user:** turn on MFA and **never use it** for daily work or deployment. Create no access keys for it.
- **Team members who need the console:** individual IAM users (or IAM Identity Center users) with MFA, in a group with
  only the permissions they need. Never share logins.

## Roles

| Role | Assumed by | Permissions | File |
|---|---|---|---|
| `quiztopia-github-deploy` | GitHub Actions, through **OIDC**, only from `main` of `RCOEM-Google-DSC/Quiztopi-A` | Run `AWS-RunShellScript` **only on instances tagged `App=quiztopia`**, read command results, update **one** parameter, register/deregister targets in **our** target group | trust: [`../iam/github-oidc-trust-policy.json`](../iam/github-oidc-trust-policy.json), policy: [`../iam/github-deploy-policy.json`](../iam/github-deploy-policy.json) |
| `quiztopia-ec2` (instance profile) | The two EC2 instances | AWS managed **`AmazonSSMManagedInstanceCore`** (lets SSM manage the instance) + read `/quiztopia/prod/*` parameters | [`../iam/ec2-instance-policy.json`](../iam/ec2-instance-policy.json) |

**No AWS access keys are stored in GitHub.** OIDC gives the workflow short-lived credentials for each run.

## Steps

### A. GitHub OIDC provider (once per AWS account)
IAM → *Identity providers* → *Add provider* → **OpenID Connect**:
- Provider URL: `https://token.actions.githubusercontent.com`
- Audience: `sts.amazonaws.com`

(A thumbprint is optional today; IAM fills it in itself.)

### B. Deploy role
1. IAM → *Roles* → *Create role* → **Custom trust policy** → paste `github-oidc-trust-policy.json`, replacing `ACCOUNT_ID`.
2. Create an inline policy from `github-deploy-policy.json`, replacing `REGION`, `ACCOUNT_ID` and the target group name.
3. Name it `quiztopia-github-deploy` and save its ARN as the GitHub secret **`AWS_DEPLOY_ROLE_ARN`**.

> The trust policy only allows `repo:RCOEM-Google-DSC/Quiztopi-A:ref:refs/heads/main`. If a workflow job ever uses a
> GitHub `environment:`, the token's subject becomes `repo:…:environment:<name>`, and the policy must be updated.

### C. Instance role
1. IAM → *Roles* → *Create role* → trusted entity **AWS service → EC2**.
2. Attach the managed policy **`AmazonSSMManagedInstanceCore`**.
3. Add an inline policy from `ec2-instance-policy.json` (replace `REGION`, `ACCOUNT_ID`).
4. Name it `quiztopia-ec2`. The console creates the matching instance profile automatically.

### D. The secret parameter
The deploy workflow writes `/quiztopia/prod/SUPABASE_SECRET_KEY` (SecureString, AWS managed key `aws/ssm`) from the
GitHub secret on every deploy. GitHub Secrets stays the single source of truth, and the instances read the parameter
when the container starts.
