import { nextTick, watch } from "vue";

export function useFocusOnOpen(isOpen, inputRef) {
  watch(isOpen, async (open) => {
    if (!open) return;
    await nextTick();
    inputRef.value?.focus();
  });
}
