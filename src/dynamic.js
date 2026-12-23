// Couleurs Material You : sur Android, le petit module natif RotaColors (voir scripts/patch-android.cjs)
// donne la palette que le téléphone tire du fond d'écran.
import { Capacitor, registerPlugin } from "@capacitor/core";

const NAMES = {
  primary: "system_primary_dark",
  onPrimary: "system_on_primary_dark",
  primaryContainer: "system_primary_container_dark",
  onPrimaryContainer: "system_on_primary_container_dark",
  tertiaryContainer: "system_tertiary_container_dark",
  onTertiaryContainer: "system_on_tertiary_container_dark",
  surfaceContainerLow: "system_surface_container_low_dark",
  surfaceContainer: "system_surface_container_dark",
  surfaceContainerHigh: "system_surface_container_high_dark",
  surfaceContainerHighest: "system_surface_container_highest_dark",
  onSurface: "system_on_surface_dark",
  onSurfaceVariant: "system_on_surface_variant_dark",
  outline: "system_outline_dark",
  outlineVariant: "system_outline_variant_dark",
};

const native = registerPlugin("RotaColors");

// Renvoie la palette, ou null si l'appareil n'en fournit pas (PC, Android 13 et avant)
export async function systemColors() {
  try {
    if (!Capacitor.isNativePlatform()) return null;
    const { colors } = await native.get({ names: Object.values(NAMES) });
    const out = {};
    for (const [token, name] of Object.entries(NAMES)) if (/^#[0-9a-f]{6}$/i.test(colors[name] || "")) out[token] = colors[name];
    return out.primary && out.onPrimary && out.primaryContainer && out.onPrimaryContainer ? out : null;
  } catch (e) {
    return null;
  }
}
