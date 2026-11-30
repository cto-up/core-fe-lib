import { type CancelablePromise } from "../../openapi/core";
import { watch, type Ref } from "vue";
import { useOnline } from "@vueuse/core";
import { useRoute, useRouter } from "vue-router";
import { useErrors } from "../composables/useErrors";

// Define a proper type for columns and rows, adjust as needed
interface TableColumn {
  field: string;
  label: string;
}

interface TableRow {
  [key: string]: string | number | null | undefined;
}

export const getCellValue = (
  col: TableColumn,
  row: TableRow
): string | number => {
  return row[col.field] ?? "";
};

export interface ListService<T> {
  listService: (
    page: number,
    rowsPerPage: number,
    sortBy: string,
    order: "asc" | "desc",
    q?: string
  ) => CancelablePromise<Array<T>>;
}

// shadcn-vue pagination type (no Quasar dependency)
export interface Pagination {
  sortBy: string;
  descending: boolean;
  page: number;
  rowsPerPage: number;
  rowsNumber: number;
}

interface OnRequestProps {
  pagination: Pagination;
  filter?: string;
  getCellValue?: (col: TableColumn, row: TableRow) => string | number;
}

interface UseListServiceParams<T> {
  listService: ListService<T>;
  rows: Ref<T[]>;
  pagination: Ref<Pagination>;
  loading: Ref<boolean>;
  filter?: Ref<string>;
}

export default function useListService<T>({
  listService,
  rows,
  pagination,
  loading,
  filter,
}: UseListServiceParams<T>) {
  const route = useRoute();
  const router = useRouter();
  const { handleError } = useErrors();
  let lastProps: OnRequestProps | null = null;

  const onRequest = async (props: OnRequestProps) => {
    lastProps = props;
    const { page, rowsPerPage, sortBy, descending } = props.pagination;
    loading.value = true;

    try {
      const response = await listService.listService(
        page,
        rowsPerPage,
        sortBy,
        descending ? "desc" : "asc",
        filter?.value
      );

      rows.value = response;
      pagination.value = {
        ...pagination.value,
        rowsPerPage,
        sortBy,
        descending,
        page,
      };

      // Batch update query parameters
      const query = { ...route.query };
      query.page = page + "";
      query.sortBy = sortBy;
      query.descending = descending + "";
      query.rowsPerPage = rowsPerPage + "";
      query.filter = filter?.value || null;

      await router.push({
        path: route.path,
        query,
      });
    } catch (error) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  };

  // A list loaded offline stays empty until reloaded; reload it for the user.
  const online = useOnline();
  watch(online, (now, before) => {
    if (now && !before && lastProps) void onRequest(lastProps);
  });

  return { onRequest };
}
