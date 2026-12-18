# Explore South Carolina

This repository contains a static travel guide with 122 destinations. GitHub Pages serves the files in `docs/`. No build, API key, or custom domain is required.

## Publish with GitHub Pages

1. Create a GitHub repository, for example `explore-sc`. A public repository works with GitHub Free. Use a public repository only if you intend to share the files publicly.
2. Upload this README and the entire `docs` folder to the root of the repository. Commit to `main`. Confirm that `docs/index.html` exists.
3. Open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**.
4. Select **main** and **/docs**. Click **Save**.
5. Check the deployment in **Actions**. When it finishes, use **Visit site** in **Settings → Pages**.

The usual address is `https://YOUR-USERNAME.github.io/explore-sc/`. Replace the username and repository name as needed. Later commits to `main` update the site.

## Test locally

From the repository root, run `python3 -m http.server 8000`. Open `http://localhost:8000/docs/`. On Windows, you can use `py -m http.server 8000`.

Select **Destinations**. Search for Charleston City Market, select the result, and click the highlighted marker. Use **Reset map** to return to the full state.

## Maintenance

Keep file names and relative paths intact. The directory uses `guides.js` and `app.js`. The map uses `atlas.js` and `locations.js`. Keep the destination names in both data sets identical. The map artwork is inline in `index.html`. Keep the order of existing entries stable because saved stops use numeric IDs.

Saved stops stay in browser storage on the site origin. A new domain starts with an empty list. No visitor data is included here.

Keep the image, map, and font credits in [credits.html](docs/credits.html) and [OFL.txt](docs/OFL.txt). Map locations are approximate.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
