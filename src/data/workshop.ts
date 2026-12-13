export const maker = { name: 'Darshan Shah', tagline: 'Always building something.', identity: 'Engineer, maker and explorer.' };
export const profiles = {
  GitHub: 'https://github.com/dshah003',
  Medium: 'https://medium.com/@darshan.rajvi.shah',
  LinkedIn: 'https://www.linkedin.com/in/darshan-shah',
  YouTube: 'https://youtube.com/@bird.eye.perspective',
};
export const sections = [
  { slug: 'workshop', title: 'Workshop', intro: 'Robots, retro screens, and a little backyard curiosity. Browse the project sketchbook.' },
  { slug: 'lab', title: 'Lab', intro: 'Move a joint, follow the tip, and see how two rotations shape a robot arm’s reach.' },
  { slug: 'field-notes', title: 'Field Notes', intro: 'Writing from the workbench. Read Darshan’s published notes on Medium.' },
  { slug: 'beyond-the-bench', title: 'Beyond the Bench', intro: 'Drone flying, hiking, travel, and gardening. Explore the view from above on YouTube.' },
  { slug: 'journey', title: 'Journey', intro: 'Follow Darshan’s professional journey on LinkedIn.' },
  { slug: 'about', title: 'About', intro: 'I’m Darshan Shah, an engineer, maker and explorer. Welcome to my personal workshop.' },
] as const;
export const projects = [
  { slug: 'mark-v-amr', name: 'MARK V AMR', category: 'Mobile robotics', featured: true, art: 'rover' },
  { slug: 'retrotv', name: 'RetroTV', category: 'Retro electronics', featured: true, art: 'tv' },
  { slug: 'backyard-birdwatch', name: 'Backyard Birdwatch', category: 'Backyard nature', featured: true, art: 'bird' },
  { slug: 'talking-to-robots', name: 'Talking to Robots (SO-101)', category: 'Robot arms', featured: true, art: 'arm' },
  { slug: 'arc-reactor', name: 'Arc Reactor', category: 'Desk electronics', featured: false },
  { slug: 'reconstruct-anything', name: 'ReConstructAnything', category: '3D reconstruction', featured: false },
  { slug: 'wifi-mapping', name: 'WiFi Mapping', category: 'Radio sensing', featured: false },
  { slug: 'aurora-alert', name: 'Aurora Alert', category: 'Space weather', featured: false },
  { slug: 'seed-chamber', name: 'Seed Chamber', category: 'Gardening', featured: false },
] as const;
export type Project = typeof projects[number];
