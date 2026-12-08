export const faceNames = ["front", "right", "back", "left", "top", "bottom"] as const;
export type FaceName = (typeof faceNames)[number];

export type TourScene = {
  label: string;
  /** Direction the visitor faces first, in degrees */
  yaw: number;
  /** Six square photos that make a cube around the visitor */
  faces: Record<FaceName, string>;
};

export type Tour = { scenes: TourScene[]; sample?: boolean };

/** A stand-in tour for trying the viewer on your own computer. Never shown on the live site. */
export const sampleToursOn = () =>
  process.env.SAMPLE_TOURS === "1" && !process.env.VERCEL;

const face = (name: FaceName) => `/api/sample-tour/${name}`;
const sampleFaces = {
  front: face("front"), right: face("right"), back: face("back"),
  left: face("left"), top: face("top"), bottom: face("bottom"),
};

export const sampleTour: Tour = {
  sample: true,
  scenes: [
    { label: "Bedroom", yaw: 110, faces: sampleFaces },
    { label: "Window side", yaw: 20, faces: sampleFaces },
  ],
};

export const tourFor = (room: { tour: Tour | null }): Tour | null =>
  room.tour ?? (sampleToursOn() ? sampleTour : null);
