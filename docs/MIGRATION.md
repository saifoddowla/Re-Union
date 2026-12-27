# নতুন VPS-এ মাইগ্রেশন গাইড (BIAHS পুনর্মিলনী)

পুরো অ্যাপ Docker-ভিত্তিক, তাই যেকোনো নতুন VPS-এ সহজে তোলা যায়। সব কোড-কাজ
এই প্রজেক্ট ফোল্ডারেই আছে — এটিই আসল উৎস।

## কী কী লাগবে
- একটি নতুন VPS (Ubuntu), তাতে **Docker + Docker Compose** ইনস্টল।
- একটি রিভার্স-প্রক্সি (Caddy সহজতম — অটো HTTPS) অথবা Nginx + Certbot।
- ডোমেইনের DNS (A রেকর্ড) নতুন সার্ভারের IP-তে পয়েন্ট করা।

## ধাপ ১ — কোড নতুন সার্ভারে নিন
লোকাল ব্যাকআপ `biahs-full-source-backup-*.tar.gz` নতুন সার্ভারে কপি করে খুলুন:
```bash
mkdir -p /root/sites/biahs && cd /root/sites/biahs
# ল্যাপটপ থেকে: scp biahs-full-source-backup-XXXX.tar.gz root@NEW_IP:/root/sites/biahs/
tar -xzf biahs-full-source-backup-*.tar.gz     # backend/ frontend/ deploy/ docs/ পাবেন
```
> `node_modules` ও `.next` ব্যাকআপে নেই — নতুন সার্ভারে বিল্ডের সময় নিজে থেকে তৈরি হবে।

## ধাপ ২ — env সেট করুন
```bash
cd /root/sites/biahs/deploy
cp .env.production.example .env
nano .env          # CLIENT_ORIGINS-এ আপনার ডোমেইন বসান; বাকিটা প্রস্তুত
```
> নতুন JWT সিক্রেট আগে থেকেই দেওয়া আছে (আসল ইউজার/সেশন নেই বলে নিরাপদ)।

## ধাপ ৩ — চালু করুন
```bash
cd /root/sites/biahs/deploy
docker compose build          # backend + frontend বিল্ড হবে
docker compose up -d          # mongo + backend + web চালু
docker compose ps             # তিনটিই "Up" দেখাবে
```
`web` কন্টেইনার `127.0.0.1:14000`-এ, backend ভেতরে `5000`-এ চলবে।

## ধাপ ৪ — রিভার্স প্রক্সি + ডোমেইন (Caddy উদাহরণ)
`/etc/caddy/Caddyfile`-এ:
```
boiraschoolreunion.com, www.boiraschoolreunion.com {
    reverse_proxy 127.0.0.1:14000
    encode zstd gzip
}
```
তারপর: `systemctl reload caddy` — Caddy অটো Let's Encrypt SSL নেবে।
> DNS নতুন সার্ভারের IP-তে পয়েন্ট করা থাকতে হবে।

## ধাপ ৫ — প্রথমবার সেটআপ
- ডেমো অ্যাকাউন্ট তৈরি: `docker compose exec backend npm run seed`
  (admin `01700000001`/`admin1234`, moderator `01700000002`/`mod1234`, member `01700000003`/`member1234`)
- অ্যাডমিনে লগইন → **সাইট সেটিংস** → লোগো আবার আপলোড, পেমেন্ট নম্বর, অনুষ্ঠানের তারিখ, তারিখ-ভোটিং অপশন সেট করুন।
- **সাথে সাথে প্রতিটি অ্যাকাউন্টের পাসওয়ার্ড বদলে নিন।**

## পুরনো VPS আবার চালু হলে (byte-perfect মাইগ্রেশন — ঐচ্ছিক)
পুরনো সার্ভার রিনিউ হয়ে ফিরলে, হুবহু কপি নিতে চাইলে:
```bash
# পুরনো VPS থেকে:
docker exec biahs-mongo-1 mongodump --db biahs_reunion --archive=/tmp/db.gz --gzip
# এই db.gz + backend/uploads/ ফোল্ডার নতুন সার্ভারে নিন, তারপর:
docker exec -i biahs-mongo-1 mongorestore --archive=/tmp/db.gz --gzip --drop
```
> এখন যেহেতু কোনো আসল ডেটা নেই, ধাপ ৫-এর নতুন seed-ই যথেষ্ট — এই ধাপ বাধ্যতামূলক নয়।

## নিরাপত্তা ব্যাকআপ (জরুরি পরামর্শ)
এই ফোল্ডার এখন git repo নয়, GitHub-এ কপি নেই। একমাত্র নিরাপদ কপি = এই ফোল্ডার + tar.gz ব্যাকআপ।
একটি ব্যক্তিগত (private) GitHub রিপোতে তুলে রাখলে ভবিষ্যতে সবচেয়ে নিরাপদ থাকবে।
