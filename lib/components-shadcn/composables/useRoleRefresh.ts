import axios from "axios";
import { onMounted, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { refreshRoles } from "../../authentication/vue";
import type { Role } from "../../openapi/core/models/Role";
import { useUserStore } from "../../stores/user-store";
import { useToast } from "../ui/toast/use-toast";

/**
 * Keeps the menu in step with the user's roles while the app stays open: they
 * are re-read when the user comes back to the page and when an API call answers
 * 403. A user on a page they just lost goes through the app's own route guard
 * again, which sends them where they may be.
 */
export function useRoleRefresh() {
  const router = useRouter();
  const userStore = useUserStore();
  const { toast } = useToast();
  const { t } = useI18n();

  async function refresh() {
    if (document.visibilityState === "hidden") return;
    if (!(await refreshRoles())) return;

    const { meta, path, query, hash } = router.currentRoute.value;
    const required = meta.requiredPrivilege as Role | undefined;
    const lost =
      !userStore.hasRole || (required && !userStore.hasPrivilege(required));
    if (!lost) return;

    await router.replace({ path, query, hash, force: true });
    toast({
      title: t("layout.accessChanged.title"),
      description: t("layout.accessChanged.description"),
      variant: "warning",
    });
  }

  let interceptor: number | undefined;
  onMounted(() => {
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    // Not awaited and not retried: the caller gets its 403 at once.
    interceptor = axios.interceptors.response.use(undefined, (error) => {
      if (error?.response?.status === 403) void refresh();
      return Promise.reject(error);
    });
  });
  onUnmounted(() => {
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("focus", refresh);
    if (interceptor !== undefined)
      axios.interceptors.response.eject(interceptor);
  });
}
