# Optional DeepSeek photo scanning

Glance sends a JPEG and a small food reference list to DeepSeek when a user chooses cloud recognition. The server validates the returned food IDs. The browser asks the user to confirm food matches and amounts before calculating a meal estimate.

## Run on your own computer

Use Node.js 22.12 or later. From the repository root:

```sh
node cloud/local.mjs
```

Open http://127.0.0.1:8787/ on the same computer. The local server reads `DEEPSEEK_API_KEY` from its environment or the project owner's API key from `~/.config/glance/deepseek.key`. It checks the file when scanning, so you can add the key after starting the server. `DEEPSEEK_KEY_FILE` selects a different private file outside the repository. Ordinary on-device recognition works without a key.

## Enable for the group

Use a Cloudflare account with Workers access, an API-enabled DeepSeek account, and Wrangler 4.36 or later. From this directory run:

```sh
npx wrangler login
npx wrangler deploy
npx wrangler secret put DEEPSEEK_API_KEY
npx wrangler secret put GLANCE_TEAM_CODE
```

Enter each value at Wrangler's secret prompt. Choose a long random team code and give group members that code privately. Use the deployed Worker URL ending in `/scan` in the Glance web configuration. The public browser app needs the endpoint address. The DeepSeek API key belongs in the Worker secret store. If changing the GitHub Pages host, update `GLANCE_ORIGIN` in `wrangler.jsonc` before deploying. The team rate limit is shared across users in each Cloudflare location.

## Check without using credits

```sh
node --test cloud/scan.test.mjs
```

Run the test command from the repository root. The tests use a simulated DeepSeek response and do not send photos.
