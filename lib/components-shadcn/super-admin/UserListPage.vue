<template>
  <div class="container mx-auto p-6">
    <div class="space-y-4">
      <!-- Tenant Name Header -->
      <h1 v-if="tenant" class="break-words text-2xl font-bold">
        Tenant: {{ tenant.name }}
      </h1>

      <!-- Header with search and create button -->
      <div
        class="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 class="text-3xl font-bold tracking-tight">
            {{ $t("core.user.home.title") }}
          </h2>
        </div>
        <div class="flex items-center gap-2">
          <div class="relative flex-1 sm:flex-none">
            <Search
              class="pointer-events-none absolute left-2.5 top-2.5 z-10 h-4 w-4 text-muted-foreground"
            />
            <Input
              v-model="filter"
              :placeholder="$t('actions.search')"
              class="pl-9 w-full sm:w-[250px]"
            />
          </div>
          <Button @click="onCreate">
            <Plus class="h-4 w-4" />
            <span class="hidden sm:inline ml-2">{{
              $t("core.user.home.createLabel")
            }}</span>
          </Button>
        </div>
      </div>

      <!-- Table -->
      <Card>
        <CardContent class="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{{ t("core.user.fields.name") }}</TableHead>
                <TableHead>{{ t("core.user.fields.email") }}</TableHead>
                <TableHead>{{ t("core.user.fields.roles") }}</TableHead>
                <TableHead>{{ t("core.user.fields.status") }}</TableHead>
                <TableHead class="text-right">{{
                  $t("actions.title")
                }}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody v-if="!loading && rows.length > 0">
              <TableRow
                v-for="row in rows"
                :key="row.id"
                :class="
                  isActive(row) ? 'hover:bg-muted/50' : 'text-muted-foreground'
                "
                :clickable="isActive(row) && !isAgent(row)"
                :data-testid="`user-row-${row.id}`"
                @activate="onRowSelect(row.id)"
              >
                <TableCell class="font-medium">
                  {{ row.name }}
                  <Badge
                    v-if="isAgent(row)"
                    variant="secondary"
                    class="ml-2"
                    :title="t('core.user.agent.hint')"
                    >{{ t("core.user.agent.badge") }}</Badge
                  >
                </TableCell>
                <TableCell>{{ row.email }}</TableCell>
                <TableCell>
                  <Badge
                    v-for="role in row.roles"
                    :key="role"
                    variant="outline"
                    class="mr-1"
                  >
                    {{ role }}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    :variant="statusOf(row).variant"
                    :title="statusOf(row).hint"
                  >
                    {{ statusOf(row).label }}
                  </Badge>
                </TableCell>
                <TableCell class="text-right">
                  <div class="flex items-center justify-end gap-1">
                    <template v-if="row.membership_status === 'inactive'">
                      <Button
                        variant="ghost"
                        size="sm"
                        :disabled="reactivating === row.id"
                        @click="reactivate(row.id)"
                      >
                        <RotateCcw class="mr-2 h-4 w-4" />
                        {{ t("core.user.status.reactivate") }}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        class="text-destructive"
                        @click="erasing = row"
                      >
                        <Trash2 class="mr-2 h-4 w-4" />
                        {{ t("core.user.dataRights.erase.action") }}
                      </Button>
                    </template>
                    <MemberDataRightsMenu
                      v-else-if="isActive(row) && !isAgent(row)"
                      :member="{ id: row.id, name: row.name }"
                      :tenant-id="route.params.tenantid as string"
                      @left="reload"
                      @closed="reload"
                    />
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
            <TableBody v-else-if="loading">
              <TableRow>
                <TableCell :colspan="5" class="text-center py-8">
                  <Loader2 class="h-6 w-6 animate-spin mx-auto" />
                </TableCell>
              </TableRow>
            </TableBody>
            <TableBody v-else>
              <TableRow>
                <TableCell
                  :colspan="5"
                  class="text-center py-8 text-muted-foreground"
                >
                  No data available
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <MemberEraseDialog
        v-if="erasing"
        :open="!!erasing"
        :member="{
          id: erasing.id,
          name: erasing.name,
          email: erasing.email,
        }"
        :tenant-id="route.params.tenantid as string"
        @update:open="(v: boolean) => !v && (erasing = undefined)"
        @erased="reload"
      />

      <!-- Pagination -->
      <BPagination
        v-model="pagination"
        @change="onRequest({ getCellValue, pagination })"
      />

      <!-- Back Button -->
      <div class="flex justify-end mt-4">
        <Button variant="outline" :disabled="loading" @click="backToTenant">
          <ArrowLeft class="mr-2 h-4 w-4" />
          {{ $t("actions.back") }}
        </Button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {
  type CancelablePromise,
  DefaultService,
  type Tenant,
  User,
} from "../../openapi/core";
import { onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import useListService, {
  getCellValue,
  type ListService,
} from "../composables/useListService";
import { useQueryParams } from "../../composables/useQueryParams";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { Card, CardContent } from "../ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  Search,
  Plus,
  Loader2,
  ArrowLeft,
  RotateCcw,
  Trash2,
} from "lucide-vue-next";
import BPagination from "../primitives/BPagination.vue";
import MemberDataRightsMenu from "../admin/MemberDataRightsMenu.vue";
import MemberEraseDialog from "../admin/MemberEraseDialog.vue";
import { useErrors } from "../composables/useErrors";

const props = withDefaults(
  defineProps<{
    editTenantRouteName?: string;
    editUserRouteName?: string;
    newUserRouteName?: string;
  }>(),
  {
    editTenantRouteName: "super-admin-edit-tenant",
    editUserRouteName: "super-admin-edit-user",
    newUserRouteName: "super-admin-new-user",
  }
);

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const rows = ref<User[]>([]);
const loading = ref(false);
const { currentQuery, setQueryParam, pagination } = useQueryParams();
const filter = ref("");

const tenant = ref<Tenant>();

const listService: ListService<User> = {
  listService(
    page: number,
    rowsPerPage: number,
    sortBy: string,
    order: "asc" | "desc",
    q?: string
  ): CancelablePromise<Array<User>> {
    return DefaultService.listUsersFromSuperAdmin(
      route.params.tenantid as string,
      page,
      rowsPerPage,
      sortBy,
      order,
      q
    );
  },
};

const { onRequest } = useListService<User>({
  listService,
  rows,
  pagination,
  loading,
  filter,
});

const backToTenant = () => {
  void router.push({
    name: props.editTenantRouteName,
    params: { id: route.params.tenantid },
  });
};

watch(
  () => route.query.page,
  (newPage) => {
    pagination.value.page = Number.parseInt(newPage as string) || 1;
    onRequest({ getCellValue, pagination: pagination.value });
  }
);

watch(
  () => filter.value,
  (newFilter) => {
    setQueryParam("filter", newFilter);
  }
);

onMounted(() => {
  filter.value = (route.query.filter as string) || "";
  onRequest({ getCellValue, pagination: pagination.value });
  void DefaultService.getTenantById(route.params.tenantid as string).then(
    (result) => {
      tenant.value = result;
    }
  );
});

const onRowSelect = (userID: string) => {
  void router.push({
    name: props.editUserRouteName,
    params: { tenantid: route.params.tenantid, id: userID },
    query: currentQuery.value,
  });
};
const onCreate = () => {
  void router.push({
    name: props.newUserRouteName,
    params: { tenantid: route.params.tenantid },
    query: currentQuery.value,
  });
};
const reload = () => onRequest({ pagination: pagination.value, getCellValue });

// Removing a member keeps the row as inactive — it is the way back in — so the
// list shows it. Only an active member has a detail page to open.
const isActive = (user: User) =>
  (user.membership_status ?? "active") === "active";

// An AI agent has no account to open (office#520).
const isAgent = (user: User) => user.kind === User.kind.AGENT;

const statusOf = (
  user: User
): {
  label: string;
  variant: "outline" | "secondary" | "destructive";
  hint?: string;
} => {
  switch (user.membership_status ?? "active") {
    case "active":
      return { label: t("core.user.status.active"), variant: "outline" };
    case "inactive":
      return {
        label: t("core.user.status.removed"),
        variant: "destructive",
        hint: t("core.user.status.removedHint"),
      };
    default:
      return {
        label: t(
          `core.user.status.${user.membership_status}`,
          user.membership_status as string
        ),
        variant: "secondary",
      };
  }
};

const { handleError } = useErrors();
const reactivating = ref<string>();
const erasing = ref<User>();
const reactivate = async (userID: string) => {
  reactivating.value = userID;
  try {
    await DefaultService.reactivateUserFromSuperAdmin(
      route.params.tenantid as string,
      userID
    );
    reload();
  } catch (err) {
    handleError(err);
  } finally {
    reactivating.value = undefined;
  }
};
</script>
