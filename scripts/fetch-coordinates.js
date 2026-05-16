const fs = require('fs');
const https = require('https');

const MAPS_API_BASE = 'https://maps-service.churchofjesuschrist.org/api/maps/v2/locations';

async function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function fetchClusters(layer, token) {
  const url = `${MAPS_API_BASE}/clusters?extent=-180,-74.49641311694307,180,74.49641311694307&zoom=2&layers=${layer}&emphasize=false&icon=1,1&token=${token}`;
  console.log(`Fetching ${layer}...`);
  return fetchJson(url);
}

async function fetchTempleDetails(unitNumber, token) {
  const url = `${MAPS_API_BASE}/TEMPLE:${unitNumber}?token=${token}`;
  return fetchJson(url);
}

async function main() {
  const temples = JSON.parse(fs.readFileSync('data/temples-full-list.json', 'utf8'));
  const coordinateMap = {};

  console.log('Fetching cluster data for all temple types...');

  const layers = [
    { name: 'TEMPLE', token: 'lschs2' },
    { name: 'TEMPLE__ANNOUNCED', token: 'cg34nr' },
    { name: 'TEMPLE__CONSTRUCTION', token: 'p1eyr5' },
    { name: 'TEMPLE__RENOVATION', token: '4hh52p' },
    { name: 'TEMPLE__OPENING_SOON', token: 'hlfvr4' }
  ];

  for (const layer of layers) {
    try {
      const clusters = await fetchClusters(layer.name, layer.token);

      for (const cluster of clusters) {
        if (!cluster.dispersed && cluster.locations.length === 1) {
          const location = cluster.locations[0];
          const unitNumber = parseInt(location.split(':')[1]);

          if (!coordinateMap[unitNumber]) {
            coordinateMap[unitNumber] = {
              lat: cluster.coordinates[1],
              lng: cluster.coordinates[0]
            };
          }
        }
      }

      console.log(`  ${layer.name}: Found coordinates for ${Object.keys(coordinateMap).length} temples so far`);

      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`Error fetching ${layer.name}:`, error.message);
    }
  }

  const templesWithCoordinates = temples.map(temple => {
    const coords = coordinateMap[temple.unitNumber];

    if (coords) {
      return {
        ...temple,
        coordinates: coords
      };
    }

    return temple;
  });

  const withCoords = templesWithCoordinates.filter(t => t.coordinates);
  const withoutCoords = templesWithCoordinates.filter(t => !t.coordinates);

  console.log(`\nResults:`);
  console.log(`  Temples with coordinates: ${withCoords.length}`);
  console.log(`  Temples without coordinates: ${withoutCoords.length}`);

  if (withoutCoords.length > 0) {
    console.log(`\nTemples missing coordinates:`);
    withoutCoords.slice(0, 10).forEach(t => {
      console.log(`  - ${t.name} (${t.status})`);
    });
    if (withoutCoords.length > 10) {
      console.log(`  ... and ${withoutCoords.length - 10} more`);
    }
  }

  fs.writeFileSync(
    'data/temples-with-coordinates.json',
    JSON.stringify(templesWithCoordinates, null, 2)
  );

  console.log(`\nSaved to data/temples-with-coordinates.json`);
}

main().catch(console.error);
