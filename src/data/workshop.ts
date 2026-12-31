export const maker = { name: 'Darshan Shah', tagline: 'Always building something.', identity: 'Engineer, maker and explorer.' };
export const honeywellRole = {
  employer: 'Honeywell Intelligrated',
  dates: '2020-Current',
  title: 'Advanced Robotics Software Engineer',
};
export const profiles = {
  GitHub: 'https://github.com/dshah003',
  Medium: 'https://medium.com/@darshan.rajvi.shah',
  LinkedIn: 'https://www.linkedin.com/in/darshan-shah',
  YouTube: 'https://youtube.com/@bird.eye.perspective',
};
export const sections = [
  { slug: 'workshop', title: 'Workshop', intro: 'Robots, retro screens, and a little backyard curiosity. Browse the project sketchbook.' },
  { slug: 'lab', title: 'Lab', intro: 'Move a joint, follow the tip, and see how two rotations shape a robot arm’s reach.' },
  { slug: 'beyond-the-bench', title: 'Beyond the Bench', intro: 'Drone flying, hiking, travel, and gardening.' },
  { slug: 'journey', title: 'Journey', intro: 'Follow DASH through the projects, awards and engineering roles that shaped my work in robotics.' },
  { slug: 'about', title: 'About', intro: 'I’m Darshan Shah, an engineer, maker and explorer. Welcome to my personal workshop.' },
] as const;
export const projects = [
  { slug: 'mark-five', name: 'Mark Five AMR', category: 'Mobile robotics', featured: true, art: 'rover' },
  { slug: 'code-as-policy', name: 'Code as Policy: From Language to Motion', category: 'Robot arms', featured: true, art: 'arm' },
  { slug: 'backyard-birdwatch', name: 'Backyard Birdwatch', category: 'Backyard nature', featured: true, art: 'bird' },
  { slug: 'reconstruct-anything', name: 'ReConstructAnything', category: '3D reconstruction', featured: false, image: { src: '/projects/reconstruct-anything/card.webp', width: 600, height: 430, alt: 'Top-down view of a 3D point cloud of a room rebuilt from a walkthrough video, with red dots tracing the path the camera walked.', note: 'RUN OUTPUT' } },
  { slug: 'retrotv', name: 'RetroTV', category: 'Retro electronics', featured: true, art: 'tv' },
  { slug: 'arc-reactor', name: 'Arc Reactor', category: 'Desk electronics', featured: false, image: { src: '/projects/arc-reactor/card.webp', width: 600, height: 430, alt: 'The arc reactor lit cyan, with copper motor windings around a ring of LEDs and a round screen showing the time.', note: 'PHOTO' } },
  { slug: 'wifi-mapping', name: 'WiFi Mapping', category: 'Radio sensing', featured: false },
  { slug: 'aurora-alert', name: 'Aurora Alert', category: 'Space weather', featured: false },
  { slug: 'seed-chamber', name: 'Seed Chamber', category: 'Gardening', featured: false },
] as const;
export type Project = typeof projects[number];
/** Splits a CamelCase name where a line break reads naturally (ReConstruct|Anything). */
export const nameParts = (name: string) => name.split(/(?<=[a-z]{4})(?=[A-Z][a-z]{3,})/);
