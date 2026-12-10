// A traffic light standing on the page's road. It is red until its group gets data-go="true".
const WIDTH = 16;
const HEIGHT = 40;

interface TrafficLightProps {
  /** the road's middle at this light */
  x: number;
  y: number;
  roadWidth: number;
  /** +1 when the free margin is to the right of the road, -1 when it is to the left */
  outward: 1 | -1;
  pageWidth: number;
  ref: (node: SVGGElement | null) => void;
}

export function TrafficLight({ x, y, roadWidth, outward, pageWidth, ref }: TrafficLightProps) {
  const scale = Math.max(0.6, roadWidth / 40);
  const half = (WIDTH / 2) * scale;
  // Beside the road where there is room; on narrow phones it stays on screen, over the road's edge.
  const post = Math.min(pageWidth - half - 1, Math.max(half + 1, x + outward * (roadWidth / 2 + half - 2)));

  return (
    <g ref={ref} data-go="false" className="group">
      {/* stop line across the road */}
      <path d={`M${x - roadWidth / 2 + 2} ${y} h${roadWidth - 4}`} strokeWidth={4} className="stroke-[#ff2d3d] transition-colors group-data-[go=true]:stroke-[#2fe37a]" />
      <g transform={`translate(${post} ${y}) scale(${scale})`}>
        <rect x={-WIDTH / 2} y={-HEIGHT - 4} width={WIDTH} height={HEIGHT} rx="4" fill="#111214" stroke="#f2c230" strokeWidth="1.5" />
        <rect x="-1.5" y="-4" width="3" height="8" fill="#9aa1a9" />
        <circle cy={-HEIGHT + 3} r="4.5" className="fill-[#ff2d3d] drop-shadow-[0_0_5px_#ff2d3d] group-data-[go=true]:fill-[#451319] group-data-[go=true]:drop-shadow-none" />
        <circle cy={-HEIGHT / 2 - 4} r="4.5" fill="#463a10" />
        <circle cy={-11} r="4.5" className="fill-[#10391f] group-data-[go=true]:fill-[#2fe37a] group-data-[go=true]:drop-shadow-[0_0_5px_#2fe37a]" />
      </g>
    </g>
  );
}
