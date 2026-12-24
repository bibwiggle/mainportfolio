import { SculptureStudy } from "@/components/SculptureStudy";
import { MercuryInteraction } from "@/components/MercuryInteraction";
import { mercuryMedia as media } from "@/lib/projects";

export const metadata = { title: "Spiritual Mercury — Junu Lee" };

export default function SpiritualMercury() {
  return (
    <SculptureStudy
      slug="spiritual-mercury"
      date="March 2026"
      intro="I wanted an object from the future to feel ancient. Its mirrored parts turn around a fixed spine, their reflections pooling and separating like liquid mercury."
      shortcut={{ href: "#refraction", label: "Spin the sculpture" }}
      animation="/mp4/Comp_1_mobile_576_60.mp4"
      poster="/projects/mercury-study.webp"
      chapters={[
        {
          label: "Prototype",
          title: "A still center",
          text: [
            "The metal bar running through the sculpture came from an old bed frame. It gave me a rigid spine for the parts that needed to stay still while the outer forms turned.",
            "The first video shows the sculpture on its mount. In the second, I tested the LEDs on their own.",
          ],
          media: [media.prototype, media.led],
        },
        {
          label: "Mechanical design",
          title: "Driving the ring",
          text: [
            "A conventional axle would have occupied the space I needed for the spine. I designed a hubless gear with a track around its edge and printed a mount to hold a set of guide wheels.",
            "The wheels grip the track and keep the ring stable as a NEMA 17 stepper motor turns it. That leaves the center open for the fixed assembly.",
          ],
          media: [media.gear, media.assembly, media.mount],
        },
        {
          label: "Visual study",
          title: "Morphing the sculpture",
          text: [
            "I imagined the sculpture holding more energy than it could contain. As that energy becomes unstable, the rigid parts start to glow and stretch, as if the light were pushing them out of shape.",
            "I brought the 3D model I made in Blender into TouchDesigner. I used MediaPipe tracking to morph the forms in real time and linked the visuals to Ableton Live.",
          ],
          media: [media.digital],
        },
        {
          id: "refraction",
          label: "Interactive study",
          title: "Bending the light",
          text: [
            "For the animation on my homepage, I turned the same model on its side and wrote a shader that bends light through the overlapping parts.",
            "Brush across the sculpture to set it spinning. Watch how the edges of one piece split into color through the next.",
          ],
          media: <MercuryInteraction />,
          link: { href: "/animation", label: "Open refraction studio" },
        },
      ]}
      tools={["Fusion 360", "Blender", "3D printing", "NEMA 17 stepper motor", "Mechanical design", "Fabrication", "TouchDesigner", "MediaPipe", "Ableton Live", "Three.js", "GLSL"]}
    />
  );
}
