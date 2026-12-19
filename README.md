# Explore South Carolina

This repository contains a static travel guide with 122 destinations. GitHub Pages serves the files in `docs/`. No build, API key, or custom domain is required. The website is an independent travel guide.

## Data sources and licensing

The website uses local files that contain OpenStreetMap geometry, building attributes, terrain elevation and geographic context. The browser renders the maps directly from these files. It does not need a live OpenStreetMap tile service or an Overpass API request.

© OpenStreetMap contributors. The OSM-derived map databases are subject to the [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [LICENSE-DATA.md](LICENSE-DATA.md) for the data license, attribution, reuse terms and the NSI publication note.

| Source | Data used |
| --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright), via [Geofabrik](https://download.geofabrik.de/north-america/us/south-carolina.html) | December 17, 2026 extract. Building footprints, roads, paths, parks, waterways, coastline, names and available height tags. |
| [USACE National Structure Inventory](https://www.hec.usace.army.mil/confluence/nsi/) | Public inventory height and story values matched to OSM building footprints. Some heights are estimates. |
| [USGS 3DEP](https://www.usgs.gov/3d-elevation-program/) | Public-domain 1/3 arc-second digital elevation models, resampled to the grids below. |
| [U.S. Census Bureau TIGER/Line®](https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html) | 2024 and 2025 water-body and boundary data. |
| [2024 Census Gazetteer](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2024.html) | Town and destination locations. |
| [Natural Earth](https://www.naturalearthdata.com/) and [Plotly county GeoJSON](https://github.com/plotly/datasets/blob/master/geojson-counties-fips.json) | Statewide map context. |
| Wikimedia Commons | Destination photographs. Individual credits and license links are in [docs/credits.html](docs/credits.html). |

**Publication note:** The 2026 NSI public API is available, but express permission to redistribute its attributes in the combined ODbL database has not been independently confirmed. Verify that source's redistribution terms before publishing the combined databases. See the NSI section of [LICENSE-DATA.md](LICENSE-DATA.md).

### Map databases

All six map databases and their separate terrain grids are in [`docs/city/`](docs/city/).

| Area | Geometry database | Terrain grid | Grid spacing |
| --- | --- | --- | ---: |
| Charleston area | [charleston.bin](docs/city/charleston.bin) | [charleston.dem](docs/city/charleston.dem) | 18 m |
| Greenville | [greenville.bin](docs/city/greenville.bin) | [greenville.dem](docs/city/greenville.dem) | 10 m |
| Myrtle Beach & Conway | [myrtle_beach.bin](docs/city/myrtle_beach.bin) | [myrtle_beach.dem](docs/city/myrtle_beach.dem) | 18 m |
| Columbia | [columbia.bin](docs/city/columbia.bin) | [columbia.dem](docs/city/columbia.dem) | 14 m |
| Congaree National Park | [congaree.bin](docs/city/congaree.bin) | [congaree.dem](docs/city/congaree.dem) | 10 m |
| Clemson University | [clemson.bin](docs/city/clemson.bin) | [clemson.dem](docs/city/clemson.dem) | 10 m |

The `.bin` files contain gzip-compressed UTF-8 JSON. Geometry coordinates use local offsets in decimeters. The building metadata includes height in meters, height source, available story count and OSM identification.

The `.dem` files contain gzip-compressed binary elevation grids. The header stores the grid dimensions, sample spacing and elevation scale. The [format specification](docs/city/format.txt) documents both file formats.

### Height estimates and data quality

The map uses available OSM building height tags, matched public NSI height values and estimates of three meters per story. A building with unknown height appears gray. Terrain elevation is separate from the building height. Grid spacing indicates the spacing of samples and is not a guarantee of elevation accuracy.

The maps are snapshots and do not update automatically. The statewide destination locations and regional boundaries are approximate. Some destination coordinates come from Wikipedia or manual estimates. The website is intended for travel planning.

## Publish with GitHub Pages

1. Create a GitHub repository, for example `explore-sc`. A public repository works with GitHub Free. Use a public repository only if you intend to share the files publicly.
2. Upload this README, `LICENSE-DATA.md` and the entire `docs` folder to the root of the repository. Commit to `main`. Confirm that `docs/index.html` exists.
3. Open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**.
4. Select **main** and **/docs**. Click **Save**.
5. Check the deployment in **Actions**. When it finishes, use **Visit site** in **Settings → Pages**.

The published site is approximately 45 MiB. The [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) currently allow sites up to 1 GB, with a soft bandwidth limit of 100 GB per month.

The usual address is `https://YOUR-USERNAME.github.io/explore-sc/`. Replace the username and repository name as needed. Later commits to `main` update the site.

## Test locally

From the repository root, run `python3 -m http.server 8000`. Open `http://localhost:8000/docs/`. On Windows, you can use `py -m http.server 8000`.

Select **Destinations**. Search for Charleston City Market, select the result, and click the highlighted marker. Use **Reset map** to return to the full state.

## Maintenance

Keep file names and relative paths intact. The directory uses `guides.js` and `app.js`. The map uses `atlas.js` and `locations.js`. Keep the destination names in both data sets identical. The map artwork is inline in `index.html`.

Keep LICENSE-DATA.md and the image, map, and font credits in [credits.html](docs/credits.html) and [OFL.txt](docs/OFL.txt). Map locations are approximate.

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
