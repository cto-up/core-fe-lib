import type { Component } from "vue";

/** One entry of a table's menus. */
export interface TableItem {
  key: string;
  label: string;
  icon?: Component;
  /** What it gives, seen before it is chosen, or why it cannot be. */
  hint?: string;
  group?: string;
  disabled?: boolean;
  danger?: boolean;
  run: () => void;
}
export interface TableGroup {
  key: "total" | "calculate" | "format" | "sort" | "more";
  label: string;
  icon: Component;
  items: TableItem[];
}

/** What a host adds under More, such as Download for Excel: index is the
 * table's place among those of the page. */
export interface TableAction {
  key: string;
  label: string;
  icon?: Component;
  run: (index: number) => void;
}

/** A ready-made table, offered in the "/" menu. The rows of example are
 * cleared at once. */
export interface TableStarter {
  key: string;
  label: string;
  icon?: Component;
  keywords: string[];
  markdown: string;
}
