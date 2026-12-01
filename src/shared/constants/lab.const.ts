/**
 * The homelab, for /homelab: the machines in the office rack and the closet, the VPS out front, and what
 * they run. Facts only (names, models, specs). Never an address, a port, a serial, a hostname inside the
 * house or anything else that locates a machine; `lab.const.spec.ts` looks for the obvious shapes. The two
 * addresses the page does show on purpose, the front desk's and the Minecraft server's, live in `SITE_CONFIG`.
 * From the approved Lab A2 mockup (2026-11-05); `[TODO: Morgan]` where he hasn't said yet.
 */

import type { Ps1ModelKey } from '../../app/lab-page/ps1/ps1-models';

export type LabMachineId = 'hoss' | 'switch' | 'jetkvm' | 'ups1' | 'nas' | 'pihole' | 'ups2' | 'vps';

/** Where a machine lives: the office rack, the closet shelf, or out front (the one public door). */
export type LabPlace = 'rack' | 'closet' | 'edge';

export interface LabSpec {
  term: string;
  detail: string;
}

export interface LabMachine {
  id: LabMachineId;
  place: LabPlace;
  /** The faceplate: its name in caps and a short line under it. */
  label: string;
  sub: string;
  /** Rack units, roughly: a 2U faceplate is taller. */
  height: 1 | 2;
  /** What's drawn on the faceplate's right end. */
  face?: 'vent' | 'bays' | 'ports' | 'screen';
  /** Power gear shows amber, everything else green. */
  led: 'green' | 'amber';
  /** Its low-poly model on the spec sheet's stage (`src/app/lab-page/ps1/ps1-models.ts`). */
  model: Ps1ModelKey;
  /** The spec sheet. */
  name: string;
  role: string;
  specs: readonly LabSpec[];
  runs: readonly string[];
}

export const LAB_MACHINES: readonly LabMachine[] = [
  {
    id: 'hoss', place: 'rack', label: 'BIG HOSS', sub: 'Proxmox host', height: 2, face: 'vent', led: 'green', model: 'hoss',
    name: 'BIG HOSS', role: 'the Proxmox host',
    specs: [
      { term: 'cpu', detail: 'AMD Threadripper 1920X, 12 cores' },
      { term: 'memory', detail: '64 GB DDR4-2666' },
      { term: 'gpu', detail: 'GTX 1660' },
      { term: 'storage', detail: '2 × 12 TB HGST in a ZFS mirror; 512 GB + 2 TB NVMe' },
      { term: 'board', detail: 'Gigabyte X399 Designare EX' },
      { term: 'extras', detail: 'an LSI SAS HBA in IT mode; a JetKVM on the console' },
      { term: 'power', detail: 'the rack UPS, shuts down in order' },
    ],
    runs: ['six guests, one job each', 'nightly guest backups', 'the subnet route', 'Uptime Kuma', 'Pi-hole', 'the Minecraft network', 'the photo vault'],
  },
  {
    id: 'switch', place: 'rack', label: 'FLEX MINI', sub: 'the office switch', height: 1, face: 'ports', led: 'green', model: 'switch',
    name: 'UniFi Flex Mini', role: 'the office switch',
    specs: [
      { term: 'ports', detail: '5 × gigabit' },
      { term: 'joins', detail: 'BIG HOSS and battlestation to the house' },
      { term: 'since', detail: 'October 2026' },
    ],
    runs: ['the office end of the network'],
  },
  {
    id: 'jetkvm', place: 'rack', label: 'JETKVM', sub: 'the KVM', height: 1, face: 'screen', led: 'green', model: 'jetkvm',
    name: 'JetKVM', role: 'the console, from anywhere',
    specs: [
      { term: 'is', detail: 'a small open-source IP KVM with a little screen' },
      { term: 'plugs into', detail: 'HDMI from the GPU, USB to the host' },
      { term: 'ATX board', detail: 'wired to the case\'s power and reset buttons' },
      { term: 'power', detail: 'its own charger, on the rack UPS' },
      { term: 'since', detail: 'November 2026' },
    ],
    runs: ['the console, BIOS included', 'a remote power button'],
  },
  {
    id: 'ups1', place: 'rack', label: 'UPS', sub: 'CyberPower 1500', height: 1, led: 'amber', model: 'ups',
    name: 'CyberPower CP1500', role: 'the rack UPS',
    specs: [
      { term: 'keeps up', detail: 'BIG HOSS, the switch, a Wi-Fi node, the KVM' },
      { term: 'talks to', detail: 'BIG HOSS over USB (NUT)' },
      { term: 'on outage', detail: 'guests stop in order, then the host' },
    ],
    runs: ['an ordered shutdown'],
  },
  {
    id: 'nas', place: 'closet', label: 'FALKENBURGHNAS', sub: 'Synology DS918+', height: 2, face: 'bays', led: 'green', model: 'nas',
    name: 'FalkenburghNAS', role: 'storage, backups, the media house',
    specs: [
      { term: 'model', detail: 'Synology DS918+, 16 GB' },
      { term: 'drives', detail: '2 × 8 TB IronWolf, 2 × 14 TB Exos (SHR-1)' },
      { term: 'cache', detail: '2 × 250 GB WD Red NVMe' },
      { term: 'backups', detail: 'snapshots, a nightly USB drive, and off-site' },
      { term: 'power', detail: 'the closet UPS' },
    ],
    runs: ['Jellyfin', 'the backup hub', 'the photo vault\'s originals'],
  },
  {
    id: 'ups2', place: 'closet', label: 'UPS', sub: 'APC 600', height: 1, led: 'amber', model: 'ups',
    name: 'APC Back-UPS 600', role: 'the closet UPS',
    specs: [
      { term: 'keeps up', detail: 'the NAS, the modem, a Wi-Fi node' },
      { term: 'talks to', detail: 'the NAS over USB' },
    ],
    runs: ['an ordered shutdown'],
  },
  {
    id: 'vps', place: 'edge', label: 'THE VPS', sub: 'one small droplet, the only public door', height: 1, led: 'green', model: 'vps',
    name: 'The VPS', role: 'the front door',
    specs: [
      { term: 'size', detail: '1 GB RAM, 25 GB disk' },
      { term: 'runs', detail: 'Caddy, HAProxy, CrowdSec and LiveKit' },
      { term: 'reaches home', detail: 'over Tailscale, nothing else' },
    ],
    runs: ['Caddy', 'HAProxy', 'the game relay', 'CrowdSec', 'LiveKit'],
  },
];

/**
 * Machines that are off the page for now but coming back, their faceplates and PS1 models kept (Morgan: the Pi is
 * "one of my favorites to look at"). The Pi 2 was the Pi-hole until November 2026, when Pi-hole moved into a
 * container on BIG HOSS; the board is between jobs. Move one back into `LAB_MACHINES` when it has a job again.
 */
export const LAB_PARKED_MACHINES: readonly LabMachine[] = [
  {
    id: 'pihole', place: 'closet', label: 'PI-HOLE', sub: 'Raspberry Pi 2', height: 1, led: 'green', model: 'pihole',
    name: 'Pi-hole', role: 'DNS for my devices',
    specs: [
      { term: 'board', detail: 'Raspberry Pi 2' },
      { term: 'does', detail: 'DNS and ad blocking for my own devices' },
    ],
    runs: ['Pi-hole'],
  },
];

/** The machine selected when the page loads (and in the prerendered HTML). */
export const LAB_DEFAULT_MACHINE: LabMachineId = 'hoss';

/** What the status Worker reports on (`SITE_CONFIG.labStatusUrl`): desk is the front desk (Authentik). */
export type LabStatusId = 'vtt' | 'jellyfin' | 'desk' | 'minecraft';

/**
 * "On the air": what friends, family and visitors can reach, under the front desk's row (which the page draws from
 * `SITE_CONFIG.frontDeskUrl`). A live one gets an up/down pill: from the status Worker (`statusId`), or, for the
 * Discord bot, from whether it's online in the server's widget feed (`via: 'discord'`, `DiscordSummary.botOnline`).
 * `behindDesk`: signed into through the front desk, so it wears that tag and has no link of its own. `server`: the
 * Minecraft network, shown by its public address (`SITE_CONFIG.minecraftAddress`) with a copy button and a count.
 */
export type LabOnAir = {
  name: string;
  what: string;
  behindDesk?: true;
  server?: true;
} & ({ state: 'live'; statusId: LabStatusId } | { state: 'live'; via: 'discord' } | { state: 'under-construction' });

export const LAB_ON_AIR: readonly LabOnAir[] = [
  { name: 'Foundry VTT', what: 'my Vampire: The Masquerade table', state: 'live', statusId: 'vtt', behindDesk: true },
  { name: 'Jellyfin', what: 'my movies and shows', state: 'live', statusId: 'jellyfin', behindDesk: true },
  { name: 'VideoJoker', what: 'the Discord bot, always on', state: 'live', via: 'discord' },
  { name: 'Minecraft', what: 'my Minecraft network, open to anyone: Java or Bedrock', state: 'live', statusId: 'minecraft', server: true },
  { name: 'my retro library', what: 'my collection of old games, dumped, and playable via browser', state: 'under-construction' },
];

/**
 * "Everything I'm running": one row each, with a line icon (an SVG path on a 24-unit grid, stroked).
 * A running one says where (`where`, and `box`, the machine it counts towards; none for what runs everywhere).
 */
export type LabService = {
  name: string;
  what: string;
  icon: string;
} & ({ state: 'running'; where: string; box: LabMachineId | null } | { state: 'under-construction' });

export const LAB_SERVICES: readonly LabService[] = [
  { name: 'Proxmox VE', what: 'one job per guest, each with its own firewall', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01' },
  { name: 'Jellyfin', what: 'movies and shows for friends and family', state: 'running', where: 'the NAS', box: 'nas',
    icon: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM10 8.5l5 3.5l-5 3.5z' },
  { name: 'Minecraft', what: 'Factions, Anarchy and a minigames lobby; Java and Bedrock', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M12 2l9 5v10l-9 5l-9-5V7zM12 12l9-5M12 12L3 7M12 12v10' },
  { name: 'Foundry VTT', what: 'my Vampire: The Masquerade table', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M12 2l9 5v10l-9 5l-9-5V7zM12 22V12M21 7l-9 5L3 7' },
  { name: 'Authentik', what: 'the front desk: one login for friends and family', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M14 10a4 4 0 1 0-4 4M10 14l-7 7M6 18l2 2M14 10h7v4' },
  { name: 'Immich', what: 'the family photo vault, behind the front desk', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M4 5h16v14H4zM4 16l4-4l4 4l3-3l5 5M15 9h.01' },
  { name: 'VideoJoker', what: 'the Discord bot, always on; it talks to the server too', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M4 5h16v11H9l-5 4z' },
  { name: 'Pi-hole', what: 'DNS and ad blocking for my devices', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M12 3l8 3v6c0 4.5-3.4 8.2-8 9c-4.6-.8-8-4.5-8-9V6z' },
  { name: 'Syncthing', what: 'my notes, synced between my devices', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9M18 3v4h-4M6 21v-4h4' },
  { name: 'Uptime Kuma', what: 'watches everything, pings my Discord', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M3 12h4l2-6l4 12l2-6h6' },
  { name: 'Homarr', what: 'my own dashboard, only I can reach it', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z' },
  { name: 'NUT', what: 'tells everything when the power goes', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M3 8h15v8H3zM21 11v2M7 11h4' },
  { name: 'Claude Code', what: 'does the lab\'s chores and writes me a daily digest', state: 'running', where: 'BIG HOSS', box: 'hoss',
    icon: 'M7 8h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM12 4v4M9.5 13h.01M14.5 13h.01' },
  { name: 'Caddy', what: 'the front door, HTTPS included', state: 'running', where: 'the VPS', box: 'vps',
    icon: 'M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18M14 12h.01' },
  { name: 'HAProxy', what: 'lets the game in the front door too', state: 'running', where: 'the VPS', box: 'vps',
    icon: 'M4 7h11l-3-3M20 17H9l3 3' },
  { name: 'LiveKit', what: 'voice and video at the table', state: 'running', where: 'the VPS', box: 'vps',
    icon: 'M15 10l5-3v10l-5-3zM3 7h12v10H3z' },
  { name: 'CrowdSec', what: 'turns away whoever is knocking too hard', state: 'running', where: 'the VPS', box: 'vps',
    icon: 'M12 3l8 3v6c0 4.5-3.4 8.2-8 9c-4.6-.8-8-4.5-8-9V6zM9.5 9.5l5 5M14.5 9.5l-5 5' },
  { name: 'Backups', what: 'snapshots, a nightly drive, and off-site', state: 'running', where: 'the NAS', box: 'nas',
    icon: 'M3 4h18v4H3zM5 8v12h14V8M10 12h4' },
  { name: 'Tailscale', what: 'the private network between it all', state: 'running', where: 'everywhere', box: null,
    icon: 'M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01' },
  { name: 'RomM', what: 'a retro library in the browser', state: 'under-construction',
    icon: 'M12 3a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM12 9v6M5 15h14v4H5z' },
];

/** The quiet row at the bottom: computers in the house that aren't part of the lab. */
export const LAB_AROUND_THE_HOUSE: readonly string[] = [
  'battlestation · Ryzen 7, RTX 3070',
  'Bambu Lab P1S',
  'ThinkPad X220, waiting for a job',
  '4 × Pi Zero',
];

const COUNT_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/** "19 things, on three boxes": the running rows, and the machines they run on (Tailscale, everywhere, adds none). */
export function runningSummary(services: readonly LabService[] = LAB_SERVICES): string {
  const running = services.filter(s => s.state === 'running');
  const boxes = new Set(running.map(s => s.box).filter(box => box !== null)).size;
  const things = `${running.length} ${running.length === 1 ? 'thing' : 'things'}`;
  return `${things}, on ${COUNT_WORDS[boxes] ?? boxes} ${boxes === 1 ? 'box' : 'boxes'}`;
}
