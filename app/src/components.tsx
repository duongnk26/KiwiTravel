import { portraits } from "./portraits";
import type { PlayerId } from "../../shared/game";
import { useTrip } from "./session";
export function Portrait({ id }: { id: string }) {
  const c = portraits.find((c) => c.id === id)!;
  return (
    <span className="portrait" dangerouslySetInnerHTML={{ __html: c.svg }} />
  );
}
export function Header() {
  return (
    <header>
      <div>Huế · 4 ngày 3 đêm</div>
      <h1>
        Sổ Ấn
        <br />
        Kinh Kỳ
      </h1>
      <svg viewBox="0 0 200 135" aria-hidden="true">
        <path
          fill="#fff"
          opacity=".15"
          d="M0 123Q45 35 102 100Q160 32 200 78V135H0Z"
        />
        <circle cx="142" cy="42" r="26" fill="#E3ECF6" />
        <g fill="#14283A" stroke="#E3ECF6" strokeWidth="1.6">
          <path d="M22 133V98H184V133M6 133H200" />
          {[45, 104, 160].map((x) => (
            <path key={x} d={`M${x - 11} 132v-13a11 11 0 1 1 22 0v13`} />
          ))}
          {[42, 104, 166].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M-24 96V68H24V96M-14 96V73M0 96V73M14 96V73M-35 65Q-22 71-13 54H13Q22 71 35 65L29 73H-29Z" />
            </g>
          ))}
          <path d="M69 92V51H139V92M86 89V54M104 89V54M122 89V54M56 47Q78 57 90 30H118Q130 57 152 47L144 56H64ZM51 76Q78 85 88 61H120Q130 85 157 76L148 85H60ZM14 92H192V99H14Z" />
        </g>
      </svg>
    </header>
  );
}
export function Seal({ p }: { p: PlayerId }) {
  const { t } = useTrip();
  return (
    <span className={"seal " + p}>
      {t.profiles[p].name.slice(0, 1).toUpperCase()}
    </span>
  );
}
