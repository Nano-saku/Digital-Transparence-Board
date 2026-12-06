// Generates src/components/icons.tsx from Phosphor's raw SVGs (@phosphor-icons/core, MIT), bundling
// only the one weight each icon uses. Run `node scripts/gen-icons.mjs` after editing ICONS.
//
// [export name, phosphor icon, weight, animation class (matches the .lucide-* rules in index.css)]
// Objects use "fill" (solid, like the macOS Finder sidebar); arrows, chevrons and marks use "bold".
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ICONS = [
  ["AlertCircle", "warning-circle", "fill", "circle-alert"],
  ["AlertTriangle", "warning", "fill", "triangle-alert"],
  ["Award", "medal", "fill", "award"],
  ["BadgeCheck", "seal-check", "fill", "badge-check"],
  ["BarChart3", "chart-bar", "fill", "bar-chart-3"],
  ["Bell", "bell", "fill", "bell"],
  ["BellRing", "bell-ringing", "fill", "bell-ring"],
  ["Calendar", "calendar-blank", "fill", "calendar"],
  ["CalendarCheck", "calendar-check", "fill", "calendar-check"],
  ["CalendarClock", "clock-countdown", "fill", "calendar-clock"],
  ["CalendarDays", "calendar-dots", "fill", "calendar-days"],
  ["Camera", "camera", "fill", "camera"],
  ["CameraOff", "camera-slash", "fill", "camera-off"],
  ["Check", "check", "bold", "check"],
  ["CheckCircle", "check-circle", "fill", "circle-check"],
  ["ClipboardCheck", "clipboard-text", "fill", "clipboard-check"],
  ["ClipboardList", "notepad", "fill", "clipboard-list"],
  ["Clock", "clock", "fill", "clock"],
  ["CloudOff", "cloud-slash", "fill", "cloud-off"],
  ["CloudSun", "cloud-sun", "fill", "cloud-sun"],
  ["Coins", "coins", "fill", "coins"],
  ["CreditCard", "credit-card", "fill", "credit-card"],
  ["Edit2", "pencil-simple", "fill", "pencil"],
  ["Eye", "eye", "fill", "eye"],
  ["EyeOff", "eye-slash", "fill", "eye-off"],
  ["Facebook", "facebook-logo", "fill", "facebook"],
  ["FileCode2", "file-code", "fill", "file-code-2"],
  ["FileImage", "file-image", "fill", "file-image"],
  ["FileSpreadsheet", "file-xls", "fill", "file-spreadsheet"],
  ["FileText", "file-text", "fill", "file-text"],
  ["FileUp", "file-arrow-up", "fill", "file-up"],
  ["Filter", "funnel", "fill", "funnel"],
  ["FolderOpen", "folder-open", "fill", "folder-open"],
  ["Globe", "globe", "fill", "globe"],
  ["HeartHandshake", "hand-heart", "fill", "heart-handshake"],
  ["ImageUp", "image", "fill", "image-up"],
  ["Inbox", "tray", "fill", "inbox"],
  ["Info", "info", "fill", "info"],
  ["KeyRound", "key", "fill", "key-round"],
  ["Layers", "stack", "fill", "layers"],
  ["LayoutDashboard", "squares-four", "fill", "layout-dashboard"],
  ["Lightbulb", "lightbulb", "fill", "lightbulb"],
  ["Lock", "lock", "fill", "lock"],
  ["Mail", "envelope", "fill", "mail"],
  ["MailCheck", "envelope-open", "fill", "mail-check"],
  ["MapPin", "map-pin", "fill", "map-pin"],
  ["MessageCircle", "chat-circle", "fill", "message-circle"],
  ["MessageSquare", "chat-text", "fill", "message-square"],
  ["Moon", "moon", "fill", "moon"],
  ["Phone", "phone", "fill", "phone"],
  ["PieChart", "chart-pie", "fill", "chart-pie"],
  ["Receipt", "receipt", "fill", "receipt"],
  ["ReceiptText", "invoice", "fill", "receipt-text"],
  ["Scale", "scales", "fill", "scale"],
  ["Send", "paper-plane-tilt", "fill", "send"],
  ["Shield", "shield", "fill", "shield"],
  ["ShieldAlert", "shield-warning", "fill", "shield-alert"],
  ["ShieldCheck", "shield-check", "fill", "shield-check"],
  ["Sparkles", "sparkle", "fill", "sparkles"],
  ["Sun", "sun", "fill", "sun"],
  ["Sunrise", "sun-horizon", "fill", "sunrise"],
  ["SwitchCamera", "camera-rotate", "fill", "switch-camera"],
  ["Target", "target", "bold", "target"],
  ["Trash2", "trash", "fill", "trash-2"],
  ["UploadCloud", "cloud-arrow-up", "fill", "cloud-upload"],
  ["User", "user", "fill", "user"],
  ["UserCheck", "user-check", "fill", "user-check"],
  ["UserCog", "user-gear", "fill", "user-cog"],
  ["UserPlus", "user-plus", "fill", "user-plus"],
  ["UserRound", "user-circle", "fill", "user-round"],
  ["UserX", "user-minus", "fill", "user-x"],
  ["Users", "users", "fill", "users"],
  ["Wallet", "wallet", "fill", "wallet"],
  ["Wrench", "wrench", "fill", "wrench"],
  ["XCircle", "x-circle", "fill", "circle-x"],
  ["ArrowLeft", "arrow-left", "bold", "arrow-left"],
  ["ArrowRight", "arrow-right", "bold", "arrow-right"],
  ["ArrowUpRight", "arrow-up-right", "bold", "arrow-up-right"],
  ["ChevronDown", "caret-down", "bold", "chevron-down"],
  ["ChevronLeft", "caret-left", "bold", "chevron-left"],
  ["ChevronRight", "caret-right", "bold", "chevron-right"],
  ["ChevronsDown", "caret-double-down", "bold", "chevrons-down"],
  ["ChevronsUp", "caret-double-up", "bold", "chevrons-up"],
  ["Download", "download-simple", "bold", "download"],
  ["ExternalLink", "arrow-square-out", "bold", "external-link"],
  ["History", "clock-counter-clockwise", "bold", "history"],
  ["ListChecks", "list-checks", "bold", "list-checks"],
  ["Loader2", "circle-notch", "bold", "loader-2"],
  ["LogIn", "sign-in", "bold", "log-in"],
  ["LogOut", "sign-out", "bold", "log-out"],
  ["Maximize2", "arrows-out", "bold", "maximize-2"],
  ["Menu", "list", "bold", "menu"],
  ["MoreVertical", "dots-three-vertical", "bold", "more-vertical"],
  ["Plus", "plus", "bold", "plus"],
  ["QrCode", "qr-code", "bold", "qr-code"],
  ["RefreshCw", "arrows-clockwise", "bold", "refresh-cw"],
  ["RotateCcw", "arrow-counter-clockwise", "bold", "rotate-ccw"],
  ["ScanLine", "scan", "bold", "scan-line"],
  ["Search", "magnifying-glass", "bold", "search"],
  ["TrendingDown", "trend-down", "bold", "trending-down"],
  ["TrendingUp", "trend-up", "bold", "trending-up"],
  ["Upload", "upload-simple", "bold", "upload"],
  ["X", "x", "bold", "x"],
  ["ZoomIn", "magnifying-glass-plus", "bold", "zoom-in"],
  ["ZoomOut", "magnifying-glass-minus", "bold", "zoom-out"],
];
// Other names the app imports for the same glyph.
const ALIASES = [
  ["CircleAlert", "AlertCircle"],
  ["CheckCircle2", "CheckCircle"],
  ["CircleCheck", "CheckCircle"],
  ["Pencil", "Edit2"],
];

const assets = fileURLToPath(new URL("../node_modules/@phosphor-icons/core/assets/", import.meta.url));
const body = (name, weight) => {
  const svg = readFileSync(`${assets}${weight}/${name}${weight === "regular" ? "" : `-${weight}`}.svg`, "utf8");
  return svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
};

const lines = ICONS.map(([exp, name, weight, cls]) => `export const ${exp} = icon("${cls}", ${JSON.stringify(body(name, weight))});`);
const out = `// GENERATED by scripts/gen-icons.mjs — edit the ICONS table there, not this file.
// Glyphs: Phosphor Icons (https://phosphoricons.com), MIT License, © Phosphor Icons.
/**
 * The app's icon set, drawn the macOS way: solid glyphs for objects (like the Finder sidebar) and bold
 * strokes for arrows, chevrons and marks (like SF Symbols). Exports keep the names the app has always
 * used, and every icon carries a \`lucide lucide-<name>\` class so the hover animations in index.css match.
 */
import { forwardRef, type ComponentType, type SVGProps } from "react";
import { cn } from "@/lib/utils";

export type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };
export type LucideIcon = ComponentType<IconProps>;

function icon(name: string, markup: string): LucideIcon {
  const Icon = forwardRef<SVGSVGElement, IconProps>(({ className, size = 24, ...props }, ref) => (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden={props["aria-label"] ? undefined : true}
      className={cn("lucide", \`lucide-\${name}\`, className)}
      {...props}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  ));
  Icon.displayName = name;
  return Icon;
}

${lines.join("\n")}
${ALIASES.map(([a, b]) => `export const ${a} = ${b};`).join("\n")}
`;
writeFileSync(fileURLToPath(new URL("../src/components/icons.tsx", import.meta.url)), out);
console.log(`Wrote ${ICONS.length} icons.`);
