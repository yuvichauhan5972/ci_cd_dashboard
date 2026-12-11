# DevOps Task Dashboard — GitHub Actions CI/CD to AWS EC2

A small HTML/CSS/JavaScript task dashboard. GitHub Actions runs smoke tests and a JavaScript syntax check, then deploys the site to Ubuntu EC2 using SSH and Nginx.

## Project structure

```text
devops-task-dashboard-cicd/
├── .github/workflows/deploy.yml
├── css/style.css
├── js/app.js
├── tests/smoke-test.py
├── index.html
├── .gitignore
└── README.md
```

## 1. Prepare your EC2 instance

Launch an Ubuntu EC2 instance. In its Security Group, allow:
- SSH (TCP 22) from your own public IP (recommended).
- HTTP (TCP 80) from `0.0.0.0/0` so visitors can open the site.

Download the instance's private `.pem` key and keep it private. Do not commit it to GitHub.

Confirm you can connect from your computer:

```bash
ssh -i "your-key.pem" ubuntu@YOUR_EC2_PUBLIC_IP
```

For Ubuntu AMIs the usual username is `ubuntu`. Other AMIs may use a different username.

## 2. Create a GitHub repository and push this project

Create an empty repository on GitHub, then run these commands from this project folder:

```bash
git init
git branch -M main
git add .
git commit -m "Add DevOps task dashboard CI/CD project"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

If `origin already exists`, update it instead:

```bash
git remote set-url origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
```

## 3. Add GitHub Actions secrets

Open your GitHub repository → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.

Create exactly these three secrets:

| Secret name | Value |
|---|---|
| `EC2_HOST` | EC2 public IPv4 address or public DNS name (no `ubuntu@`, no `ssh://`) |
| `EC2_USER` | `ubuntu` for a standard Ubuntu EC2 image |
| `EC2_SSH_KEY` | Entire private key contents, including BEGIN and END lines |

Paste the PEM contents as multiple lines into `EC2_SSH_KEY`. Do not base64-encode it. Never put the key in the YAML file or commit it to the repository.

## 4. Run the pipeline

The workflow is already at `.github/workflows/deploy.yml`. A push to `main` starts it automatically. You can also open the **Actions** tab, select **Build, Test and Deploy to EC2**, and choose **Run workflow**.

The `deploy` job waits for the `test` job to pass. It installs Nginx if needed, copies the site to `/var/www/devops-task-dashboard`, configures Nginx, validates the config, and restarts Nginx.

## 5. Open the website

Visit:

```text
http://YOUR_EC2_PUBLIC_IP
```

If the workflow succeeds but the page does not open, check that the EC2 Security Group allows inbound TCP port 80 and that the instance has a reachable public IP.

## 6. Make a change and deploy again

Edit `index.html`, `css/style.css`, or `js/app.js`, then:

```bash
git add .
git commit -m "Update task dashboard"
git push origin main
```

GitHub Actions will test and deploy the new version.

## Troubleshooting

- **Workflow does not appear:** confirm the file is named `deploy.yml` and is committed under `.github/workflows/` on the repository's default branch.
- **`EC2_HOST secret is empty`:** check the secret spelling and repository.
- **SSH permission denied:** verify `EC2_SSH_KEY` is the matching private key, pasted with its BEGIN/END lines, and `EC2_USER` is correct.
- **Connection timeout:** check Security Group inbound SSH (port 22), the instance public IP, and network access.
- **Nginx page not updating:** inspect `/var/www/devops-task-dashboard/` and run `sudo nginx -t` on EC2.
- **Port 80 unavailable:** allow inbound HTTP TCP 80 in the EC2 Security Group.

This workflow assumes the EC2 user can run the listed `sudo` commands without an interactive password prompt, as is standard for the default Ubuntu EC2 user.
