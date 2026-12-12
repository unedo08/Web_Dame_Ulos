<template>
    <div class="dv-page">

        <title>Setting - Divisi</title>

        <h1 class="dv-title">
            Divisi
        </h1>

        <div class="page-table-toolbar dv-toolbar">

            <div class="dv-search-wrap">

                <MagnifyingGlassIcon class="dv-search-icon" />

                <input v-model="search" type="text" placeholder="Cari divisi" class="dv-search-input" />

            </div>

            <button class="dv-btn-tambah" @click="openModal()">
                Tambah
            </button>

        </div>

        <div class="dv-table-wrap" v-sticky-action-shadow>

            <table class="dv-table">

                <thead>

                    <tr>

                        <th class="dv-th dv-th-no">
                            No
                        </th>

                        <th class="dv-th">
                            Nama Divisi
                        </th>

                        <th class="dv-th">
                            Terakhir Diperbaharui
                        </th>

                        <th class="dv-th dv-th-status">
                            Status
                        </th>

                        <th class="dv-th dv-th-aksi table-action-left">
                            Aksi
                        </th>

                    </tr>

                </thead>

                <tbody v-if="paginatedData.length > 0">

                    <tr v-for="(item, index) in paginatedData" :key="item.divisi_id" class="dv-tr">

                        <td class="dv-td dv-td-no">
                            {{
                                (currentPage - 1) * itemsPerPage
                                + index
                                + 1
                            }}
                        </td>

                        <td class="dv-td">
                            {{ item.divisi_nama }}
                        </td>

                        <td class="dv-td">
                            {{ formatDate(getDisplayDate(item)) }}
                        </td>

                        <td class="dv-td dv-td-status">

                            <span :class="[
                                'dv-chip',
                                'status-chip',
                                statusChipClass(item.divisi_status)
                            ]">
                                {{ statusLabel(item.divisi_status) }}
                            </span>

                        </td>

                        <td class="dv-td dv-td-aksi">
                            <div class="pm-aksi-inner">
                                <button @click="openModal(item)" class="dv-btn-icon">
                                    <PencilIcon class="dv-icon" />
                                </button>

                                <button @click="confirmDelete(item)" class="dv-btn-icon dv-btn-delete">
                                    <TrashIcon class="dv-icon delete" />
                                </button>
                            </div>
                        </td>

                    </tr>

                </tbody>

            </table>

            <div v-if="isFetching" class="dv-empty table-loading-container">
                <TableLoadingState />
            </div>
            <div v-else-if="filteredData.length === 0" class="dv-empty">
                <EmptyState
                    :search-query="search"
                    title="Data divisi tidak ditemukan"
                    message="Belum ada data divisi."
                />
            </div>

        </div>

        <div v-if="filteredData.length > 0" class="dv-pagination">

            <div class="dv-pagination-left">

                <span>
                    Menampilkan
                    {{ startItem }}
                    sampai
                    {{ endItem }}
                    dari
                    {{ totalItems }}
                </span>

                <span class="dv-pagination-sep">|</span>

                <span>Tampilkan</span>

                <select v-model="itemsPerPage" class="dv-per-page" @change="currentPage = 1">
                    <option :value="10">10</option>
                    <option :value="25">25</option>
                    <option :value="50">50</option>
                    <option :value="100">100</option>
                </select>

                <span>data</span>

            </div>

            <div class="dv-pagination-controls">

                <!-- First -->
                <button class="dv-page-btn" :disabled="currentPage === 1" @click="currentPage = 1">
                    &#xAB;
                </button>

                <!-- Previous -->
                <button class="dv-page-btn" :disabled="currentPage === 1" @click="currentPage--">
                    &#x3C;
                </button>

                <!-- Pages -->
                <template v-for="(page, idx) in paginatedPages" :key="idx">
                    <button v-if="page !== '...'" class="dv-page-btn" :class="{
                        'dv-page-active': currentPage === page
                    }" @click="currentPage = page">
                        {{ page }}
                    </button>

                    <span v-else class="dv-page-btn dv-page-ellipsis">
                        ...
                    </span>
                </template>

                <!-- Next -->
                <button class="dv-page-btn" :disabled="currentPage === totalPages" @click="currentPage++">
                    &#x3E;
                </button>

                <!-- Last -->
                <button class="dv-page-btn" :disabled="currentPage === totalPages" @click="currentPage = totalPages">
                    &#xBB;
                </button>
            </div>
        </div>

        <!-- MODAL -->
        <div v-if="isModalOpen" class="dv-modal-overlay" @click.self="closeModal">

            <div class="dv-modal">

                <div class="dv-modal-header">

                    <h2 class="dv-modal-title">
                        {{
                            form.divisi_id
                                ? "Edit Divisi"
                                : "Tambah Divisi"
                        }}
                    </h2>

                    <button class="dv-modal-close" aria-label="Tutup" @click="closeModal"></button>

                </div>

                <div class="dv-modal-body">

                    <label class="dv-label">

                        Nama Divisi

                        <span class="dv-required">
                            *
                        </span>

                    </label>

                    <input ref="autoFocusField" v-model="form.divisi_nama" type="text" placeholder="Masukkan nama divisi" class="dv-input" />

                    <label class="dv-label dv-label-status">
                        Status
                    </label>

                    <div class="dv-toggle-box">

                        <div class="dv-toggle-info">

                            <span class="dv-toggle-title">
                                Status divisi
                            </span>

                            <span class="dv-toggle-desc">

                                {{
                                    form.divisi_status == 1
                                        ? "Akan dapat digunakan dalam transaksi"
                                        : "Tidak dapat digunakan dalam transaksi"
                                }}

                            </span>

                        </div>

                        <label class="dv-switch">

                            <input type="checkbox" :checked="form.divisi_status == 1"
                                @change="form.divisi_status = $event.target.checked ? 1 : 0" />

                            <span class="dv-slider"></span>

                        </label>

                    </div>

                </div>

                <div class="dv-modal-footer form-add-actions">

                    <button class="dv-btn-batal" @click="closeModal">
                        Batal
                    </button>

                    <button class="dv-btn-simpan inline-flex items-center justify-center" :disabled="!form.divisi_nama.trim() || isLoading" @click="handleSave">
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
import "@/assets/css/divisi-setting.css";

import Swal from "sweetalert2";

import {
    MagnifyingGlassIcon,
    PencilIcon,
    TrashIcon,
} from "@heroicons/vue/24/outline";

import { useDivisi } from "@/composables/useDivisi";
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
} = useDivisi();

const autoFocusField = ref(null);
useFocusOnOpen(isModalOpen, autoFocusField);

await fetchData();

async function handleSave() {

    const isEdit = Boolean(form.value.divisi_id);
    const itemName = form.value.divisi_nama;
    const success = await saveData();

    if (!success) return;

    await showSuccessAlert({
        action: isEdit ? "edit" : "add",
        itemName,
        listName: "divisi",
    });
}

async function confirmDelete(item) {
    const { default: Swal } = await import("sweetalert2");
    const result = await Swal.fire({
        title: "Hapus Data Divisi?",
        html: `Data divisi "<strong>${item.divisi_nama}</strong>" akan dihapus permanen dan tidak dapat dibatalkan.`,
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
                itemName: item.divisi_nama,
                listName: "divisi",
            });
        }
    }
}
</script>