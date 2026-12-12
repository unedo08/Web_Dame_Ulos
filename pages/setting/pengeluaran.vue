<template>
    <div class="jp-page">

        <title>Setting - Jenis Pengeluaran</title>

        <h1 class="jp-title">
           Jenis Pengeluaran
        </h1>

        <div class="page-table-toolbar jp-toolbar">
            <div class="jp-search-wrap">
                <MagnifyingGlassIcon class="jp-search-icon" />
                <input v-model="search" type="text" placeholder="Cari pengeluaran" class="jp-search-input" />
            </div>
            <button class="jp-btn-tambah" @click="openModal()">
                Tambah
            </button>
        </div>

        <div class="jp-table-wrap" v-sticky-action-shadow>
            <table class="jp-table">
                <thead>
                    <tr>
                        <th class="jp-th jp-th-no">No</th>
                        <th class="jp-th">Nama Pengeluaran</th>
                        <th class="jp-th">Terakhir Diperbaharui</th>
                        <th class="jp-th jp-th-status">Status</th>
                        <th class="jp-th jp-th-aksi table-action-left">Aksi</th>
                    </tr>
                </thead>
                <tbody v-if="paginatedData.length > 0">
                    <tr v-for="(item, index) in paginatedData" :key="item.jenis_pengeluaran_id" class="jp-tr">
                        <td class="jp-td jp-td-no">
                            {{
                                (currentPage - 1) * itemsPerPage
                                + index
                                + 1
                            }}
                        </td>
                        <td class="jp-td">
                            {{ item.jenis_pengeluaran_nama }}
                        </td>
                        <td class="jp-td">
                            {{ formatDate(getDisplayDate(item)) }}
                        </td>
                        <td class="jp-td jp-td-status">
                            <span :class="[
                                'jp-chip',
                                'status-chip',
                                statusChipClass(item.jenis_pengeluaran_status)
                            ]">
                                {{
                                    statusLabel(item.jenis_pengeluaran_status)
                                }}
                            </span>
                        </td>
                        <td class="jp-td jp-td-aksi">
                            <div class="pm-aksi-inner">
                                <button @click="openModal(item)" class="jp-btn-icon">
                                    <PencilIcon class="jp-icon" />
                                </button>

                                <button @click="confirmDelete(item)" class="jp-btn-icon jp-btn-delete">
                                    <TrashIcon class="jp-icon delete" />
                                </button>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>

            <div v-if="isFetching" class="jp-empty table-loading-container">
                <TableLoadingState />
            </div>
            <div v-else-if="filteredData.length === 0" class="jp-empty">
                <EmptyState
                    :search-query="search"
                    title="Data pengeluaran tidak ditemukan"
                    message="Belum ada data pengeluaran."
                />
            </div>
        </div>

        <div v-if="filteredData.length > 0" class="jp-pagination">
    <div class="jp-pagination-left">
        <span>
            Menampilkan {{ startItem }} sampai {{ endItem }} dari {{ totalItems }}
        </span>

        <span class="jp-pagination-sep">|</span>

        <span>Tampilkan</span>

        <select
            v-model="itemsPerPage"
            class="jp-per-page"
            @change="currentPage = 1"
        >
            <option :value="10">10</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
        </select>

        <span>data</span>
    </div>

    <div class="jp-pagination-controls">
        <!-- First -->
        <button
            class="jp-page-btn"
            :disabled="currentPage === 1"
            @click="currentPage = 1"
        >
            &#xAB;
        </button>

        <!-- Previous -->
        <button
            class="jp-page-btn"
            :disabled="currentPage === 1"
            @click="currentPage--"
        >
            &#x3C;
        </button>

        <!-- Pages -->
        <template
            v-for="(page, idx) in paginatedPages"
            :key="idx"
        >
            <button
                v-if="page !== '...'"
                class="jp-page-btn"
                :class="{
                    'jp-page-active': currentPage === page
                }"
                @click="currentPage = page"
            >
                {{ page }}
            </button>

            <span
                v-else
                class="jp-page-btn jp-page-ellipsis"
            >
                ...
            </span>
        </template>

        <!-- Next -->
        <button
            class="jp-page-btn"
            :disabled="currentPage === totalPages"
            @click="currentPage++"
        >
            &#x3E;
        </button>

        <!-- Last -->
        <button
            class="jp-page-btn"
            :disabled="currentPage === totalPages"
            @click="currentPage = totalPages"
        >
            &#xBB;
        </button>
    </div>
</div>

        <div v-if="isModalOpen" class="jp-modal-overlay" @click.self="closeModal">
            <div class="jp-modal">
                <div class="jp-modal-header">
                    <h2 class="jp-modal-title">
                        {{
                            form.jenis_pengeluaran_id
                                ? "Edit Pengeluaran"
                                : "Tambah Jenis Pengeluaran"
                        }}

                    </h2>
                    <button class="jp-modal-close" aria-label="Tutup" @click="closeModal"></button>
                </div>

                <div class="jp-modal-body">
                    <label class="jp-label">
                        Nama Pengeluaran
                        <span class="jp-required">
                            *
                        </span>
                    </label>

                    <input ref="autoFocusField" v-model="form.jenis_pengeluaran_nama" type="text" placeholder="Masukkan nama pengeluaran"
                        class="jp-input" />
                    <label class="jp-label jp-label-status">
                        Status
                    </label>
                    <div class="jp-toggle-box">
                        <div class="jp-toggle-info">
                            <span class="jp-toggle-title">
                                Status pengeluaran
                            </span>
                            <span class="jp-toggle-desc">
                                {{
                                    form.jenis_pengeluaran_status == 1
                                        ? "Akan dapat digunakan dalam transaksi"
                                        : "Tidak dapat digunakan dalam transaksi"
                                }}
                            </span>
                        </div>
                        <label class="jp-switch">
                            <input type="checkbox" :checked="form.jenis_pengeluaran_status == 1"
                                @change="form.jenis_pengeluaran_status = $event.target.checked ? 1 : 0" />
                            <span class="jp-slider"></span>
                        </label>
                    </div>
                </div>

                <div class="jp-modal-footer form-add-actions">
                    <button class="jp-btn-batal" @click="closeModal">
                        Batal
                    </button>

                    <button class="jp-btn-simpan inline-flex items-center justify-center" :disabled="!form.jenis_pengeluaran_nama.trim() || isLoading"
                        @click="handleSave">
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
import { ref } from "vue";
import "@/assets/css/pengeluaran-setting.css";

import Swal from "sweetalert2";

import {
    MagnifyingGlassIcon,
    PencilIcon,
    TrashIcon,
} from "@heroicons/vue/24/outline";

import { useJenisPengeluaran } from "@/composables/useJenisPengeluaran";
import { useFocusOnOpen } from "@/composables/useFocusOnOpen";
import { showSuccessAlert } from "@/composables/useSuccessAlert";

const {
    search,
    currentPage,
    itemsPerPage,
    isModalOpen,
    isLoading,
    isFetching,
    form,
    filteredData,
    paginatedData,
    totalItems,
    totalPages,
    startItem,
    endItem,
    paginatedPages,
    openModal,
    closeModal,
    saveData,
    deleteItem,
    fetchData,
    formatDate,
    statusChipClass,
    statusLabel,
    getDisplayDate,
} = useJenisPengeluaran();

const autoFocusField = ref(null);
useFocusOnOpen(isModalOpen, autoFocusField);

await fetchData();

async function handleSave() {

    const isEdit = Boolean(form.value.jenis_pengeluaran_id);
    const itemName = form.value.jenis_pengeluaran_nama;
    const success = await saveData();

    if (!success) return;

    await showSuccessAlert({
        action: isEdit ? "edit" : "add",
        itemName,
        listName: "jenis pengeluaran",
    });
}

async function confirmDelete(item) {
  const { default: Swal } = await import("sweetalert2");
  const result = await Swal.fire({
    title: "Hapus Data Jenis Pengeluaran?",
    html: `Data jenis pengeluaran "<strong>${item.jenis_pengeluaran_nama}</strong>" akan dihapus permanen dan tidak dapat dibatalkan.`,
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
        itemName: item.jenis_pengeluaran_nama,
        listName: "jenis pengeluaran",
      });
    }
  }
}
</script>