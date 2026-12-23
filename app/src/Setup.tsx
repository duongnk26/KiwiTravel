import { useState } from "react";
import { players, type PlayerId } from "../../shared/game";
import { portraits } from "./portraits";
import { useTrip } from "./session";
import { Portrait, Seal } from "./components";
export function Setup() {
  const { t, update } = useTrip();
  const [slot, pick] = useState<PlayerId>("p1");
  const profile = t.profiles[slot];
  const change = (patch: Partial<typeof profile>) =>
    update(
      { profiles: { ...t.profiles, [slot]: { ...profile, ...patch } } },
      true,
    );
  function start() {
    const { p1, p2 } = t.profiles;
    update({
      screen: "home",
      profiles: {
        p1: { ...p1, name: p1.name.trim() || "Minh" },
        p2: { ...p2, name: p2.name.trim() || "An" },
      },
    });
  }
  return (
    <>
      <h2>Chọn nhân vật</h2>
      <p>Mỗi người mang một dấu triện riêng.</p>
      <div className="pair">
        {players.map((p) => (
          <button
            key={p}
            className={"person " + p}
            aria-pressed={slot === p}
            onClick={() => pick(p)}
          >
            <Seal p={p} />
            {t.profiles[p].name || "Người " + p[1]}
          </button>
        ))}
      </div>
      <label>
        Tên khắc trên ấn
        <input
          key={slot}
          maxLength={14}
          defaultValue={profile.name}
          onChange={(e) => change({ name: e.target.value })}
        />
      </label>
      <div className="pair">
        {portraits.map((c) => (
          <button
            key={c.id}
            className={"character " + slot}
            aria-pressed={profile.char === c.id}
            onClick={() => change({ char: c.id })}
          >
            <Portrait id={c.id} />
            {c.title}
          </button>
        ))}
      </div>
      <button className="primary" onClick={start}>
        Mở sổ ấn →
      </button>
    </>
  );
}
