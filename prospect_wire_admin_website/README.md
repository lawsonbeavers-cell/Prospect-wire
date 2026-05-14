# Prospect Wire Admin Website

This is a full backend website so you can do everything from a browser.

## What you can do

- Login as owner
- Create school/team landing pages
- Pick team colors
- Add logos and banner URLs
- Auto-create a live URL like `/teams/walnut-ridge-high-school`
- Add player profiles
- Add Hudl links
- Add offers
- Add stats
- Create coach admin logins
- Coaches can edit only their own team

## Run it

```bash
npm install
cp .env.example .env
npm run db:push
npm run seed
npm run dev
```

Open:

```txt
http://localhost:4000/admin
```

Owner login:

```txt
owner@prospectwire.local
password123
```

Coach demo login:

```txt
coach@newport.local
coach123
```

## Live page example

```txt
http://localhost:4000/teams/newport-greyhounds
```

## Deploy

Set `PUBLIC_BASE_URL` to your live domain, like:

```txt
https://prospectwire.com
```

Then every school page auto-generates a live URL.
