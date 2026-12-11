<script setup lang="ts">
import { type HTMLAttributes, computed } from "vue";
import {
  DialogClose,
  DialogContent,
  type DialogContentEmits,
  type DialogContentProps,
  DialogOverlay,
  DialogPortal,
  useForwardPropsEmits,
} from "radix-vue";
import { X } from "lucide-vue-next";
import { useI18n } from "vue-i18n";
import { type SheetVariants, sheetVariants } from ".";
import { cn } from "../../utils";
import { usePortalTarget } from "../../composables/usePortalTarget";

interface SheetContentProps extends DialogContentProps {
  class?: HTMLAttributes["class"];
  side?: SheetVariants["side"];
  /** On by default; a sheet that draws its own close control passes false. */
  showClose?: boolean;
}

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(defineProps<SheetContentProps>(), {
  showClose: true,
});
const { t } = useI18n();

const emits = defineEmits<DialogContentEmits>();

const delegatedProps = computed(() => {
  /* eslint-disable @typescript-eslint/no-unused-vars -- drops class, side, showClose */
  const {
    class: _class,
    side: _side,
    showClose: _showClose,
    ...delegated
  } = props;
  /* eslint-enable @typescript-eslint/no-unused-vars */

  return delegated;
});

const forwarded = useForwardPropsEmits(delegatedProps, emits);
const portalTarget = usePortalTarget();
</script>

<template>
  <DialogPortal :to="portalTarget">
    <DialogOverlay
      class="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
    />
    <DialogContent
      :class="cn(sheetVariants({ side }), props.class)"
      v-bind="{ ...forwarded, ...$attrs }"
    >
      <!-- A zero-height sticky row: the button stays in the corner while a long
           sheet scrolls, and takes no room from the content below it. -->
      <div
        v-if="props.showClose"
        class="pointer-events-none sticky top-0 z-10 flex h-0 justify-end"
      >
        <!-- m-1 keeps the focus ring inside a p-0 sheet (office#699). -->
        <DialogClose
          class="pointer-events-auto m-1 inline-flex h-11 w-11 items-center justify-center rounded-md bg-background/80 text-muted-foreground ring-offset-background transition-colors hover:bg-accent hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          :aria-label="t('actions.close')"
          data-testid="sheet-close"
        >
          <X class="h-5 w-5" />
        </DialogClose>
      </div>
      <slot />
    </DialogContent>
  </DialogPortal>
</template>
