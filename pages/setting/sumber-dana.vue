<template>
    <div class="sd-page">

        <title>Setting - Sumber Dana</title>

        <h1 class="sd-title">
            Sumber Dana
        </h1>

        <div class="page-table-toolbar sd-toolbar">
            <div class="sd-search-wrap">
                <MagnifyingGlassIcon class="sd-search-icon" />
                <input v-model="search" type="text" placeholder="Cari sumber dana" class="sd-search-input" />
            </div>
            <button class="sd-btn-tambah" @click="openModal()">
                Tambah
            </button>
        </div>

        <div class="sd-table-wrap" v-sticky-action-shadow>
            <table class="sd-table">
                <thead>
                    <tr>
                        <th class="sd-th sd-th-no">No</th>
                        <th class="sd-th">Nama Sumber Dana</th>
                        <th class="sd-th">Terakhir Diperbaharui</th>
                        <th class="sd-th sd-th-status">Status</th>
                        <th class="sd-th sd-th-aksi table-action-left">Aksi</th>
                    </tr>
                </thead>

                <tbody v-if="paginatedData.length > 0">
                    <tr v-for="(item, index) in paginatedData" :key="item.sumber_dana_id" class="sd-tr">
                        <td class="sd-td sd-td-no">
                            {{
                                (currentPage - 1) * itemsPerPage
                                + index
                                + 1
                            }}
                        </td>

                        <td class="sd-td">
                            {{ item.sumber_dana_nama }}
                        </td>

                        <td class="sd-td">
                            {{ formatDate(getDisplayDate(item)) }}
                        </td>

                        <td class="sd-td sd-td-status">
                            <span :class="[
                                'sd-chip',
                                'status-chip',
                                statusChipClass(item.sumber_dana_status)
                            ]">
                                {{ statusLabel(item.sumber_dana_status) }}
                            </span>
                        </td>

                        <td class="sd-td sd-td-aksi">
                            <div class="pm-aksi-inner">
                                <button @click="openModal(item)" class="sd-btn-icon">
                                    <PencilIcon class="sd-icon" />
                                </button>

                                <button @click="confirmDelete(item)" class="sd-btn-icon sd-btn-delete">
                                    <TrashIcon class="sd-icon delete" />
                                </button>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>

            <div v-if="isFetching" class="sd-empty table-loading-container">
                <TableLoadingState />
            </div>
            <div v-else-if="filteredData.length === 0" class="sd-empty">
                <EmptyState
                    :search-query="search"
                    title="Data sumber dana tidak ditemukan"
                    message="Belum ada data sumber dana."
                />
            </div>

        </div>

        <div v-if="filteredData.length > 0" class="sd-pagination">

            <div class="sd-pagination-left">

                <span>
                    Menampilkan
                    {{ startItem }}
                    sampai
                    {{ endItem }}
                    dari
                    {{ totalItems }}
                </span>

                <span class="sd-pagination-sep">|</span>

                <span>Tampilkan</span>

                <select v-model="itemsPerPage" class="sd-per-page" @change="currentPage = 1">
                    <option :value="10">10</option>
                    <option :value="25">25</option>
                    <option :value="50">50</option>
                    <option :value="100">100</option>
                </select>

                <span>data</span>

            </div>

            <div class="sd-pagination-controls">

                <!-- First -->
                <button class="sd-page-btn" :disabled="currentPage === 1" @click="currentPage = 1">
                    &#xAB;
                </button>

                <!-- Previous -->
                <button class="sd-page-btn" :disabled="currentPage === 1" @click="currentPage--">
                    &#x3C;
                </button>

                <!-- Pages -->
                <template v-for="(page, idx) in paginatedPages" :key="idx">
                    <button v-if="page !== '...'" class="sd-page-btn" :class="{
                        'sd-page-active': currentPage === page
                    }" @click="currentPage = page">
                        {{ page }}
                    </button>

                    <span v-else class="sd-page-btn sd-page-ellipsis">
                        ...
                    </span>
                </template>

                <!-- Next -->
                <button class="sd-page-btn" :disabled="currentPage === totalPages" @click="currentPage++">
                    &#x3E;
                </button>

                <!-- Last -->
                <button class="sd-page-btn" :disabled="currentPage === totalPages" @click="currentPage = totalPages">
                    &#xBB;
                </button>

            </div>

        </div>

        <!-- MODAL -->
        <div v-if="isModalOpen" class="sd-modal-overlay" @click.self="closeModal">

            <div class="sd-modal">

                <div class="sd-modal-header">

                    <h2 class="sd-modal-title">
                        {{
                            form.sumber_dana_id
                                ? "Edit Sumber Dana"
                                : "Tambah Sumber Dana"
                        }}
                    </h2>

                    <button class="sd-modal-close" aria-label="Tutup" @click="closeModal"></button>

                </div>

                <div class="sd-modal-body">

                    <label class="sd-label">

                        Nama Sumber Dana

                        <span class="sd-required">
                            *
                        </span>

                    </label>

                    <input ref="autoFocusField" v-model="form.sumber_dana_nama" type="text" placeholder="Masukkan nama sumber dana"
                        class="sd-input" />

                    <label class="sd-label sd-label-status">
                        Status
                    </label>

                    <div class="sd-toggle-box">

                        <div class="sd-toggle-info">

                            <span class="sd-toggle-title">
                                Status sumber dana
                            </span>

                            <span class="sd-toggle-desc">

                                {{
                                    form.sumber_dana_status == 1
                                        ? "Akan dapat digunakan dalam transaksi"
                                        : "Tidak dapat digunakan dalam transaksi"
                                }}

                            </span>

                        </div>

                        <label class="sd-switch">

                            <input type="checkbox" :checked="form.sumber_dana_status == 1"
                                @change="form.sumber_dana_status = $event.target.checked ? 1 : 0" />

                            <span class="sd-slider"></span>

                        </label>

                    </div>

                </div>

                <div class="sd-modal-footer form-add-actions">

                    <button class="sd-btn-batal" @click="closeModal">
                        Batal
                    </button>

                    <button class="sd-btn-simpan inline-flex items-center justify-center" :disabled="!form.sumber_dana_nama.trim() || isLoading"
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
import "@/assets/css/sumber-dana-setting.css";

import Swal from "sweetalert2";

import {
    MagnifyingGlassIcon,
    PencilIcon,
    TrashIcon,
} from "@heroicons/vue/24/outline";

import { useSumberDana } from "@/composables/useSumberDana";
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
} = useSumberDana();

const autoFocusField = ref(null);
useFocusOnOpen(isModalOpen, autoFocusField);

await fetchData();

async function handleSave() {

    const isEdit = Boolean(form.value.sumber_dana_id);
    const itemName = form.value.sumber_dana_nama;
    const success = await saveData();

    if (!success) return;

    await showSuccessAlert({
        action: isEdit ? "edit" : "add",
        itemName,
        listName: "sumber dana",
    });
}

async function confirmDelete(item) {
    const { default: Swal } = await import("sweetalert2");
    const result = await Swal.fire({
        title: "Hapus Data Sumber Dana?",
        html: `Data sumber dana "<strong>${item.sumber_dana_nama}</strong>" akan dihapus permanen dan tidak dapat dibatalkan.`,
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
                itemName: item.sumber_dana_nama,
                listName: "sumber dana",
            });
        }
    }
}
</script>