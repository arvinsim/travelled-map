# Places that I have travelled

A world map of the places I have travelled to in my life.

**Live site:** https://arvinsim.github.io/travelled-map/

![World map with visited countries shaded and a dot on each place](docs/screenshot.png)

## Add a place

Add a line to [`src/data/my_travel.json`](src/data/my_travel.json):

```json
{ "name": "Osaka", "country": "Japan", "lat": 34.6937, "lng": 135.5023 }
```

Two optional fields appear when you click the place on the map:

- `"visited": ["2019", "2024-05"]`: when you were there, as a year or a year and month
- `"notes": "Best okonomiyaki"`: any text

For a new country, also add its [ISO 3166-1 numeric code](https://en.wikipedia.org/wiki/ISO_3166-1_numeric) to [`src/data/countries.json`](src/data/countries.json), so that it gets shaded. France is shaded without its overseas regions.

Then run `npm test`, which catches duplicates, missing country codes and coordinates outside the country.

## Development

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the site at http://localhost:3000 |
| `npm test` | Check the travel data |
| `npm run check` | Check formatting and lint (`npm run check -- --write` fixes most problems) |
| `npm run build` | Build for production |
| `npm run serve` | Preview the production build |

Every push to `main` runs the checks and deploys to GitHub Pages.

## Credits

Base map by [OpenFreeMap](https://openfreemap.org), with data from [OpenStreetMap](https://www.openstreetmap.org/copyright). Country outlines from [Natural Earth](https://www.naturalearthdata.com), through [world-atlas](https://github.com/topojson/world-atlas).
