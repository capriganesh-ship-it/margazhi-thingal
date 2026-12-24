# Cloudflare Pages deployment

Margazhi Thingal can be hosted on Cloudflare Pages from the public-safe
`public-clean` branch. The repository does not need an API key or a runtime
service: Cloudflare only builds and serves the static site.

## One-time setup

1. Sign in to Cloudflare and open **Workers & Pages**.
2. Choose **Create application**, then **Pages**, then **Connect to Git**.
3. Authorize the Cloudflare GitHub integration and select the
   `capriganesh-ship-it/margazhi-thingal` repository.
4. Use these build settings:

   | Setting | Value |
   | --- | --- |
   | Production branch | `public-clean` |
   | Framework preset | `None` |
   | Root directory | `/` |
   | Build command | `node scripts/build_public_site.js` |
   | Build output directory | `_site` |

5. Leave environment variables empty and choose **Save and Deploy**.

Cloudflare will provide a `*.pages.dev` address. The project name determines
that address, so choose a short name such as `margazhi-thingal` if it is
available. A custom domain can be connected later if desired.

## What is published

The build copies only the public application files and
`data/programmes.public.js`. Local aggregator data, RagaFlow-derived records,
and local-only entry points are ignored and are not included in the Cloudflare
output.

The same build script is used by the GitHub Pages workflow, so both hosts use
the same public-safe artifact. Every push to `public-clean` can trigger a new
Cloudflare deployment after the repository is connected.
