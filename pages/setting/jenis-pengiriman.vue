<template>
  <div class="pm-page">
    <title>Setting - Jenis Pengiriman</title>
    <h1 class="pm-title">Jenis Pengiriman</h1>

    <div class="page-table-toolbar pm-toolbar">
      <div class="pm-search-wrap">
        <MagnifyingGlassIcon class="pm-search-icon" />
        <input
          v-model="search"
          type="text"
          placeholder="Cara pengiriman"
          class="pm-search-input"
        />
      </div>
      <button class="pm-btn-tambah" @click="openModal()">Tambah</button>
    </div>

    <div class="pm-table-wrap" v-sticky-action-shadow>
      <table class="pm-table">
        <thead>
          <tr>
            <th class="pm-th pm-th-no">#</th>
            <th class="pm-th">Nama Pengiriman</th>
            <th class="pm-th">Terakhir Diperbaharui</th>
            <th class="pm-th pm-th-status">Status</th>
            <th class="pm-th pm-th-aksi table-action-left">Aksi</th>
          </tr>
        </thead>
        <tbody v-if="paginatedData.length > 0">
          <tr v-for="(item, index) in paginatedData" :key="item.id" class="pm-tr">
            <td class="pm-td pm-td-no">{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
            <td class="pm-td">{{ item.jenispengiriman_nama }}</td>
            <td class="pm-td">{{ formatDate(getDisplayDate(item)) }}</td>
            <td class="pm-td pm-td-status">
              <span :class="['pm-chip', 'status-chip', statusChipClass(item.jenispengiriman_status)]">
                {{ statusLabel(item.jenispengiriman_status) }}
              </span>
            </td>
            <td class="pm-td pm-td-aksi">
              <div class="pm-aksi-inner">
                <button @click="openModal(item)" class="pm-btn-icon" title="Edit">
                  <PencilIcon class="pm-icon" />
                </button>
                <button @click="confirmDelete(item)" class="pm-btn-icon pm-btn-delete" title="Hapus">
                  <TrashIcon class="pm-icon delete" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="isFetching" class="pm-empty table-loading-container">
        <TableLoadingState />
      </div>
      <div v-else-if="filteredData.length === 0" class="pm-empty">
        <EmptyState
          :search-query="search"
          title="Data jenis pengiriman tidak ditemukan"
          message="Belum ada data jenis pengiriman."
        />
      </div>
    </div>

    <div class="pm-pagination">
      <div class="pm-pagination-left">
        <span class="pm-pagination-info">
          Menampilkan {{ Math.min((currentPage - 1) * itemsPerPage + 1, totalItems) }}
          sampai {{ Math.min(currentPage * itemsPerPage, totalItems) }}
          dari {{ totalItems }}
        </span>
        <select v-model="itemsPerPage" class="pm-per-page" @change="currentPage = 1">
          <option :value="10">10</option>
          <option :value="25">25</option>
          <option :value="50">50</option>
        </select>
      </div>
      <div class="pm-pagination-controls">
        <button class="pm-page-btn" :disabled="currentPage === 1" @click="currentPage = 1">&#171;</button>
        <button class="pm-page-btn" :disabled="currentPage === 1" @click="currentPage--">&#8249;</button>
        <button
          v-for="(page, i) in paginatedPages"
          :key="i"
          class="pm-page-btn"
          :class="{ 'pm-page-active': currentPage === page, 'pm-page-ellipsis': page === '...' }"
          :disabled="page === '...'"
          @click="typeof page === 'number' && (currentPage = page)"
        >
          {{ page }}
        </button>
        <button class="pm-page-btn" :disabled="currentPage === totalPages" @click="currentPage++">&#8250;</button>
        <button class="pm-page-btn" :disabled="currentPage === totalPages" @click="currentPage = totalPages">&#187;</button>
      </div>
    </div>

    <!-- Modal Tambah / Edit -->
    <div v-if="isModalOpen" class="pm-modal-overlay" @click.self="closeModal">
      <div class="pm-modal">
        <div class="pm-modal-header">
          <h2 class="pm-modal-title">
            {{ isEditMode ? "Edit Jenis Pengiriman" : "Tambah Jenis Pengiriman" }}
          </h2>
          <button class="pm-modal-close" @click="closeModal"></button>
        </div>

        <div class="pm-modal-body">
          <label class="pm-label">
            Nama Pengiriman <span class="pm-required">*</span>
          </label>
          <input
            ref="autoFocusField"
            v-model="form.jenispengiriman_nama"
            type="text"
            placeholder="Masukkan nama pengiriman"
            class="pm-input"
          />

          <label class="pm-label pm-label-status">Status</label>
          <div class="pm-toggle-box">
            <div class="pm-toggle-info">
              <span class="pm-toggle-title">Status jenis pengiriman</span>
              <span class="pm-toggle-desc">
                {{ form.jenispengiriman_status == 1 ? "Akan dapat digunakan dalam transaksi" : "Tidak dapat digunakan dalam transaksi" }}
              </span>
            </div>
            <label class="pm-switch">
              <input
                type="checkbox"
                :checked="form.jenispengiriman_status == 1"
                @change="form.jenispengiriman_status = $event.target.checked ? 1 : 0"
              />
              <span class="pm-slider"></span>
            </label>
          </div>
        </div>

        <div class="pm-modal-footer form-add-actions">
          <button class="pm-btn-batal" @click="closeModal">Batal</button>
          <button
            class="pm-btn-simpan inline-flex items-center justify-center"
            :disabled="!form.jenispengiriman_nama.trim() || isLoading"
            @click="handleSave"
          >
            <svg v-if="isLoading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
              xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
            </svg>
            {{ isLoading ? "Menyimpan..." : "Simpan" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import "@/assets/css/payment-method.css";
import { onMounted, ref } from "vue";
import { MagnifyingGlassIcon, PencilIcon, TrashIcon } from "@heroicons/vue/24/outline";
import { useJenisPengiriman } from "@/composables/useJenisPengiriman";
import { useFocusOnOpen } from "@/composables/useFocusOnOpen";
import { showSuccessAlert } from "@/composables/useSuccessAlert";

const {
  search,
  currentPage,
  itemsPerPage,
  isModalOpen,
  isEditMode,
  isLoading,
  isFetching,
  form,
  filteredData,
  paginatedData,
  totalItems,
  totalPages,
  paginatedPages,
  fetchData,
  openModal,
  closeModal,
  saveData,
  deleteItem,
  formatDate,
  statusChipClass,
  statusLabel,
  getDisplayDate,
} = useJenisPengiriman();

const autoFocusField = ref(null);
useFocusOnOpen(isModalOpen, autoFocusField);

async function handleSave() {
  const { default: Swal } = await import("sweetalert2");
  const isEdit = isEditMode.value;
  const itemName = form.value.jenispengiriman_nama;
  const success = await saveData();
  if (success) {
    await showSuccessAlert({
      action: isEdit ? "edit" : "add",
      itemName,
      listName: "jenis pengiriman",
    });
  } else {
    Swal.fire({
      title: "Gagal",
      text: isEdit ? "Gagal mengupdate jenis pengiriman." : "Gagal menambahkan jenis pengiriman.",
      icon: "error",
      confirmButtonText: "OK",
    });
  }
}

async function confirmDelete(item) {
  const { default: Swal } = await import("sweetalert2");
  const result = await Swal.fire({
    title: "Hapus Data Jenis Pengiriman?",
    html: `Data jenis pengiriman "<strong>${item.jenispengiriman_nama}</strong>" akan dihapus permanen dan tidak dapat dibatalkan.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#aaa",
    confirmButtonText: "Ya, hapus",
    cancelButtonText: "Batal",
    reverseButtons: true,
  });
  if (result.isConfirmed) {
    if (await deleteItem(item)) {
      await showSuccessAlert({
        action: "delete",
        itemName: item.jenispengiriman_nama,
        listName: "jenis pengiriman",
      });
    }
  }
}

onMounted(fetchData);
</script>
