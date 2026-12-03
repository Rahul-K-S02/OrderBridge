# AWS deployment (EC2 + RDS)

This deployment keeps the existing React, Spring Boot, and Python services. It runs the containers on one EC2 host and stores application data in Amazon RDS for MySQL; MySQL is not run in a disposable application container.

## Before deploying

- Choose an AWS region and confirm current EC2, RDS, and load-balancer pricing. This setup is **not guaranteed to fit a free tier** and AWS resources can incur charges.
- Create an EC2 instance and an RDS MySQL database in the same VPC. Keep RDS private; allow its port 3306 only from the EC2 security group.
- Put the EC2 instance behind an HTTPS load balancer with an ACM certificate and a domain. Allow inbound port 443 to the load balancer and its target port 8080 to EC2 only from the load balancer security group. Do not expose the app over plain HTTP for live Razorpay keys.
- Install Docker Engine and the Docker Compose plugin on EC2. Clone/copy this repository to the instance.
- Create the `orderbridge` database and apply `database/schema.sql` to RDS (for example, from a host with the MySQL client: `mysql --host=YOUR_RDS_ENDPOINT --user=orderbridge --password orderbridge < database/schema.sql`). Store the database password, Razorpay secrets, and a generated JWT secret securely (prefer AWS Secrets Manager); never commit them.

## Configure and run

On the EC2 host, from the repository root:

```bash
cp deploy/aws/.env.example deploy/aws/.env
```

Edit `deploy/aws/.env` with the private RDS endpoint, database credentials, Razorpay **test** keys, a long random `JWT_SECRET`, and the HTTPS domain. Restrict access to this file on the instance.

Generate `JWT_SECRET` with `openssl rand -base64 32` and use the output as-is. If a JWT or payment secret has been exposed, replace it with a new one; rotate Razorpay API keys and webhook secrets in the Razorpay dashboard.

Then build and start the application:

```bash
docker compose --env-file deploy/aws/.env -f deploy/aws/docker-compose.yml up -d --build
```

The load balancer should forward HTTPS traffic to EC2 port 8080. The frontend proxies `/api` to the backend within the Compose network; the backend reaches the recommendation service internally.

## Razorpay setup

1. Start with test-mode API keys and test payments. `RAZORPAY_KEY_SECRET` stays on the backend; only the public key ID is returned to checkout.
2. In the Razorpay dashboard, add a webhook URL such as `https://your-domain.example/api/payments/webhook`, configure a separate webhook secret, and subscribe to `payment.captured` and `payment.failed`.
3. Keep the environment keys in test mode until HTTPS, payment verification, webhook delivery, order status updates, and inventory behavior have been tested end-to-end.
4. Switch to live keys only after Razorpay account activation and your production readiness review.

## Verify and operate

- Visit the HTTPS domain and confirm product browsing, login, and checkout.
- Check container output with `docker compose --env-file deploy/aws/.env -f deploy/aws/docker-compose.yml logs --tail=100`.
- Confirm paid orders become `CONFIRMED` and `PAID`; the orders page refreshes status every five seconds.
- Configure backups and retention for RDS, monitoring/alerts, OS/container patching, and a process for refunds and failed/abandoned payments before taking real payments.

This folder prepares the application container deployment only; it does not provision AWS resources, create a domain/certificate, configure Secrets Manager, or apply RDS schema changes.
