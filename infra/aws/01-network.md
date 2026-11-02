# 1. Network

We keep the network simple and cheap.

| Item | Choice | Why |
|---|---|---|
| VPC | The region's **default VPC** | It already has an internet gateway and one public subnet per AZ. Nothing to build. |
| Region | One region close to the users and to the Supabase project (for example `ap-south-1`, Mumbai) | Lower latency between the app servers and the database. |
| Subnets | **Two public subnets in two different AZs** (for example `ap-south-1a` and `ap-south-1b`) | An ALB must be given subnets in at least two Availability Zones. We put one instance in each. |
| Internet access | Through the default VPC's internet gateway (instances get public IPv4 addresses) | Instances need outbound HTTPS to Supabase, GHCR and the SSM endpoints. |
| NAT gateway | **None** | A NAT gateway costs money every hour. The instances stay closed to the internet anyway, because their security group only accepts traffic from the ALB. |

## Steps
1. Console → **VPC** → *Your VPCs*: note the default VPC id (`vpc-…`).
2. *Subnets*: filter by that VPC and note two subnet ids in **different AZs**. Check that "Auto-assign public IPv4" is on.
3. Write these ids into your team notes. You need them for the ALB and EC2 steps.

> Production setups usually put instances in private subnets behind a NAT gateway. We chose public subnets + strict
> security groups to save cost, and we say so in the demo.
