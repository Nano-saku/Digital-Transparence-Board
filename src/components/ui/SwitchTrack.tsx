import { cn } from "@/lib/utils";

/**
 * The visual part of an iOS/macOS switch; put it inside the element that has role="switch".
 * The knob is positioned by its left and right edges: the leading edge springs first and the
 * trailing edge follows, so the knob stretches like a droplet as it travels, and widens while pressed.
 */
export default function SwitchTrack({ on }: { on: boolean }) {
  return (
    <span className={cn("switch", !on && "switch-off")} data-on={on}>
      <span className="switch-knob" />
    </span>
  );
}
