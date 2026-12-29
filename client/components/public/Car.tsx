import { useId } from "react";
import styles from "./car.module.css";

/** Iste vrednosti kao `BodyType` na serveru. */
export type CarBody =
  | "hatchback"
  | "sedan"
  | "wagon"
  | "suv"
  | "coupe"
  | "minivan"
  | "pickup"
  | "van";

interface BodyShape {
  wheels: [number, number];
  /** Veći točkovi podižu vozilo od puta. */
  wheelScale?: number;
  shadow: { cx: number; rx: number };
  /** Vrh fara, odakle kreće snop svetla. */
  beam: string;
  outline: string;
  lower: string;
  roof: string;
  glass: string;
  glare: string;
  seams: string;
  trims: string;
  headlight: string;
  taillight: string;
}

const BODIES: Record<CarBody, BodyShape> = {
  sedan: {
    wheels: [226, 794],
    shadow: { cx: 505, rx: 480 },
    beam: "M952 160 L1500 92 V300 L952 186 Z",
    outline:
      "M38 226 C28 176 46 150 128 138 L236 120 C310 58 396 28 536 28 C660 28 732 60 806 120 C892 128 952 144 966 184 C974 208 972 228 966 244 C962 256 950 260 934 260 H70 C50 260 41 250 38 226 Z",
    lower:
      "M34 196 C200 208 780 206 970 194 C973 212 971 230 966 244 C962 256 950 260 934 260 H70 C50 260 41 250 38 226 C36 214 34 204 34 196 Z",
    roof: "M250 112 C318 58 400 36 536 36 C652 36 724 64 790 114 C716 72 650 50 536 50 C410 50 326 72 250 112 Z",
    glass:
      "M272 122 C334 76 404 56 512 54 V122 Z M532 54 C632 55 694 80 752 122 H532 Z",
    glare:
      "M330 122 L392 70 C414 64 434 60 452 58 L384 122 Z M600 122 L640 66 C656 70 668 75 680 80 L650 122 Z",
    seams:
      "M522 128 V244 M280 130 C290 160 300 190 330 236 M752 128 C748 170 738 206 712 244",
    trims:
      "M452 146 h46 v9 h-46 Z M560 146 h46 v9 h-46 Z M724 118 C726 100 744 96 766 100 L772 120 Z M146 150 h34 v30 h-34 Z",
    headlight:
      "M906 146 C936 150 956 162 962 182 L918 176 C908 170 904 158 906 146 Z",
    taillight: "M40 170 C46 156 60 150 84 148 L78 178 L37 184 Z",
  },
  suv: {
    wheels: [226, 780],
    wheelScale: 1.16,
    shadow: { cx: 505, rx: 480 },
    beam: "M954 126 L1500 58 V280 L954 158 Z",
    outline:
      "M44 214 C36 160 40 108 60 84 L104 -16 C114 -34 138 -42 180 -42 H540 C590 -42 624 -30 652 0 L724 76 L880 86 C928 90 954 104 962 140 C970 170 970 200 966 222 C962 236 950 240 934 240 H70 C54 240 46 232 44 214 Z",
    lower:
      "M41 176 H969 C970 194 969 208 966 222 C962 236 950 240 934 240 H70 C54 240 46 232 44 214 C42 200 41 188 41 176 Z",
    roof: "M106 -18 C116 -34 140 -42 180 -42 H540 C590 -42 624 -30 652 0 L668 17 C626 -10 590 -24 540 -24 H180 C146 -24 122 -22 106 -18 Z",
    glass:
      "M94 74 L128 0 C134 -10 150 -14 176 -14 H300 V74 Z M318 -14 H480 V74 H318 Z M500 -14 H538 C576 -14 606 -4 630 20 L682 74 H500 Z",
    glare:
      "M356 74 L404 -14 H450 L404 74 Z M552 74 L592 -4 C606 2 616 8 626 17 L598 74 Z",
    seams: "M490 82 V226 M309 82 V170 M690 82 V170",
    trims:
      "M414 104 h48 v10 h-48 Z M522 104 h48 v10 h-48 Z M650 72 C650 50 668 44 696 50 L702 76 Z M118 108 h36 v32 h-36 Z M170 -58 H550 V-50 H170 Z M196 -52 h16 v12 h-16 Z M506 -52 h16 v12 h-16 Z",
    headlight:
      "M882 104 C926 106 946 116 954 140 L900 138 C888 132 882 120 882 104 Z",
    taillight: "M62 86 L86 86 L80 150 L42 152 C43 124 48 100 62 86 Z",
  },
  wagon: {
    wheels: [226, 794],
    shadow: { cx: 505, rx: 480 },
    beam: "M952 160 L1500 92 V300 L952 186 Z",
    outline:
      "M42 226 C34 180 40 140 62 118 L128 44 C148 28 200 22 280 22 H536 C650 22 728 58 804 120 C892 128 952 144 966 184 C974 208 972 228 966 244 C962 256 950 260 934 260 H70 C50 260 42 250 42 226 Z",
    lower:
      "M38 194 C200 206 780 206 970 194 C973 212 971 230 966 244 C962 256 950 260 934 260 H70 C50 260 42 250 42 226 C39 214 38 204 38 194 Z",
    roof: "M134 42 C160 28 210 26 280 26 H536 C648 26 722 62 788 114 C714 68 650 42 536 42 H280 C210 42 165 40 134 42 Z",
    glass:
      "M126 116 L168 62 C186 52 220 48 270 48 H300 V116 Z M318 48 H500 V116 H318 Z M520 48 C626 50 690 76 748 116 H520 Z",
    glare:
      "M350 116 L400 48 H446 L400 116 Z M596 116 L634 60 C650 64 662 69 674 75 L644 116 Z",
    seams:
      "M510 122 V244 M309 122 C309 170 318 206 336 236 M750 122 C746 168 738 206 712 244",
    trims:
      "M440 144 h46 v9 h-46 Z M560 144 h46 v9 h-46 Z M720 114 C722 96 740 92 762 96 L768 116 Z M140 146 h34 v30 h-34 Z M210 8 H540 V15 H210 Z M230 14 h14 v10 h-14 Z M506 14 h14 v10 h-14 Z",
    headlight:
      "M906 146 C936 150 956 162 962 182 L918 176 C908 170 904 158 906 146 Z",
    taillight: "M60 128 L88 124 L80 178 L39 184 C41 160 48 142 60 128 Z",
  },
  coupe: {
    wheels: [236, 780],
    shadow: { cx: 505, rx: 452 },
    beam: "M926 164 L1470 96 V304 L926 190 Z",
    outline:
      "M70 228 C60 186 76 160 140 142 L232 126 C320 70 400 50 510 50 C620 50 700 78 772 130 C860 136 922 150 938 188 C946 210 944 230 938 244 C934 256 922 260 906 260 H102 C82 260 74 250 70 228 Z",
    lower:
      "M66 200 C220 212 760 210 942 198 C945 214 943 232 938 244 C934 256 922 260 906 260 H102 C82 260 74 250 70 228 C68 218 66 208 66 200 Z",
    roof: "M246 120 C330 74 410 56 510 56 C614 56 692 82 756 126 C688 90 616 70 510 70 C414 70 330 88 246 120 Z",
    glass:
      "M282 130 C330 98 372 84 420 78 V130 Z M440 76 C464 74 486 74 510 74 C602 76 664 98 716 130 H440 Z",
    glare:
      "M330 130 L374 90 L400 82 L364 130 Z M500 130 L548 77 C564 79 576 82 590 85 L552 130 Z",
    seams: "M430 136 V236 M724 136 C718 176 706 210 686 244",
    trims:
      "M466 156 h50 v9 h-50 Z M688 126 C690 108 708 104 730 108 L736 128 Z M160 160 h30 v28 h-30 Z M72 138 L156 126 V136 L80 150 Z",
    headlight:
      "M872 150 C908 156 928 166 934 186 L888 180 C876 174 870 162 872 150 Z",
    taillight: "M74 178 C80 164 96 158 120 154 L112 184 L68 192 Z",
  },
  minivan: {
    wheels: [232, 776],
    shadow: { cx: 500, rx: 446 },
    beam: "M918 148 L1460 80 V296 L918 176 Z",
    outline:
      "M62 228 C52 160 62 90 84 62 L108 20 C122 2 160 -6 220 -6 H470 C600 -6 690 40 780 112 C862 122 916 140 934 182 C944 208 942 230 936 244 C932 256 920 260 904 260 H92 C72 260 64 250 62 228 Z",
    lower:
      "M58 188 C200 198 760 198 938 192 C943 212 941 232 936 244 C932 256 920 260 904 260 H92 C72 260 64 250 62 228 C59 214 58 200 58 188 Z",
    roof: "M114 20 C130 4 165 -2 220 -2 H470 C596 -2 684 42 764 106 C684 54 596 14 470 14 H220 C170 14 140 14 114 20 Z",
    glass:
      "M106 104 L134 36 C150 24 180 20 220 20 H276 V104 Z M294 20 H466 V104 H294 Z M486 20 C584 26 650 60 710 108 L700 112 H486 Z",
    glare:
      "M330 104 L384 20 H430 L378 104 Z M560 112 L606 42 C620 48 632 54 644 61 L612 112 Z",
    seams:
      "M476 112 V244 M285 112 V216 M285 160 H476 M716 116 C716 164 706 206 684 244",
    trims:
      "M300 128 h46 v9 h-46 Z M500 128 h46 v9 h-46 Z M684 106 C686 88 704 84 726 88 L732 108 Z M112 130 h32 v30 h-32 Z",
    headlight:
      "M858 126 C898 134 920 148 930 176 L878 168 C866 160 858 144 858 126 Z",
    taillight: "M78 74 L100 74 L94 150 L58 156 C59 122 64 94 78 74 Z",
  },
  pickup: {
    wheels: [210, 790],
    wheelScale: 1.16,
    shadow: { cx: 500, rx: 484 },
    beam: "M958 130 L1504 62 V284 L958 162 Z",
    outline:
      "M28 214 V104 C28 96 34 92 42 92 H372 L390 4 C394 -18 408 -30 440 -30 H570 C606 -30 634 -20 656 6 L716 80 L884 90 C932 94 958 108 966 142 C974 172 974 200 970 222 C966 236 954 240 938 240 H54 C38 240 28 232 28 214 Z",
    lower:
      "M28 176 H973 C974 194 973 208 970 222 C966 236 954 240 938 240 H54 C38 240 28 232 28 214 Z",
    roof: "M394 -6 C400 -22 412 -30 440 -30 H570 C606 -30 634 -20 656 6 L668 20 C634 -4 606 -14 570 -14 H440 C416 -14 404 -12 394 -6 Z",
    glass:
      "M400 78 L414 10 C416 0 424 -4 438 -4 H506 V78 Z M526 -4 H568 C600 -4 624 6 642 28 L682 78 H526 Z",
    glare:
      "M426 78 L466 -4 H498 L460 78 Z M568 78 L606 4 C618 9 627 15 635 22 L606 78 Z",
    seams: "M516 86 V226 M384 92 V226 M690 86 V170",
    trims:
      "M450 106 h44 v10 h-44 Z M542 106 h44 v10 h-44 Z M652 76 C652 54 670 48 698 54 L704 80 Z M28 92 H376 V102 H28 Z",
    headlight:
      "M890 108 C932 110 952 120 960 144 L906 142 C894 136 888 124 890 108 Z",
    taillight: "M29 110 H52 V164 H29 Z",
  },
  van: {
    wheels: [214, 792],
    shadow: { cx: 500, rx: 480 },
    beam: "M944 150 L1490 82 V294 L944 178 Z",
    outline:
      "M34 226 V-20 C34 -42 44 -50 66 -50 H600 C650 -50 682 -34 712 2 L790 96 C876 108 944 124 960 170 C970 200 970 226 964 244 C960 256 948 260 932 260 H64 C42 260 34 248 34 226 Z",
    lower:
      "M34 194 H966 C969 214 968 232 964 244 C960 256 948 260 932 260 H64 C42 260 34 248 34 226 Z",
    roof: "M38 -30 C42 -44 52 -50 66 -50 H600 C650 -50 682 -34 712 2 L722 14 C686 -22 650 -34 600 -34 H66 C52 -34 44 -34 38 -30 Z",
    glass: "M566 -12 H604 C640 -12 662 -2 684 22 L744 92 H566 Z",
    glare: "M610 92 L650 4 C662 10 672 18 682 28 L648 92 Z",
    seams: "M546 -34 V244 M310 -34 V244 M754 100 C752 160 742 206 718 244",
    trims:
      "M480 120 h48 v10 h-48 Z M576 120 h48 v10 h-48 Z M704 90 C704 62 722 56 748 62 L754 94 Z",
    headlight:
      "M880 126 C924 134 946 150 954 178 L902 172 C888 162 880 146 880 126 Z",
    taillight: "M35 60 H54 V170 H35 Z",
  },
  hatchback: {
    wheels: [252, 745],
    shadow: { cx: 497, rx: 404 },
    beam: "M878 156 L1420 88 V296 L878 182 Z",
    outline:
      "M104 230 C94 180 104 142 122 124 L176 48 C196 26 250 14 350 14 H470 C570 14 630 50 694 114 C792 122 872 138 890 178 C900 206 898 228 892 244 C888 256 878 260 862 260 H134 C114 260 106 250 104 230 Z",
    lower:
      "M100 196 C260 206 720 204 896 192 C899 212 897 230 892 244 C888 256 878 260 862 260 H134 C114 260 106 250 104 230 C102 218 100 206 100 196 Z",
    roof: "M186 48 C210 28 260 20 350 20 H470 C560 20 616 52 674 108 C612 62 560 34 468 34 H350 C270 34 220 40 186 48 Z",
    glass:
      "M190 114 L230 58 C256 46 300 42 356 42 H410 V114 Z M430 42 H468 C540 44 592 74 638 114 H430 Z",
    glare:
      "M286 114 L336 42 H380 L332 114 Z M498 114 L532 52 C546 56 556 61 568 67 L544 114 Z",
    seams:
      "M420 120 V244 M240 120 C250 160 270 196 340 236 M640 120 C638 170 628 206 606 244",
    trims:
      "M352 140 h44 v9 h-44 Z M456 140 h44 v9 h-44 Z M610 112 C612 94 630 90 652 94 L658 114 Z M150 146 h32 v28 h-32 Z",
    headlight:
      "M832 140 C862 146 880 158 886 178 L842 172 C834 166 830 154 832 140 Z",
    taillight: "M118 132 L146 128 L140 176 L102 182 C104 160 110 142 118 132 Z",
  },
};

interface CarProps {
  body?: CarBody;
  /** Ugao točkova u stepenima; promena ih zavrti do nove vrednosti. */
  wheelAngle?: number;
  /** Točkovi se okreću bez prestanka (npr. dok traje prijava). */
  isMoving?: boolean;
  /** Dodatni SVG sloj u istim koordinatama (linije ka delovima). */
  children?: React.ReactNode;
  viewBox?: string;
  className?: string;
}

const SPOKES = [0, 72, 144, 216, 288];

/** Tačka u kojoj točak dodiruje put; od nje se menja veličina. */
const GROUND_Y = 319;

interface WheelProps {
  x: number;
  angle: number;
  scale?: number;
}

function Wheel({ x, angle, scale = 1 }: WheelProps) {
  return (
    <g
      transform={`translate(${x} ${GROUND_Y}) scale(${scale}) translate(${-x} ${-GROUND_Y})`}
    >
      <path d={`M${x - 80} 256 A80 80 0 0 1 ${x + 80} 256 Z`} fill="#111318" />
      <circle cx={x} cy={254} r={65} fill="#1c1e24" />
      <g className={styles.wheel} style={{ transform: `rotate(${angle}deg)` }}>
        <circle cx={x} cy={254} r={42} fill="#e8e8ec" />
        {SPOKES.map((turn) => (
          <path
            key={turn}
            d={`M${x - 5} 250 L${x - 9} 216 H${x + 9} L${x + 5} 250 Z`}
            fill="#6d707a"
            transform={`rotate(${turn} ${x} 254)`}
          />
        ))}
        <circle cx={x} cy={254} r={9} fill="#1c1e24" />
      </g>
    </g>
  );
}

/** Auto sa strane, okrenut udesno. Boje i farovi prate okvir u kom se nalazi. */
export function Car({
  body = "sedan",
  wheelAngle = 0,
  isMoving = false,
  children,
  viewBox = "0 0 1000 340",
  className = "",
}: CarProps) {
  const beamId = useId();
  const shape = BODIES[body];

  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      className={`${styles.car} ${isMoving ? styles.moving : ""} ${className}`}
    >
      <defs>
        <linearGradient id={beamId}>
          <stop offset="0" stopColor="#ffec9c" />
          <stop offset="1" stopColor="#ffec9c" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={shape.beam} fill={`url(#${beamId})`} className={styles.beam} />
      <ellipse {...shape.shadow} cy="316" ry="13" fill="var(--car-shadow)" />
      <g className={styles.body}>
        <path d={shape.outline} fill="var(--car)" />
        <path d={shape.lower} fill="var(--car-shade)" />
        <path d={shape.roof} fill="var(--car-light)" />
        <path d={shape.glass} fill="#14202b" />
        <path d={shape.glare} fill="#4c6b80" />
        <path
          d={shape.seams}
          fill="none"
          stroke="var(--car-shade)"
          strokeWidth="4"
        />
        <path d={shape.trims} fill="var(--car-shade)" />
        <path d={shape.headlight} fill="#fff4cf" />
        <path d={shape.taillight} fill="#c21f2b" />
      </g>
      {shape.wheels.map((x) => (
        <Wheel key={x} x={x} angle={wheelAngle} scale={shape.wheelScale} />
      ))}
      {children}
    </svg>
  );
}
