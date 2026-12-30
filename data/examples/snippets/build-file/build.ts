import { defineBuild, filesIn } from 'thane/build';

type Station = { slug: string; name: string; height: number; lifts: string[] };
const stations: Station[] = JSON.parse(filesIn('content/stations.json')[0]!.text);

const textOf = ({ name, height, lifts }: Station): string => `---
title: ${name}
height: ${height}
---

${name} is ${height} m above the sea.

${lifts.map((lift) => `- ${lift}`).join('\n')}
`;

export default defineBuild({
  texts: Object.fromEntries(stations.map((one) => [`stations/${one.slug}.md`, textOf(one)])),
});
