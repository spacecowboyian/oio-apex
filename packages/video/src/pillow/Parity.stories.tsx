import type { Meta, StoryObj } from "@storybook/react-vite";
import { fontStack } from "../theme";

const rows = [
  ["Lower Third", "Rendered", "Held frame checked; entrance and exit still need full-frame review"],
  ["Caption Card", "Rendered", "Held frame checked; boundary and full caption set pending"],
  ["Event Date Tag", "Rendered", "Uses the shared Pillow label timeline; visual review pending"],
  ["Venue Tag", "Rendered", "Uses the shared Pillow label timeline; visual review pending"],
  ["Chapter Marker", "Rendered", "Uses the shared Pillow label timeline; visual review pending"],
  ["Travel Map", "Rendered", "Pillow preview available; visual review pending"],
  ["Social Link", "Pending", "Icon knockout has no Pillow renderer yet"],
  ["Run HUD", "Pending", "Row, count-up, and cone assets have no Pillow renderer yet"],
  ["Parts List", "Pending", "Appearance and recap animations have no Pillow renderer yet"],
  ["Race Leaderboard", "Pending", "Board variants and run sequences have no Pillow renderer yet"],
] as const;

const Parity = () => <div style={{ color: "white", fontFamily: fontStack("helvetica"), maxWidth: 900 }}>
  <h1>Pillow export coverage</h1>
  <p>Each Pillow story plays an MP4 encoded from frames drawn by <code>pillow/render.py</code>.
    Component stories play interactive browser compositions. The local studio exports supported clips with Pillow and FFmpeg. An export is not a parity approval;
    compare motion stages and output on the same props before replacing a production renderer.</p>
  <table style={{ borderCollapse: "collapse", width: "100%" }}>
    <thead><tr>{["Video component", "Pillow export", "Verification"].map(x =>
      <th key={x} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #777" }}>{x}</th>)}</tr></thead>
    <tbody>{rows.map(([name, status, note]) => <tr key={name}>
      <td style={{ padding: 10, borderBottom: "1px solid #444" }}>{name}</td>
      <td style={{ padding: 10, borderBottom: "1px solid #444" }}>{status}</td>
      <td style={{ padding: 10, borderBottom: "1px solid #444" }}>{note}</td>
    </tr>)}</tbody>
  </table>
</div>;

const meta: Meta<typeof Parity> = { title: "Video/Export Coverage", component: Parity };
export default meta;
export const Coverage: StoryObj<typeof Parity> = {};
