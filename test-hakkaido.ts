import { tryResolveGeographicPlace } from './src/lib/geographicDatabase';
import { parseMultiLegJourney } from './src/lib/mapAnimationEngine';

console.log('hokkaido:', tryResolveGeographicPlace('hokkaido'));
console.log('hakkaido:', tryResolveGeographicPlace('hakkaido'));
console.log('sapporo:', tryResolveGeographicPlace('sapporo'));
console.log('hokadate:', tryResolveGeographicPlace('hokadate'));

const prompt = 'a map animation of hakkaido  to sapporo using royal enfield bike, than going from sapporo to hakodate using car, than going from hokadate to  akita using boat';
const legs = parseMultiLegJourney(prompt);
console.log('\nTotal legs found:', legs.length);
legs.forEach((l, idx) => {
  console.log(`Leg ${idx + 1}: ${l.origin.name} (${l.origin.lng}, ${l.origin.lat}) -> ${l.destination.name} (${l.destination.lng}, ${l.destination.lat}) by ${l.vehicle}`);
});
