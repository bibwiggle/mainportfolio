import { SculptureStudy } from "@/components/SculptureStudy";
import { dancheongMedia as media } from "@/lib/projects";

export const metadata = { title: "Dancing Dancheong — Junu Lee" };

export default function DancingDancheong() {
  return (
    <SculptureStudy
      slug="dancing-dancheong"
      korean="단청"
      date="2023–2026"
      animation={media.motion.src}
      poster="/projects/dancheong-study.webp"
      chapters={[
        {
          label: "December 2023",
          title: "The first mechanism",
          text: [
            "I started with a small flower and left the petals flat and unfinished. I wanted to see how the repeating pattern would change as the petals moved on different axes.",
            "That first prototype moved more smoothly than the larger version I built for my thesis. It gave me a reference for how the finished piece should move.",
          ],
          media: [media.cad, media.first],
        },
        {
          label: "May 2024",
          title: "Thesis exhibition",
          text: [
            "For the exhibition, I scaled up the mechanism and gave the petals a reflective finish. The heavier petals needed more torque. The motors could move them, but the motion lost some of the fluidity of the smaller build.",
            "I was still fabricating parts when I needed to be polishing them. I ran out of time to get the mirror finish I wanted or to test the whole assembly at full size.",
          ],
          media: [media.exhibition, media.mechanism],
        },
        {
          id: "current-prototype",
          label: "2026",
          title: "Current prototype",
          text: [
            "This time I’m testing the mechanism at full scale, with the weight of the petals in place. The close-up shows how they move, and the photo shows the gearbox housing behind them.",
            "I’m working on the finish separately. I’ve learned to use cutting compound to polish the surface toward the mirror finish I wanted for the exhibition.",
          ],
          media: [media.prototype, media.petals, media.gearbox],
        },
      ]}
      tools={["Arduino Pro Micro", "Electronics & wiring", "Stepper motors & drivers", "Fusion 360", "3D printing", "Spray paint & top coat"]}
    />
  );
}
