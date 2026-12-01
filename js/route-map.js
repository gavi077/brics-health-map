import {paths, projectPoint} from './geography.js';

const outlines = new Map(paths.filter(([code]) => code).map(([code, shape]) => {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [_, x, y] of shape.matchAll(/([0-9.]+),([0-9.]+)/g)) {
    box[0] = Math.min(box[0],Number(x));
    box[1] = Math.min(box[1],Number(y));
    box[2] = Math.max(box[2],Number(x));
    box[3] = Math.max(box[3],Number(y));
  }
  return [code,{shape,box:[box[0]-2,box[1]-2,box[2]-box[0]+4,box[3]-box[1]+4].join(' ')}];
}));

export function itineraryMap(route, label) {
  const points = route.places.map(place => projectPoint(place));
  const outline = outlines.get(route.country);
  const bounds = axis => [Math.min(...points.map(point => point[axis])), Math.max(...points.map(point => point[axis]))];
  const [minX,maxX] = bounds(0);
  const [minY,maxY] = bounds(1);
  const width = Math.max(maxX-minX, (maxY-minY)*1.9, .3)*1.38;
  const height = width/1.9;
  const x = (minX+maxX-width)/2;
  const y = (minY+maxY-height)/2;
  const normal = ([px,py]) => [((px-x)*360/width).toFixed(2), ((py-y)*190/height).toFixed(2)];
  const stations = points.map(normal);
  return `<svg class="itinerary-map" viewBox="0 0 360 190" role="img" aria-label="${label}">
    <svg viewBox="${x} ${y} ${width} ${height}" width="360" height="190" aria-hidden="true">
      <path class="itinerary-land" d="${outline.shape}"/>
    </svg>
    <path class="itinerary-grid" d="M0 47.5H360M0 95H360M0 142.5H360M72 0V190M144 0V190M216 0V190M288 0V190"/>
    <rect class="itinerary-inset" x="6" y="6" width="72" height="43" rx="4"/>
    <svg x="8" y="8" width="68" height="39" viewBox="${outline.box}" aria-hidden="true">
      <path class="itinerary-outline" d="${outline.shape}"/>
      <circle class="itinerary-inset-stop" cx="${points[0][0]}" cy="${points[0][1]}" r="1.2"/>
    </svg>
    <polyline class="itinerary-track" points="${stations.join(' ')}"/>
    <polyline class="itinerary-line" points="${stations.join(' ')}" pathLength="1"/>
    ${stations.map(([cx,cy],index)=>`<circle class="itinerary-stop" style="--step:${index}" cx="${cx}" cy="${cy}" r="8"/><text class="itinerary-stop" style="--step:${index}" x="${cx}" y="${cy}" dy=".35em">${index+1}</text>`).join('')}
  </svg>`;
}
