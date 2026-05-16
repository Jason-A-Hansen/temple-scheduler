const fs = require('fs');

const templesList = JSON.parse(fs.readFileSync('data/temples-full-list.json', 'utf8'));
const clusterData = JSON.parse(fs.readFileSync('data/clusters-operating.json', 'utf8'));

const coordinateMap = {};

clusterData.forEach(cluster => {
  if (!cluster.dispersed && cluster.locations.length === 1) {
    const unitNumber = parseInt(cluster.locations[0].split(':')[1]);
    coordinateMap[unitNumber] = {
      lat: cluster.coordinates[1],
      lng: cluster.coordinates[0]
    };
  }
});

const templesWithCoordinates = templesList.map(temple => {
  const coords = coordinateMap[temple.unitNumber];

  const result = {
    tosId: temple.tosId,
    name: temple.name,
    slug: temple.slug,
    city: temple.city,
    stateRegion: temple.stateRegion,
    country: temple.country,
    status: temple.status,
    location: temple.location
  };

  if (coords) {
    result.coordinates = coords;
  }

  return result;
});

const withCoords = templesWithCoordinates.filter(t => t.coordinates);
const withoutCoords = templesWithCoordinates.filter(t => !t.coordinates);
const operating = templesWithCoordinates.filter(t => t.status === 'operating');
const operatingWithCoords = operating.filter(t => t.coordinates);

console.log('Results:');
console.log('  Total temples:', templesWithCoordinates.length);
console.log('  With coordinates:', withCoords.length);
console.log('  Without coordinates:', withoutCoords.length);
console.log('  Operating temples:', operating.length);
console.log('  Operating with coords:', operatingWithCoords.length);

fs.writeFileSync(
  'data/temples.json',
  JSON.stringify(templesWithCoordinates, null, 2)
);

console.log('\nSaved to data/temples.json');

if (operatingWithCoords.length < operating.length) {
  console.log(`\nWarning: ${operating.length - operatingWithCoords.length} operating temples missing coordinates`);
  console.log('These temples may appear on dispersed clusters in the map API');
}
