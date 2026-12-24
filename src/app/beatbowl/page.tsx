import { SculptureStudy } from "@/components/SculptureStudy";
import { beatBowlMedia as media } from "@/lib/projects";

export const metadata = { title: "Beat Bowl — Junu Lee" };

export default function BeatBowl() {
  return (
    <SculptureStudy
      slug="beat-bowl"
      date="May 2023"
      intro="I love knobs and faders. I wanted to see what would happen if I put four people around one instrument and let them figure out how to play a techno track together."
      animation="/projects/beat-bowl.mp4"
      poster="/projects/beat-bowl-study.jpg"
      chapters={[
        {
          label: "Concept",
          title: "A side for each player",
          text: [
            "I started with a pyramid. Each player gets a face of their own and a different part of the track to control. One person can change the kick while someone across the table plays with an arpeggiator or an effect.",
            "I wanted it to feel like a console in a sci-fi movie. I left some controls unlabeled so the first thing you’d do is turn a knob and listen.",
          ],
          media: [media.players],
        },
        {
          label: "Electronics",
          title: "One knob at a time",
          text: [
            "I used multiplexers to connect all four panels to one Arduino Pro Micro. At first, turning one knob made the readings on the others jump.",
            "I ran a separate ground wire from each control to a common point and added a dedicated 12 V supply. Once the signals were steady, I mapped the controls to Ableton Live over USB MIDI. I could finally hear each knob doing exactly what I’d asked it to do.",
          ],
          media: [media.test],
        },
        {
          label: "Playing together",
          title: "Finding a groove by accident",
          text: [
            "People crowded around the table and started experimenting. There was a lot of laughter. Every so often, four people who were still figuring out their own controls would land on something that sounded good together.",
            "In the next version, I’d make it easier to tell which part of the track belongs to each panel. I’d still leave a few knobs for people to discover by ear.",
          ],
          media: [media.session, media.live],
        },
      ]}
      tools={["Arduino Pro Micro (ATmega32U4)", "USB MIDI", "Electronics & wiring", "Soldering", "Ableton Live", "Resolume", "Fusion 360", "3D printing"]}
    />
  );
}
