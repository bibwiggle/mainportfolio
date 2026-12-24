import { SculptureStudy } from "@/components/SculptureStudy";
import { helmetMedia as media } from "@/lib/projects";

export const metadata = { title: "Doki Helmet — Junu Lee" };

export default function DokiHelmet() {
  return (
    <SculptureStudy
      slug="doki-helmet"
      korean="도깨비"
      date="October 2025"
      animation={media.turntable.src}
      poster="/projects/helmet-study.webp"
      chapters={[
        {
          label: "Design",
          title: "The mouth is the visor",
          text: [
            "I borrowed an idea from Power Rangers Dino Thunder. The wearer’s eyes sit behind the open mouth of the creature. That left the upper half of the helmet free for the Dokkaebi’s face and horns.",
            "For the opening sequence, I looked at the way the armor panels move in Iron Man and how the visor lifts in Titanfall. I wanted the cheek panels and chin to move separately.",
          ],
          media: [media.visor, media.cad],
        },
        {
          label: "Mechanical design",
          title: "Opening the face",
          text: [
            "I designed a four-bar linkage to sweep the cheek panels outward in an arc. A bevel gear changes the direction of rotation to open and close the chin.",
            "I 3D printed the lower half of the helmet to test those movements together. The prototype shows how the panels move, and the CAD views show the parts that drive them.",
          ],
          media: [media.prototype, media.linkage, media.gear],
        },
      ]}
      tools={["Fusion 360", "3D printing", "Mechanical design", "Fabrication", "Arduino", "Electronics & wiring"]}
    />
  );
}
