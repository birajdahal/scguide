# Data licenses and attribution

Explore South Carolina is an independent travel guide. It uses map data, elevation data, building attributes and other geographic information from the sources below.

## OpenStreetMap-derived databases

© OpenStreetMap contributors.

The OpenStreetMap-derived databases in `docs/city/*.bin` are subject to the [Open Data Commons Open Database License (ODbL), version 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Any database rights held by this project in these derivatives are offered under ODbL 1.0. Rights in individual database contents remain subject to their applicable source terms. See the USACE note below concerning the combined data.

- [OpenStreetMap copyright and license](https://www.openstreetmap.org/copyright)
- [OpenStreetMap Foundation attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)
- [Geofabrik South Carolina extract](https://download.geofabrik.de/north-america/us/south-carolina.html)

The source extract used for these maps is dated December 17, 2026. The project selects features for each map area, converts geographic coordinates to local map coordinates, adds compatible geographic information, and compresses the results for use in the browser.

The six complete map databases are distributed in machine-readable form in [`docs/city/`](docs/city/). They use gzip-compressed JSON. The [format specification](docs/city/format.txt) describes how to recover the geometry and associated attributes. The [credits page](docs/credits.html) also provides direct download links.

You may use, copy, modify and redistribute the OSM-derived databases under the applicable ODbL terms. In particular, retain attribution and license notices. When you publicly use a derivative database, comply with the ODbL share-alike and database-access requirements, including Sections 4.4 and 4.6. Keep the relevant attribution visible in maps that you publish.

## Additional geographic data

| Source | Use in this project | Terms and attribution |
| --- | --- | --- |
| U.S. Geological Survey (USGS), [3D Elevation Program](https://www.usgs.gov/3d-elevation-program/) | Ground elevation and terrain shading in `docs/city/*.dem`. | Public domain. USGS makes 3DEP products available without use restrictions. Credit the USGS as the source. |
| U.S. Army Corps of Engineers (USACE), [National Structure Inventory (NSI)](https://www.hec.usace.army.mil/confluence/nsi/) | Public inventory attributes used to estimate building heights and ground elevations. | See the note below. Credit the USACE National Structure Inventory. |
| U.S. Census Bureau, [TIGER/Line® Shapefiles](https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html) | Water bodies and geographic boundaries from the 2024 and 2025 releases. | U.S. Government data in the public domain. Credit the U.S. Census Bureau. |
| U.S. Census Bureau, [2024 Gazetteer Files](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2024.html) | Approximate destination coordinates. | U.S. Government data in the public domain. Credit the U.S. Census Bureau. |
| [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) | Roads and geographic context on the statewide map. | Public domain. Made with Natural Earth. |
| [Plotly county GeoJSON](https://github.com/plotly/datasets/blob/master/geojson-counties-fips.json) | County outlines used for the statewide map. | Source: Plotly datasets. The upstream repository has an [MIT license](https://github.com/plotly/datasets/blob/master/LICENSE). Retain applicable upstream notices. |

The separate USGS elevation grids retain their public-domain status. This notice does not impose new restrictions on public-domain source data.

### USACE National Structure Inventory

The building layer combines OSM footprints and attributes with values obtained from the public NSI API. It also uses height estimates based on the number of stories. No restricted NSI mission-partner dataset was used.

The [2022 NSI FAQ](https://www.hec.usace.army.mil/confluence/nsi/technicalreferences/2022/frequently-asked-questions) confirms that the public version can be released to the general public. The [2026 release notes](https://www.hec.usace.army.mil/confluence/nsi/technicalreferences/2026/release-notes) and [2026 API reference](https://www.hec.usace.army.mil/confluence/nsi/technicalreferences/2026/api-reference-guide) document public access to the updated inventory.

**Publication note:** An express grant of redistribution rights for the 2026 NSI attributes has not been independently confirmed. Confirm that these attributes can be redistributed in the ODbL-derived databases before public release of the combined files. Alternatively, omit the NSI-derived attributes and retain OSM building geometry and OSM-based height estimates. This note records an unresolved source-license question. It does not add a restriction to rights already granted under ODbL.

## Photographs and typefaces

Photographs are from Wikimedia Commons. Each photograph retains its own license. The [photo credits](docs/credits.html) identify the source file, creator and license. Some photographs have been resized, cropped or converted to WebP. Preserve attribution, modification notices and any applicable share-alike requirements when redistributing those images.

DM Sans is distributed under the SIL Open Font License 1.1. See [`docs/OFL.txt`](docs/OFL.txt).

## Scope

This notice covers geographic data and identifies the licenses of the bundled third-party assets. It does not grant a separate license to the website's original application code, logo or editorial content. Links to external visitor guides do not grant rights to copy the content on those sites.

## Accuracy and independence

The maps are simplified visualizations intended for travel planning. Building heights, coordinates, paths, structures and elevations can be approximate, incomplete or outdated. They are not suitable for surveying, engineering, emergency navigation or legal boundary determinations.

Explore South Carolina is not affiliated with or endorsed by OpenStreetMap, the U.S. Geological Survey, the U.S. Army Corps of Engineers, the U.S. Census Bureau or the other data providers.
