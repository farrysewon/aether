# Pushing Aether to your GitHub

This repo was prepared for **your** GitHub account, not anyone else's. Follow
the steps below to publish it under `https://github.com/<your-username>/aether`.

## 1. Create the empty GitHub repo

Go to <https://github.com/new> and create a new repository:

| Field        | Value                                        |
| ------------ | -------------------------------------------- |
| Owner        | your account                                 |
| Repository   | `aether`                                     |
| Visibility   | Public (recommended for the MiMo submission) |
| Initialize   | **Leave everything unchecked** — no README, no LICENSE, no .gitignore. The local repo already has those files. |

Click **Create repository** and copy the SSH or HTTPS URL it gives you.

## 2. Push from your machine

Unzip the project somewhere, then from inside the unzipped folder:

```bash
cd aether
git remote add origin https://github.com/<your-username>/aether.git
# or, if you use SSH:
# git remote add origin git@github.com:<your-username>/aether.git

git branch -M main
git push -u origin main
```

That's it. The project (including the README screenshots) will appear on GitHub
within a few seconds. The MIT license, contributing guide, and full commit
history are already part of the repo.

## 3. (Optional) Deploy to Vercel for a live demo

A live demo makes the MiMo submission much stronger. Vercel will deploy a
Next.js project for free in about 60 seconds:

1. Sign in at <https://vercel.com> with your GitHub account.
2. Click **Add New… → Project**, then import your `aether` repo.
3. Accept all defaults (framework auto-detected as Next.js). No environment
   variables are required — Aether is fully client-side.
4. Click **Deploy**.

You'll get a URL like `https://aether-<hash>.vercel.app`. Add that link to the
top of your GitHub README and to the MiMo Orbit form.

## 4. Update the README screenshots (optional)

The README references `docs/screenshots/*.png`, which are already included.
If you want to retake them with your own MiMo API key live in the screenshots:

```bash
npm install
npm run dev
# open http://localhost:3000
# configure Settings → paste your MiMo key → screenshot
```

Then drop the new files into `docs/screenshots/` (overwrite the existing ones)
and commit.

## 5. Submit to the Xiaomi MiMo Orbit 100T campaign

The campaign page is <https://100t.xiaomimimo.com>. Things to mention in the
form so your submission scores well:

- **Project name:** Aether
- **Type:** Open-source AI tool / playground
- **Repo URL:** `https://github.com/<your-username>/aether`
- **Live demo:** your Vercel URL (if you deployed)
- **MiMo integration:** Aether ships **`Xiaomi MiMo` as the default provider
  preset**. The Settings dialog points new users to
  <https://platform.xiaomimimo.com> to grab a key. The reasoning panel is
  designed around MiMo's `reasoning_content` stream.
- **Screenshots:** attach the files in `docs/screenshots/` — they show the
  default MiMo preset selected and the reasoning UI in action.
- **AI tools used:** Built with the assistance of an AI coding agent
  (whichever you used to bootstrap the project). Mention this honestly — the
  Orbit campaign explicitly looks for "AI-driven users".

Good luck!
