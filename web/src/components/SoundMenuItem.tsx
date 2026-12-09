import { MuteIcon, SoundIcon } from "./Icons";
import { setSound, useAppState } from "../lib/store";
import { useT } from "../lib/useT";

export function SoundMenuItem() {
  const { t } = useT();
  const on = useAppState().sound !== false;
  return (
    <button className="menu-item" onClick={() => setSound(!on)}>
      {on ? <SoundIcon /> : <MuteIcon />} {on ? t("soundOn") : t("soundOff")}
    </button>
  );
}
