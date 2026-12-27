interface Point { x: number; y: number }

// All coordinates are local CSS pixels. SVG strokes and CSS motion paths share
// one origin, even when labels wrap, or the receiver moves under the keys.
export function providerRoutes(tiktok: Point, twitch: Point, sdk: Point, output: Point) {
  const down = output.y > sdk.y;
  const span = output.x - twitch.x;
  const joint = down
    ? { x: output.x, y: sdk.y }
    : { x: output.x - Math.max(30, span * .38), y: output.y };
  const start = ({ x, y }: Point) => 'M' + x + ' ' + y;
  const end = 'L' + joint.x + ' ' + joint.y;

  function elbow(port: Point, lane: number, turn: number) {
    const radius = Math.min(22, (lane - port.x) / 2, Math.abs(joint.y - port.y) / 2);
    return start(port) + 'H' + (lane - radius) +
      'Q' + lane + ' ' + port.y + ' ' + lane + ' ' + (port.y + turn * radius);
  }

  // In the stacked deck TikTok enters from the right. Twitch takes the
  // inner lane, leaving the left face of the junction free for the SDK.
  const bend = 16;
  const outer = joint.x + bend;
  const paths = {
    tiktok: down
      ? elbow(tiktok, outer, 1) + 'V' + (joint.y - bend) + 'Q' + outer + ' ' + joint.y + ' ' + joint.x + ' ' + joint.y
      : elbow(tiktok, joint.x, 1) + end,
    twitch: (down ? elbow(twitch, joint.x, 1) : start(twitch)) + end,
    sdk: (down ? start(sdk) : elbow(sdk, joint.x, -1)) + end,
  };
  const bridge = 'L' + output.x + ' ' + output.y;
  return {
    direction: down ? 'down' : 'across',
    joint,
    wires: { ...paths, bridge: start(joint) + bridge },
    signals: { tiktok: paths.tiktok + bridge, twitch: paths.twitch + bridge },
  };
}
