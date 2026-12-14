type Person = {
  x: number;
  y: number;
  size: number;
  skin: string;
  hair: string;
  shirt: string;
  style: "swoop" | "curl" | "hijab" | "bun" | "spiky" | "bob" | "fade";
  prop?: "tube" | "flask" | "wave" | "camera";
  flip?: boolean;
  glasses?: boolean;
  back?: boolean;
};

const people: Person[] = [
  {
    x: 6,
    y: 60,
    size: 0.79,
    skin: "#aa856e",
    hair: "#212441",
    shirt: "#637ca8",
    style: "curl",
    back: true,
  },
  {
    x: 128,
    y: 45,
    size: 0.88,
    skin: "#ddad93",
    hair: "#30344f",
    shirt: "#708bac",
    style: "bob",
    back: true,
  },
  {
    x: 256,
    y: 72,
    size: 0.75,
    skin: "#cf9a80",
    hair: "#595586",
    shirt: "#527cab",
    style: "hijab",
    back: true,
  },
  {
    x: 365,
    y: 35,
    size: 0.89,
    skin: "#94664e",
    hair: "#353149",
    shirt: "#838aaa",
    style: "fade",
    back: true,
  },
  {
    x: 488,
    y: 60,
    size: 0.81,
    skin: "#dbab91",
    hair: "#3f5680",
    shirt: "#646896",
    style: "spiky",
    back: true,
  },
  {
    x: 602,
    y: 31,
    size: 0.87,
    skin: "#b77d67",
    hair: "#30304a",
    shirt: "#598ca9",
    style: "bun",
    back: true,
  },
  {
    x: 723,
    y: 48,
    size: 0.81,
    skin: "#e1b399",
    hair: "#375475",
    shirt: "#6486a9",
    style: "swoop",
    back: true,
  },
  {
    x: 838,
    y: 65,
    size: 0.8,
    skin: "#a7785c",
    hair: "#3f466d",
    shirt: "#668f99",
    style: "hijab",
    back: true,
  },
  {
    x: 940,
    y: 37,
    size: 0.92,
    skin: "#c7896b",
    hair: "#303b62",
    shirt: "#63799d",
    style: "curl",
    back: true,
  },
  {
    x: 1080,
    y: 62,
    size: 0.8,
    skin: "#ddb68e",
    hair: "#485173",
    shirt: "#6a8bb6",
    style: "fade",
    back: true,
  },
  {
    x: 1196,
    y: 42,
    size: 0.88,
    skin: "#d59d7b",
    hair: "#414768",
    shirt: "#5e77a5",
    style: "bob",
    back: true,
  },
  {
    x: 1334,
    y: 62,
    size: 0.8,
    skin: "#a06e59",
    hair: "#4c5482",
    shirt: "#768faa",
    style: "hijab",
    back: true,
  },
  {
    x: -36,
    y: 101,
    size: 1.03,
    skin: "#a36f53",
    hair: "#2b2855",
    shirt: "#8979ce",
    style: "curl",
    prop: "flask",
    glasses: true,
  },
  {
    x: 82,
    y: 113,
    size: 0.99,
    skin: "#f4c5a3",
    hair: "#333c60",
    shirt: "#67a7bb",
    style: "swoop",
    prop: "tube",
    flip: true,
  },
  {
    x: 207,
    y: 90,
    size: 1.08,
    skin: "#efb38f",
    hair: "#6c68b7",
    shirt: "#727fbd",
    style: "hijab",
    prop: "flask",
    glasses: true,
  },
  {
    x: 340,
    y: 110,
    size: 1.01,
    skin: "#cb8c69",
    hair: "#333551",
    shirt: "#5498a5",
    style: "spiky",
    prop: "camera",
    flip: true,
  },
  {
    x: 466,
    y: 101,
    size: 1.05,
    skin: "#f6c4a4",
    hair: "#40385a",
    shirt: "#7a92ce",
    style: "bun",
    prop: "tube",
    glasses: true,
    flip: true,
  },
  {
    x: 762,
    y: 106,
    size: 1.03,
    skin: "#b77d60",
    hair: "#34324b",
    shirt: "#7e81c9",
    style: "curl",
    prop: "flask",
    glasses: true,
  },
  {
    x: 885,
    y: 96,
    size: 1.05,
    skin: "#edb595",
    hair: "#388699",
    shirt: "#5da9ae",
    style: "hijab",
    prop: "wave",
    flip: true,
  },
  {
    x: 1013,
    y: 117,
    size: 1.02,
    skin: "#e2aa85",
    hair: "#5c4b70",
    shirt: "#6f94c9",
    style: "fade",
    prop: "tube",
    flip: true,
  },
  {
    x: 1140,
    y: 86,
    size: 1.1,
    skin: "#f4c8a9",
    hair: "#353c67",
    shirt: "#8f82d8",
    style: "bob",
    prop: "flask",
    glasses: true,
    flip: true,
  },
  {
    x: 1280,
    y: 104,
    size: 1.02,
    skin: "#9f6e58",
    hair: "#2f324f",
    shirt: "#65b4b5",
    style: "swoop",
    prop: "wave",
  },
];

const hairShapes = {
  swoop:
    "M18 72 Q8 52 18 31 Q30 10 53 13 Q86 0 103 26 Q115 43 99 58 L94 70 Q83 63 82 47 Q57 61 31 51 L27 74 Z",
  curl: "M17 67 Q4 60 12 49 Q3 39 15 31 Q11 17 28 16 Q31 4 45 9 Q56 -2 68 9 Q83 3 89 16 Q105 14 103 31 Q116 37 105 48 Q109 63 97 67 L91 52 Q81 56 76 44 Q64 53 54 47 Q47 56 36 49 Q30 63 23 57 L23 70Z",
  hijab:
    "M12 103 Q16 85 13 65 Q11 37 25 20 Q44 0 68 9 Q95 16 101 44 Q103 74 113 108 L84 126 L42 129Z",
  bun: "M17 73 Q6 52 18 33 Q27 14 46 16 Q47 -2 65 0 Q85 1 85 21 Q105 30 101 57 L94 72 L88 49 Q76 45 67 30 Q53 52 26 55 L24 76 Z",
  spiky:
    "M19 69 L12 40 L23 41 L18 20 L32 24 L35 10 L49 19 L61 7 L67 18 L83 10 L83 23 L101 21 L96 36 L107 43 L97 70 L90 55 Q75 51 70 42 Q47 57 30 54 L25 72Z",
  bob: "M9 93 Q16 75 13 56 Q8 21 43 11 Q75 1 93 22 Q105 35 102 66 Q102 87 110 99 Q90 103 82 95 L31 103 Q17 103 9 93Z",
  fade: "M17 67 Q8 45 21 29 Q25 19 40 21 Q43 3 64 11 Q87 2 101 22 Q110 32 98 46 L94 68 L87 45 Q63 50 37 39 L26 48 L25 69Z",
};

function PersonArt({ person: p, index }: { person: Person; index: number }) {
  const hijab = p.style === "hijab";
  const prop = p.prop ?? (["reagent", "laptop", "tube", "flask", "camera"] as const)[index % 5];
  const liquid = ["#b5dcd0", "#bec8f0", "#e9bfcf", "#efd3b2", "#b4dce9"][Math.floor(index / 2) % 5];
  const faceWidth = [0.91, 1.04, 0.96, 1.09, 0.99][index % 5];
  const eyes = index % 4;
  const smile = index % 3;
  const expression = index % 5;
  return (
    <g
      transform={`translate(${p.x} ${p.y}) scale(${p.size})`}
      className={p.back ? "crowd-back" : undefined}
    >
      <g transform={p.flip ? "translate(116 0) scale(-1 1)" : undefined}>
        <g
          className="crowd-person"
          style={{ animationDelay: `${-index * 0.39}s` }}
          stroke="#10192e"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={hairShapes[p.style]} fill={p.hair} />
          <path d="M44 87 L41 106 L29 111 L58 137 L85 111 L72 104 L71 88Z" fill={p.skin} />
          <path
            d="M47 102 Q33 105 20 116 Q10 123 9 141 L4 187 H105 L101 137 Q98 123 88 117 L77 104 Q63 116 47 102Z"
            fill="var(--coat)"
          />
          <path d="M49 105 Q64 116 77 105 L82 185 H54Z" fill={p.shirt} />
          <path
            d="M44 104 L29 118 L45 124 L36 135 L62 158 L49 107 M79 106 L89 119 L81 125 L90 137 L70 157 L76 109 M24 146 L23 187 M92 149 L97 187"
            fill="none"
          />
          <path
            d="M18 137 Q22 119 40 116 M29 153 L28 178"
            stroke="#f8fdff"
            strokeWidth="3"
            opacity=".54"
            fill="none"
          />
          <path d="M74 150 H89 V164 Q82 168 75 163Z" fill="#ccdded" />
          <path d="M85 153 L83 161" stroke={p.shirt} />
          {!hijab && (
            <path
              d="M26 61 Q14 57 17 71 Q19 80 28 79 M89 64 Q101 58 99 71 Q97 80 89 81"
              fill={p.skin}
            />
          )}
          <path
            d={
              hijab
                ? "M29 48 Q35 32 56 29 Q78 34 85 53 L88 71 Q84 96 58 99 Q30 98 27 73Z"
                : "M26 52 Q46 18 86 35 L93 57 L91 73 Q88 96 61 100 Q32 100 26 75Z"
            }
            fill={p.skin}
            transform={`translate(${59 * (1 - faceWidth)} 0) scale(${faceWidth} 1)`}
          />
          {!hijab && (
            <path
              d={
                p.style === "bob"
                  ? "M17 64 Q10 38 27 23 Q52 3 77 17 Q103 26 97 62 Q89 56 82 40 Q54 60 24 54Z"
                  : hairShapes[p.style]
              }
              fill={p.hair}
            />
          )}
          {hijab && (
            <path
              d="M23 54 Q31 24 54 22 Q85 25 94 61 M25 80 Q30 104 61 106 Q82 103 89 88 M39 105 Q48 116 66 115"
              fill="none"
              stroke="#c0b8ff"
              strokeOpacity=".47"
            />
          )}
          <path d="M41 63 Q46 60 51 62 M70 62 Q74 60 78 62" fill="none" strokeWidth="1.55" />
          <g className="crowd-eyes">
            {expression === 2 || expression === 4 ? (
              <path d="M42 71 Q47 64 53 70" fill="none" strokeWidth="1.8" />
            ) : (
              <ellipse
                cx={46 + eyes}
                cy={68 + (eyes % 2)}
                rx={1.8 + eyes * 0.24}
                ry={2.7 + eyes * 0.35}
                fill="#121928"
                stroke="none"
              />
            )}
            {expression === 2 ? (
              <path d="M70 70 Q74 65 79 70" fill="none" strokeWidth="1.8" />
            ) : (
              <ellipse
                cx={77 - eyes * 0.65}
                cy={68 + (eyes % 2)}
                rx={1.5 + eyes * 0.19}
                ry={2.4 + eyes * 0.29}
                fill="#121928"
                stroke="none"
              />
            )}
          </g>
          <path d="M65 70 Q65 74 69 77 Q67 80 63 79" fill="none" strokeWidth="1.4" opacity=".7" />
          <path
            d={
              expression === 0
                ? "M54 85 Q61 90 69 84"
                : [
                    "M50 84 Q59 90 68 83 Q65 94 58 94 Q53 93 50 84Z",
                    "M48 85 Q58 91 69 84 Q65 97 57 96 Q52 94 48 85Z",
                    "M51 86 Q60 90 70 82 Q67 94 60 95 Q55 95 51 86Z",
                  ][smile]
            }
            fill={expression === 0 ? "none" : "#171a30"}
            strokeWidth="1.25"
          />
          {expression !== 0 && (
            <path
              d={smile === 2 ? "M55 88 Q62 90 67 85" : "M53 87 Q61 90 66 86"}
              fill="none"
              stroke="#fff1dc"
              strokeWidth="1.8"
            />
          )}
          {index % 7 === 0 && (
            <path d="M48 82q6-6 11-2 5-4 11 2-5 5-11 1-6 4-11-1z" fill={p.hair} stroke="none" />
          )}
          {index % 5 === 2 && (
            <path d="M39 77h.1m4 2h.1m4-2h.1m28 0h.1m4 2h.1" stroke="#825965" strokeWidth="1.6" />
          )}
          <path d="M33 78 L39 80 M78 80 L84 77" stroke="#ec9092" strokeWidth="3" opacity=".75" />
          {p.glasses ? (
            <path
              d="M26 61 Q40 56 54 61 L57 70 L61 70 L64 61 Q78 57 92 62 L91 75 Q86 82 71 80 Q65 79 63 73 H55 Q51 81 40 80 Q28 79 27 73Z"
              fill="#aff3ff"
              fillOpacity=".21"
              stroke="#153553"
              strokeWidth="2.6"
            />
          ) : (
            <path
              d="M30 57 Q58 53 91 57 L92 72 Q85 80 67 76 L60 70 L54 76 Q36 81 28 72Z"
              fill="#b4edff"
              fillOpacity=".16"
              stroke="#284a68"
              strokeWidth="1.8"
            />
          )}
          <path d="M35 64 L40 60 M69 64 L75 60" stroke="#dafaff" strokeWidth="1.7" opacity=".75" />
          {prop && (
            <g className="crowd-hand">
              <path
                d="M91 139 Q107 148 113 130 L121 111 L133 118 Q131 149 114 161 Q102 169 90 157"
                fill="#e7f4ff"
              />
              {prop === "tube" && (
                <>
                  <g transform="rotate(9 129 107)">
                    <path d="M119 68 H137 L135 111 Q128 121 121 111Z" fill="#b9f6fd" />
                    <path
                      d="M122 89 Q128 86 135 90 L134 110 Q128 118 123 110Z"
                      fill={liquid}
                      strokeWidth="1.6"
                    />
                    <path d="M117 68 H139 M125 75 V86" stroke="#437e98" />
                    <circle cx="130" cy="97" r="2" stroke="none" fill="#dafaff" />
                  </g>
                  <path
                    d="M120 111 Q119 103 124 101 L133 99 Q137 100 134 105 L129 108 Q140 105 137 112 Q135 119 128 120Z"
                    fill={p.skin}
                  />
                </>
              )}
              {prop === "flask" && (
                <>
                  <g transform="rotate(8 129 105)">
                    <path
                      d="M121 71 H137 M123 72 V85 L109 108 Q107 115 114 117 H145 Q152 115 148 108 L135 85 V72"
                      fill="#bff6fc"
                    />
                    <path
                      d="M118 98 Q130 95 141 99 L147 110 Q149 115 143 115 H115 Q110 114 113 109Z"
                      fill={liquid}
                      strokeWidth="1.4"
                    />
                    <path
                      d="M123 93 L119 100 M132 103 V105 M137 109 V111"
                      stroke="#f0eaff"
                      strokeWidth="1.6"
                    />
                  </g>
                  <path
                    d="M119 110 Q121 106 125 108 Q128 109 128 112 L135 111 Q141 111 136 117 L132 120 Q124 123 119 117Z"
                    fill={p.skin}
                  />
                </>
              )}
              {prop === "wave" && (
                <path
                  d="M119 115 L115 105 Q111 97 116 96 L122 102 L120 88 Q121 83 124 88 L128 99 L128 84 Q130 80 132 86 L133 99 L136 88 Q140 85 140 90 L138 104 Q144 99 145 103 Q140 117 132 121Z"
                  fill={p.skin}
                />
              )}
              {prop === "camera" && (
                <g transform="rotate(12 128 101)">
                  <path d="M106 83h12l4-6h12l4 6h8v27h-40z" fill="#223755" />
                  <path d="M109 86h12" stroke="#b4a6fd" />
                  <circle cx="127" cy="97" r="8" fill="#78a8ed" />
                  <circle cx="127" cy="97" r="4" fill="#182840" />
                  <path d="M125 95h.1m15-8h2" stroke="#e8ffff" />
                  <path d="M116 110q1-8 6-6l4 6h11q-5 9-13 10z" fill={p.skin} />
                </g>
              )}
              {prop === "reagent" && (
                <g>
                  <path d="M119 87h18v7l7 9v21q0 5-5 5h-22q-5 0-5-5v-21l7-9z" fill="#a27762" />
                  <rect x="118" y="83" width="20" height="7" rx="2" fill="#596984" />
                  <path d="M115 105h26v15h-26z" fill={liquid} />
                  <path d="m128 107 5 5-5 5-5-5z" fill="none" strokeWidth="1.3" />
                  <path d="M120 125q9-6 15-2 5 4-1 7h-13z" fill={p.skin} />
                </g>
              )}
              {prop === "laptop" && (
                <g>
                  <path d="M62 103h53l10 37H72z" fill="#aab9d6" />
                  <path d="M72 140h62l-5 7H77z" fill="#778bab" />
                  <circle cx="94" cy="122" r="4" fill="#e4f4fb" stroke="none" />
                  <path d="M126 137q10-7 11 0t-9 7" fill={p.skin} />
                </g>
              )}
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

export default function LabCrowd() {
  return (
    <div className="crowd-wrap" aria-hidden="true">
      <svg
        className="lab-crowd"
        viewBox="0 0 1400 270"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="coat-shade" x2=".83" y2="1">
            <stop stopColor="#fff" />
            <stop offset=".72" stopColor="#e1edfb" />
            <stop offset="1" stopColor="#9eb6d4" />
          </linearGradient>
          <linearGradient id="mascot-liquid" x2="1" y2="1">
            <stop stopColor="#8cf2eb" />
            <stop offset=".34" stopColor="#48d4e5" />
            <stop offset=".69" stopColor="#598ce0" />
            <stop offset="1" stopColor="#a08cf0" />
          </linearGradient>
          <linearGradient id="mascot-glass" x1="0" y1="0" x2="1" y2=".68">
            <stop stopColor="#e3faff" />
            <stop offset=".56" stopColor="#c7f2f6" />
            <stop offset="1" stopColor="#aedaee" />
          </linearGradient>
        </defs>
        <g className="crowd-sparks" stroke="#69eafd" strokeWidth="1.4">
          <path d="M45 41v16m-8-8h16 M305 46v12m-6-6h12 M1108 11v14m-7-7h14 M1262 53v14m-7-7h14 M807 12v16m-8-8h16 M563 25v14m-7-7h14" />
          {[
            [12, 86],
            [155, 18],
            [292, 77],
            [413, 18],
            [540, 64],
            [628, 38],
            [677, 13],
            [737, 48],
            [814, 69],
            [1033, 43],
            [1135, 52],
            [1267, 29],
            [1370, 54],
          ].map(([x, y], i) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r={i % 3 === 0 ? 5 : 2.5}
              style={{ animationDelay: `${i * -0.44}s` }}
            />
          ))}
        </g>
        {people.map((person, i) => (
          <PersonArt key={person.x} person={person} index={i} />
        ))}
        {people.map((person, i) => (
          <PersonArt
            key={`variant-${person.x}`}
            person={{
              ...person,
              hair: ["#494166", "#414d67", "#674a55", "#376270", "#464369"][i % 5],
              shirt: ["#b5a9d8", "#8eb9bf", "#bea1a8", "#8ea8ca"][i % 4],
              glasses: !person.glasses,
            }}
            index={i + people.length}
          />
        ))}
        <g transform="translate(571 38)" className="mascot-wrap">
          <g
            className="crowd-person crowd-mascot"
            stroke="#111d35"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="M60 116 Q39 116 33 136 L17 170 Q8 181 0 171 Q-5 163 3 153 L9 143 Q15 139 18 145 L21 151 L35 120 Q44 104 59 109Z"
              fill="#c2f8ff"
              className="crowd-hand"
            />
            <path
              d="M138 128 Q174 131 186 110 L193 93 Q196 86 203 92 Q212 100 203 117 Q191 147 150 152Z"
              fill="#c2f8ff"
            />
            <path
              d="M76 122 Q51 133 46 152 L30 232 H178 L160 151 Q154 129 132 124Z"
              fill="url(#coat-shade)"
            />
            <path d="M87 143 H119 L130 232 H78Z" fill="#386381" />
            <path
              d="M72 143 L59 160 L76 166 L64 181 L92 207 L84 150 M134 144 L145 160 L128 166 L140 181 L113 207 L120 150 M51 191 L46 232 M156 191 L163 232"
              fill="none"
            />
            <path d="M135 193 H153 L156 211 L138 214Z" fill="#d6edf8" />
            <path d="M145 193 L145 201" stroke="#50b7cf" />
            <path
              d="M80 158v17q0 14 10 14t10-14v-11m-10 25v10q0 16 12 16t13-14v-5"
              fill="none"
              stroke="#364d74"
              strokeWidth="3.2"
            />
            <circle cx="115" cy="195" r="5" fill="#aedaee" />
            <path
              d="M82 29 H124 V60 Q125 70 133 81 L157 115 Q173 138 155 151 Q141 164 103 164 Q63 165 48 150 Q34 137 49 115 L74 78 Q82 67 82 58Z"
              fill="url(#mascot-glass)"
            />
            <path
              d="M56 113 Q79 100 102 110 Q129 121 151 111 L158 123 Q170 151 128 157 Q76 165 54 149 Q40 140 51 120Z"
              fill="url(#mascot-liquid)"
              stroke="#4c9bc9"
            />
            <path
              d="M82 36 H124 M91 42 V61 Q90 70 85 77 M71 105 L64 117 M140 144 Q150 142 154 133"
              fill="none"
              stroke="#fff"
              strokeWidth="4.4"
              opacity=".8"
            />
            <rect x="75" y="19" width="55" height="18" rx="8" fill="#f0fdff" />
            <path d="M79 26 H125" stroke="#a8dce9" strokeWidth="2" />
            <g className="crowd-eyes">
              <ellipse cx="80" cy="120" rx="4" ry="6" fill="#11243c" stroke="none" />
              <ellipse cx="125" cy="120" rx="4" ry="6" fill="#11243c" stroke="none" />
            </g>
            <path d="M92 130 Q103 137 114 130 Q111 144 103 144 Q95 144 92 130Z" fill="#192b45" />
            <path d="M98 141 Q103 137 109 141" stroke="#ff93b2" strokeWidth="2.3" />
            <path d="M65 126 L73 129 M132 129 L140 126" stroke="#f7a4bf" opacity=".9" />
            <path
              d="M59 106 Q75 100 95 104 L100 113 H107 L111 104 Q133 100 146 108 L145 124 Q139 134 119 130 Q111 129 107 118 H99 Q94 130 81 131 Q65 132 60 123Z"
              fill="#d7ffff"
              fillOpacity=".24"
              stroke="#23526c"
            />
            <path d="M67 113 L74 108 M116 113 L125 108" stroke="#e9ffff" strokeWidth="2.7" />
            <circle cx="112" cy="70" r="3.6" fill="#9edfea" stroke="none" />
            <circle cx="98" cy="88" r="5" fill="#b4a6fd" stroke="none" opacity=".85" />
            <path
              d="M198 88 Q194 70 203 66 Q208 65 209 72 L209 83 Q220 78 222 85 Q222 96 212 102 Q201 105 197 96Z"
              fill="#c2f8ff"
            />
            <path
              d="M222 70 L232 63 M219 61 L223 51 M229 79 L241 77"
              stroke="#81f2ff"
              strokeWidth="2"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
