# VPS Deployment Guide — পুনর্মিলনী ২০২৬

Production deployment on a Linux VPS (Ubuntu 22.04 LTS assumed) using **Nginx** as a
reverse proxy and **PM2** as the process manager. Total time: ~30 minutes.

```
Internet ─▶ Nginx (:80 / :443, SSL)
              ├─ /            ─▶ Next.js frontend  (PM2, :3000)
              └─ /api, /uploads ─▶ Express backend (PM2, :5000)
                                      └─▶ MongoDB (:27017, localhost)
```

---

## 1. Server preparation

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx ufw

# Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# PM2
sudo npm install -g pm2

# Firewall
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable
```

## 2. MongoDB

Either install locally or use **MongoDB Atlas** (recommended — managed, free tier available).

**Local install:**
```bash
curl -fsSL https://pgp.mongodb.com/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update && sudo apt install -y mongodb-org
sudo systemctl enable --now mongod
```

> For Atlas, just copy the connection string into `MONGO_URI` and skip the local install.

## 3. Clone & configure

```bash
cd /var/www
sudo git clone <YOUR_REPO_URL> biahs-reunion
sudo chown -R $USER:$USER biahs-reunion
cd biahs-reunion
```

### Backend env
```bash
cd backend
cp .env.example .env
nano .env
```
Set production values:
```ini
NODE_ENV=production
PORT=5000
CLIENT_ORIGINS=https://biahsreunion2026.com
MONGO_URI=mongodb://127.0.0.1:27017/biahs_reunion
JWT_ACCESS_SECRET=<run: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))">
JWT_REFRESH_SECRET=<another long random string>
EVENT_DATE=2026-07-19T10:00:00+06:00
FEATURE_FEED=off   # on|off — community feed "আড্ডা" + moderation (default off; see below)
```

> **Community feed flag:** `FEATURE_FEED` gates the entire আড্ডা + moderation module.
> Default `off` → `/api/feed/*` and `/api/admin/moderation/*` return 404 and the frontend
> hides the nav link. Set `on` and restart to launch. It is **boot-time only** (not in the
> admin Settings UI). See [MODERATION.md](MODERATION.md) for the runbook.

### Frontend env
```bash
cd ../frontend
cp .env.local.example .env.local
nano .env.local
```
```ini
NEXT_PUBLIC_API_URL=https://biahsreunion2026.com
NEXT_PUBLIC_SITE_URL=https://biahsreunion2026.com
```

## 4. Install, seed & build

```bash
# Backend
cd /var/www/biahs-reunion/backend
npm ci --omit=dev
npm run seed            # seeds batches, sponsors, demo accounts, etc. (run ONCE)

# Frontend
cd ../frontend
npm ci
npm run build
```

## 5. Start with PM2

```bash
# Backend (cluster mode via ecosystem.config.js)
cd /var/www/biahs-reunion/backend
pm2 start ecosystem.config.js --env production

# Frontend
cd ../frontend
pm2 start "npm run start" --name biahs-reunion-web

# Persist across reboots
pm2 save
pm2 startup        # run the command it prints
```

Useful: `pm2 ls`, `pm2 logs`, `pm2 restart all`, `pm2 monit`.

## 6. Nginx reverse proxy

```bash
sudo nano /etc/nginx/sites-available/biahs-reunion
```

```nginx
server {
    listen 80;
    server_name biahsreunion2026.com www.biahsreunion2026.com;

    client_max_body_size 6M;   # allow photo / payment-screenshot uploads

    # Backend API
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Uploaded files
    location /uploads/ {
        proxy_pass http://127.0.0.1:5000;
    }

    # Next.js frontend
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade           $http_upgrade;
        proxy_set_header Connection        "upgrade";
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Long cache for Next static assets
    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/biahs-reunion /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

## 7. SSL (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d biahsreunion2026.com -d www.biahsreunion2026.com
```

Certbot auto-configures HTTPS + redirects and renews automatically.

## 8. Updating after code changes

```bash
cd /var/www/biahs-reunion
git pull
cd backend  && npm ci --omit=dev && pm2 restart biahs-reunion-api
cd ../frontend && npm ci && npm run build && pm2 restart biahs-reunion-web
```

## 8b. Community feed ("আড্ডা") operations

```bash
# Enable / disable (emergency rollback) — edit backend/.env then restart:
#   FEATURE_FEED=on   → launch;  FEATURE_FEED=off → hide (routes 404, nav hidden)
pm2 restart biahs-reunion-api          # (docker: cd deploy && docker compose up -d backend)

# Counter reconcile (fix any denormalized-counter drift; safe/idempotent):
cd backend
npm run feed:reconcile                 # read-only report
npm run feed:reconcile:fix             # apply corrections
```

Full moderator/operator guide: [MODERATION.md](MODERATION.md).

---

## Operations checklist

- [ ] `.env` secrets are strong & not committed
- [ ] MongoDB bound to `127.0.0.1` (not exposed publicly) or Atlas IP-allowlisted
- [ ] HTTPS enabled, HTTP→HTTPS redirect active
- [ ] **Change demo account passwords** (or delete demo accounts) before going live
- [ ] `pm2 save` + `pm2 startup` configured for reboot persistence
- [ ] Regular MongoDB backups: `mongodump --db biahs_reunion --out /backups/$(date +%F)`
- [ ] `pm2 logs` reviewed; backend `logs/` rotated (consider `pm2 install pm2-logrotate`)

## Security hardening (built in)

- Helmet security headers, CORS allow-list, HPP & Mongo-injection sanitization
- JWT access (15m) + httpOnly refresh cookie (7d) with rotation
- Role-based access control (member / moderator / admin)
- API rate limiting (configurable via env)
- bcrypt password hashing (cost 12), input validation on every write route
