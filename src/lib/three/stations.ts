import type { SectionId } from "./story";

export type Station = {
  id: SectionId;
  /** World X position of the scene. Scenes sit along a line; the camera travels between them. */
  x: number;
  y: number;
  /** Camera distance when the chapter begins and when it ends. */
  far: number;
  near: number;
  /** Where the object sits on wide screens: 1 = right of the text, -1 = left, 0 = centre. */
  side: 1 | -1 | 0;
  background: string;
  dark: boolean;
  /** Portrait screens: extra distance and vertical framing (negative = object higher). */
  mobileZoom?: number;
  mobileLift?: number;
};

export const STATIONS: Station[] = [
  {
    id: "hero",
    x: 0,
    y: 0.15,
    far: 8.8,
    near: 6.2,
    side: 1,
    background: "#F8F5F0",
    dark: false,
    mobileZoom: 1.3,
    mobileLift: -0.17,
  },
  { id: "fabric", x: 20, y: 0, far: 8.6, near: 5.7, side: 1, background: "#F0E9E1", dark: false },
  { id: "knitted", x: 40, y: 0, far: 9, near: 6.6, side: -1, background: "#ECE2D5", dark: false },
  { id: "glass", x: 60, y: 0, far: 8.6, near: 6.2, side: 1, background: "#1C2E27", dark: true },
  { id: "chocolate", x: 80, y: 0, far: 9, near: 6.8, side: -1, background: "#1B1411", dark: true },
  {
    id: "experience",
    x: 100,
    y: 0.05,
    far: 7.4,
    near: 11,
    side: 0,
    background: "#F8F5F0",
    dark: false,
    mobileZoom: 1.15,
    mobileLift: 0.05,
  },
];
