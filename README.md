# Glance

[Open the Glance meal review app](https://qwq-1025.github.io/glance/). Photograph a meal, review the suggested foods and confirm which preparations and weights match your plate.

The first scan uses the model on your device. Where cloud scanning is configured, you can explicitly send a resized meal photo to DeepSeek for another look. Its suggestions can point to one of the 35 measured food preparations in the reference catalog. Review each match before entering the edible portion in grams. Unmatched items leave the whole-meal estimate incomplete.

Glance calculates glycemic load from published GI and available carbohydrate per serving. Individual glucose readings and medication decisions are outside the scope of this prototype. [Data sources, licenses and calculation checks](reference/SOURCES.md)

## Run locally

With Node.js 22.12 or later, run `node cloud/local.mjs` and open the local address it prints. On macOS, run `sh tools/Configure-DeepSeek.command` to enter the project key privately. The key stays in your home directory. For a static-only preview, serve the repository root with `python3 -m http.server 8000`.

## Group deployment

GitHub Pages serves the root of the main branch. [Cloud recognition setup](cloud/README.md) describes the Cloudflare Worker, its server-side secrets and the team access code. Team members use the website without receiving the project's DeepSeek API key.

The local vision model, runtime and license notices are in `vision/`. The cloud service only accepts supported reference IDs, and the browser computes the estimate after portion confirmation.
