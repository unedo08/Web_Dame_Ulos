<template>
  <div class="table-loading-state" role="status" aria-live="polite">
    <svg
      class="table-loading-state__spinner"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
    <span>Memuat data...</span>
  </div>
</template>

<style scoped>
.table-loading-state {
  position: sticky;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: min(100%, 100vw);
  min-height: 4rem;
  color: #64748b;
  box-sizing: border-box;
}

.table-loading-state__spinner {
  width: 1.25rem;
  height: 1.25rem;
  animation: table-loading-spin 0.8s linear infinite;
}

@keyframes table-loading-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
