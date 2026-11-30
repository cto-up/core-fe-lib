import { computed, onScopeDispose, ref, type ComputedRef } from "vue";
import { useOnline } from "@vueuse/core";

const owners = ref(0);

/** While the calling component is mounted, the shell's offline banner stays
 *  hidden because the page shows its own. */
export function useOwnOfflineBanner(): void {
  owners.value++;
  onScopeDispose(() => owners.value--);
}

/** Read by MainAppLayout: offline, and no page shows its own banner. */
export function useShellOfflineBanner(): ComputedRef<boolean> {
  const online = useOnline();
  return computed(() => !online.value && owners.value === 0);
}
