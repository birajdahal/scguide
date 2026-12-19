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

Keep file names and relative paths intact. The directory uses `guides.js` and `app.js`. The map uses `atlas.js` and `locations.js`. Keep the destination names in both data sets identical. The map artwork is inline in `index.html`.


Keep the image, map, and font credits in [credits.html](docs/credits.html) and [OFL.txt](docs/OFL.txt). Map locations are approximate.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 3D maps

Select **3D Maps** and choose Charleston area, Greenville, Myrtle Beach & Conway, Columbia, Congaree National Park, or Clemson University. Use **CCU** to go to Coastal Carolina University. Select a building to check the height source. Some heights are estimates. Gray buildings have no height data.

Keep all six .bin files and all six .dem files in docs/city/. Use an HTTP server for local tests. Direct file access can block map downloads. Use a current browser with DecompressionStream support. See docs/credits.html for data sources and docs/city/format.txt for the file format.

In 3D, hold the right mouse button and drag or use the rotation arrows. Drag the Tilt slider to change the viewing angle. Select N to restore the default view. The Greenville map includes Furman University and Bob Jones University. The Charleston map includes North Charleston, Daniel Island and Mount Pleasant.

Columbia opens at the University of South Carolina. Congaree opens at the Boardwalk Loop. Orange marks the boardwalk and green marks other trails. 

## Terrain and markers

Relief controls vertical exaggeration. Select 1× to show the natural elevation scale. Congaree opens at 4×. The center elevation and building heights remain in meters at every setting. See docs/credits.html for the USGS source and docs/city/format.txt for the elevation grid format.

Destination symbols match the legend. Purple circles indicate towns and islands. Gold triangles indicate state parks. Dark diamonds indicate attractions.

## Map controls

Use Change city to select a map. Each map has four shortcuts. Select Airport on the Myrtle Beach map to see the terminal. Coverage extends south into Surfside Beach.

The map shows crossings as part of the base road and path network. It also shows piers and boardwalks. Falls Park uses terrain shading. See docs/credits.html and docs/city/format.txt for data sources.

The 3D Maps button opens Myrtle Beach Boardwalk on the first visit. It retains the selected map until page reload. Keep home.js and home.css alongside index.html. Falls Park uses terrain shading without decorative waterfall symbols.

The three map tabs share the same panel height. On phones, tap the magnifying glass to search the active map.

Clemson opens at the university. The map includes Central, Pendleton and part of Lake Hartwell. The city of Anderson is outside the map. The Clemson elevation grid has 10 m spacing. Select Explore by Region to move that heading to the top of the screen.
