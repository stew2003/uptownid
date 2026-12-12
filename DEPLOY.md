# Deploying UptownID to Oracle Cloud (Always Free)

Goal: serve the site at **https://smorris.site/uptownid** for $0/month.

```
browser ──► smorris.site (Vercel, personal site)
              │  /uptownid/**  is proxied (Vercel CDN rewrite)
              ▼
            uptownid.smorris.site (Oracle VM, Docker)
              Caddy :443 ──► /uptownid/api/v1/*  ─► api (Express) ─► mysql
                         └─► /uptownid/*         ─► frontend (Nuxt)
images ──► Backblaze B2 public bucket (free tier)
```

Budget about 1–1.5 hours. Do the parts in order. Keep a scratch note open: you'll collect
a few values (marked **📝**) that go into the `.env` files in Part 5.

---

## Part 0: Push the branch

All the deploy changes are on the `chore/node-upgrade` branch, which only exists on your Mac.
The server will clone it from GitHub.

```sh
cd ~/Desktop/uptownid
git push -u origin chore/node-upgrade
```

The repo is **public**. That's fine: no secrets are committed, and the `.env` files are
gitignored. Keep it that way.

---

## Part 1: Backblaze B2 bucket (~10 min)

1. Sign up at **backblaze.com** for B2 Cloud Storage, then **verify your email**. B2
   won't let you create public buckets until you do.
2. **Buckets → Create a Bucket**
   - Name: e.g. `uptownid-smorris`. It must be globally unique. Use only lowercase letters,
     numbers and hyphens (no dots or underscores), because it becomes part of a hostname.
   - Files in Bucket: **Public**
   - Encryption and Object Lock: off
3. On the bucket card, note the **Endpoint**, e.g. `s3.us-east-005.backblazeb2.com`.
   - 📝 `BUCKET` = the bucket name
   - 📝 `CDN` and `AWS_ENDPOINT` = the endpoint
   - 📝 `AWS_REGION` = the middle part of the endpoint, e.g. `us-east-005`
4. **Bucket Settings → CORS Rules**: choose **"Share everything in this bucket with
   every origin"** and apply it to the **S3 Compatible API**. The shoe editor needs this to
   load images into a canvas.
5. **Application Keys → Add a New Application Key**
   - Allow access to: **only this bucket**. Type: **Read and Write**.
   - 📝 `AWS_KEY` = keyID, 📝 `AWS_SECRET` = applicationKey. B2 only shows the
     applicationKey once.
6. **Browse Files** in the bucket, create a folder named `static`, and upload:
   - `frontend/assets/background.png` from this repo, as `static/background.png`. The
     backend draws gallery images on top of it.
   - Any image named `galleryPlaceholder.png`, as `static/galleryPlaceholder.png`.
   - Optional: `TERMS OF USE.pdf` and `PRIVACY POLICY.pdf`. The cart links to them.
7. Check it works: open `https://<BUCKET>.<CDN>/static/background.png` in a browser. You
   should see the image.

---

## Part 2: Google OAuth client for admin login (~10 min)

1. Go to **console.cloud.google.com** and create a project, e.g. `uptownid`.
2. **APIs & Services → OAuth consent screen** (labeled **Google Auth Platform** in newer
   versions of the console) → **Get started**
   - App name `UptownID`, support email = your Gmail, Audience **External**.
3. **Audience → Test users → Add users**: add every Gmail that should be able to log in
   as an admin. Leaving the app in **Testing** is fine.
4. **Clients → Create client** (or **Credentials → Create credentials → OAuth client ID**)
   - Application type: **Web application**
   - Authorized JavaScript origins:
     - `https://smorris.site`
     - `http://localhost` (for local dev)
   - Authorized redirect URIs (they must match exactly):
     - `https://smorris.site/uptownid/login`
     - `http://localhost/login` (for local dev)
5. 📝 `GOOGLE_CLIENT_ID` = the client ID (`…apps.googleusercontent.com`). You don't
   need the client secret; this login flow never uses it.

Admin access also requires your email to be in the `Admins` table.
`database/insert_db.sql` seeds yours and Gresham's on first startup. To add someone
else, edit that file before the first deploy, or add them later from the admin page.

---

## Part 3: Oracle Cloud VM (~30 min)

### 3.1 Account

1. Sign up at **cloud.oracle.com**. Oracle requires a card to verify you but won't charge it
   for Always Free resources.
2. **Choose your home region carefully.** Always Free ARM VMs only run in your home region,
   and you can't change it later. Pick one close to you. If a region is busy, VMs may be
   hard to get.
3. **Recommended:** **Billing → Upgrade to Pay As You Go**. Always Free resources stay
   free, but Oracle stops reclaiming "idle" free VMs, and a nearly idle site will look idle.
   Create a **$1 budget alert** (Billing → Budgets) so any charge emails you.

### 3.2 Create the network first

If you create the subnet inside the instance form, Oracle greys out "assign public IPv4
address". So create the network on its own first:

**Networking → Virtual cloud networks → Start VCN Wizard → "Create VCN with Internet
Connectivity"**. Name it `uptownid-vcn`, keep the defaults, then **Next → Create**.

### 3.3 Create the instance

**Compute → Instances → Create instance**
- **Image:** Canonical **Ubuntu 24.04**
- **Shape → Change shape → Ampere → VM.Standard.A1.Flex**: **2 OCPU / 12 GB** is plenty.
  The free limit is 4 OCPU / 24 GB in total across all your ARM VMs.
- **Networking:** under *Select existing virtual cloud network*, choose `uptownid-vcn`.
  Under *Select existing subnet*, choose **public subnet-uptownid-vcn**. Then tick
  **Automatically assign public IPv4 address**.
- **SSH keys:** upload your public key, e.g. `~/.ssh/id_ed25519.pub`. If you don't have one,
  create it with `ssh-keygen -t ed25519`.
- Boot volume: the default (~47 GB) is fine.

If creation fails with **"Out of host capacity"**, try a different availability domain,
try again later, or do the Pay As You Go upgrade, which usually fixes it.

📝 `VM_IP` = the instance's public IP address.

### 3.4 Open ports 80/443 in Oracle's firewall

Go to **Networking → Virtual cloud networks → uptownid-vcn → Security Lists → Default
Security List for uptownid-vcn → Add Ingress Rules**:

| Source CIDR | Protocol | Dest. port |
|---|---|---|
| `0.0.0.0/0` | TCP | 80 |
| `0.0.0.0/0` | TCP | 443 |
| `0.0.0.0/0` | UDP | 443 (optional, HTTP/3) |

### 3.5 Set up the VM

```sh
ssh ubuntu@<VM_IP>

# Oracle's Ubuntu image also blocks ports with iptables; open 80/443 there too
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save

# updates + Docker
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu
exit          # log out and back in so the docker group applies
```
```sh
ssh ubuntu@<VM_IP>
docker compose version   # should print a version
```

---

## Part 4: DNS record for the server (~5 min)

`smorris.site` uses Vercel DNS. In **Vercel → Domains → smorris.site → DNS Records**, add:

| Name | Type | Value | TTL |
|---|---|---|---|
| `uptownid` | A | `<VM_IP>` | 60 |

Or use the Vercel CLI: `vercel dns add smorris.site uptownid A <VM_IP>`.

Check it from your Mac with `dig +short uptownid.smorris.site`, which should print `VM_IP`.
Don't continue until it does: Caddy needs this record to get an HTTPS certificate.

---

## Part 5: Deploy the app (~15 min)

On the VM:

```sh
git clone https://github.com/stew2003/uptownid.git
cd uptownid
git checkout chore/node-upgrade      # or master, once you've merged it
```

Create the three `.env` files. Use `nano <file>`, paste, fill in the 📝 values, then save.
To generate the database passwords, run `openssl rand -hex 24` twice.

**`.env`** (repo root; read by docker compose)
```sh
MYSQL_PROD_USER=uptownid
MYSQL_PROD_PASSWORD=<random>
MYSQL_PROD_DATABASE=uptownid
MYSQL_PROD_ROOT_PASSWORD=<another random>

# hostname Caddy gets a certificate for, and where the app lives
SITE_ADDRESS=uptownid.smorris.site
BASE_PATH=/uptownid
PUBLIC_URL=https://smorris.site/uptownid
```

**`backend/.env`**
```sh
HOST=0.0.0.0
PORT=8080
AWS_ENDPOINT=<endpoint, e.g. s3.us-east-005.backblazeb2.com>
AWS_REGION=<e.g. us-east-005>
AWS_KEY=<B2 keyID>
AWS_SECRET=<B2 applicationKey>
BUCKET=<bucket name>
CDN=<same as AWS_ENDPOINT>
DEFAULT_SHOE_WIDTH=600
```

**`frontend/.env`**
```sh
GOOGLE_CLIENT_ID=<...apps.googleusercontent.com>
BUCKET=<bucket name>
CDN=<same endpoint>
DEFAULT_SHOE_WIDTH=600
```

```sh
chmod 600 .env backend/.env frontend/.env
docker compose -f docker-compose.prod.yml up -d --build   # first build takes a few minutes
docker compose -f docker-compose.prod.yml logs -f caddy   # wait for "certificate obtained successfully", then Ctrl-C
```

Check the server directly:
- https://uptownid.smorris.site/uptownid/ shows the site
- https://uptownid.smorris.site/uptownid/api/v1/options returns `[]`

Some links will jump to `smorris.site`, which doesn't serve the app until Part 6. That's
expected.

---

## Part 6: Route smorris.site/uptownid to the server (~5 min)

In your personal site (`~/Desktop/personal-site/nuxt.config.ts`), add `routeRules`:

```ts
export default defineNuxtConfig({
  // ...existing config...
  routeRules: {
    '/uptownid': { redirect: '/uptownid/' },
    '/uptownid/**': { proxy: 'https://uptownid.smorris.site/uptownid/**' }
  }
})
```

Commit and push; Vercel redeploys. At build time Nitro turns these rules into native Vercel
CDN rewrites, so your site's own code never runs for these requests. Keep the URL hard-coded
rather than reading it from an env var.

If you link to UptownID from your personal site, use a plain `<a href="/uptownid/">`, or
`<NuxtLink to="/uptownid/" external>`. A normal `NuxtLink` would try to handle the route
inside your personal site.

Check it: https://smorris.site/uptownid/ 🎉

---

## Part 7: First login and content

1. Go to https://smorris.site/uptownid/login and sign in with Google using a seeded admin
   email. You'll land on `/uptownid/admin`.
2. The database starts empty. Add options, shoes, parts, shadows and watermarks from the
   admin pages, and the images go to B2.
3. Checkout is gone (Stripe was removed). The cart still shows the price summary.

---

## Day-to-day

```sh
cd ~/uptownid
git pull && docker compose -f docker-compose.prod.yml up -d --build    # deploy an update
docker compose -f docker-compose.prod.yml logs -f api                   # logs (api | frontend | caddy | mysql)
docker compose -f docker-compose.prod.yml restart                       # restart everything

# back up the database
docker exec mysql sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' > backup-$(date +%F).sql
```

Containers restart on their own after a VM reboot.

`PUBLIC_URL`, `GOOGLE_CLIENT_ID`, `BUCKET` and `CDN` are baked into the frontend when it's
built. If you change them, run `up -d --build` again.

## Local development (unchanged)

```sh
docker compose -f docker-compose.dev.yml up --build     # http://localhost
```
Your local `backend/.env` and `frontend/.env` can point at the same B2 bucket. After changing
dependencies, add `-V` so the containers get fresh `node_modules`.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Caddy logs show certificate / ACME errors | The DNS record isn't live yet, or port 80/443 is blocked (Security List **and** iptables, Part 3.4–3.5) |
| `redirect_uri_mismatch` on Google login | The redirect URI in Part 2 must be exactly `https://smorris.site/uptownid/login` |
| `/uptownid/admin` says "The email used to login is not a real email" | You're not logged in, or the login didn't complete. Log in again from `/uptownid/login` |
| Logged in but "There is no admin with that email!" | Your Gmail isn't in the `Admins` table (Part 2, last paragraph) |
| Images broken / 403 | The bucket isn't public, `CDN`/`BUCKET` are wrong, or `static/background.png` is missing |
| Editor can't load images | B2 CORS rule missing (Part 1.4) |
| Uploads fail with a signature error | `AWS_REGION` doesn't match the endpoint's region |
| Site at smorris.site/uptownid 404s, but uptownid.smorris.site works | Vercel route rule not deployed (Part 6) |
