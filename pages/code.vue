<template>
  <div>
    <title>Menu Code</title>
    <div class="judul text-xl font-semibold mb-4">Menu Code</div>
    <div class="page-table-toolbar flex items-center justify-between">
      <input class="search-box standard-search-bar mb-2 rounded-md" v-model="searchQuery" type="text"
        placeholder="Search barang..." />

      <button class="btn-add mb-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 w-[104px] h-[30px]"
        @click="openModal">
        + Tambah
      </button>
    </div>

    
    <div class="datatable-wrapper sticky-action-shadow-wrapper" v-sticky-action-shadow>
      <div class="datatable-scroll">
        <table class="datatable w-full">
          <thead>
            <tr>
              <th class="px-4 py-2 text-left">No.</th>
              <th class="px-4 py-2 text-left">Kode Barang</th>
              <th class="px-4 py-2 text-left">Nama Barang</th>
              <th class="px-4 py-2 text-left">Jumlah Barang</th>
              <th class="px-4 py-2 text-left sticky-action table-action-left">Aksi</th>
            </tr>
          </thead>

          <tbody>
            <tr v-if="isLoading">
              <td colspan="5"><TableLoadingState /></td>
            </tr>
            <tr v-else-if="pagination.length === 0">
              <td colspan="5">
                <EmptyState
                  :search-query="searchQuery"
                  title="Data kode tidak ditemukan"
                  message="Belum ada data kode."
                />
              </td>
            </tr>
            <tr v-for="(barang, index) in pagination" :key="barang.jenisbarang_id">
              <td class="px-4 py-2">{{ index + 1 }}</td>
              <td class="px-4 py-2">{{ barang.jenisbarang_kode }}</td>
              <td class="px-4 py-2">{{ barang.jenisbarang_nama }}</td>
              <td class="px-4 py-2">{{ barang.jenisbarang_jumlah }}</td>

              <td class="px-4 py-2 sticky-action">
                <div class="flex space-x-2">
                  <button
                    class="px-2 py-1 bg-green-500 text-white hover:bg-green-600 rounded-md text-xs"
                      @click="openModelPrint(barang)"
                    >
                      Print
                  </button>

                  <button
                    class="px-2 py-1 bg-red-500 text-white hover:bg-red-600 rounded-md text-xs"
                      @click="deleteProduct(barang.jenisbarang_id, barang.jenisbarang_nama)"
                    >
                      Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="cl-pagination">
      <div class="cl-pagination-left">
        <span>
          Menampilkan {{ startItem }} sampai {{ endItem }} dari {{ listBarang.length }}
        </span>
        <span class="cl-pagination-sep">|</span>
        <span>Tampilkan</span>
        <select v-model="itemsPerPage" class="cl-perpage-select" @change="currentPage = 1">
          <option :value="10">10</option>
          <option :value="25">25</option>
          <option :value="50">50</option>
          <option :value="100">100</option>
        </select>
        <span>data</span>
      </div>
      <div class="cl-pagination-pages">
        <button class="cl-page-nav" :disabled="currentPage === 1" @click="currentPage = 1">
          &#xAB;
        </button>
        <button class="cl-page-nav" :disabled="currentPage === 1" @click="currentPage--">
          &#x3C;
        </button>
        <template v-for="(page, idx) in paginatedPages" :key="idx">
          <button v-if="page !== '...'" class="cl-page-btn" :class="{ 'cl-page-btn--active': currentPage === page }"
            @click="currentPage = page">
            {{ page }}
          </button>
          <span v-else class="cl-page-btn cl-page-btn--dots">
            ...
          </span>
        </template>
        <button class="cl-page-nav" :disabled="currentPage === totalPages" @click="currentPage++">
          &#x3E;
        </button>
        <button class="cl-page-nav" :disabled="currentPage === totalPages" @click="currentPage = totalPages">
          &#xBB;
        </button>
      </div>
    </div>

    <div v-if="isModalOpen" class="fixed inset-0 flex justify-center items-center bg-gray-800 z-[2000]"
      @click.self="closeModal">
      <div class="form-modal-container relative bg-white p-6 rounded-lg max-w-lg w-full">
        <button type="button" class="form-modal-close" aria-label="Tutup form" @click="closeModal"></button>
        <h3 class="text-xl font-semibold mb-4">Tambah Barang</h3>

        <form @submit.prevent="submitProduct">
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700">
              Kode Barang <span style="color:red">*</span>
            </label>
            <input ref="kodebarang" v-model="newProduct.jenisbarang_kode" type="text" maxlength="5"
              class="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="Masukkan kode barang" />
            <p v-if="errors.jenisbarang_kode" class="text-red-500 text-xs mt-1">
              {{ errors.jenisbarang_kode }}
            </p>
          </div>

          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700">
              Jenis Barang <span style="color:red">*</span>
            </label>
            <input v-model="newProduct.jenisbarang_nama" type="text"
              class="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="Masukkan jenis barang" />
            <p v-if="errors.jenisbarang_nama" class="text-red-500 text-xs mt-1">
              {{ errors.jenisbarang_nama }}
            </p>
          </div>

          <div class="flex justify-end form-add-actions">
            <button type="button" @click="closeModal"
              class="mr-4 px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400">
              Batal
            </button>
            <button type="submit" :disabled="isSubmitting"
              class="px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 disabled:bg-gray-400 disabled:cursor-not-allowed inline-flex items-center justify-center">
              <svg v-if="isSubmitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
              </svg>
              {{ isSubmitting ? "Menyimpan..." : "Simpan" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="isModalPrintOpen"
      class="fixed inset-0 flex justify-center items-center bg-gray-800 bg-opacity-50 z-[2000]"
      @click.self="closePrintModal">
      <div class="relative bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
        <button type="button" class="form-modal-close" aria-label="Tutup form" @click="closePrintModal"></button>
        <h3 class="text-lg font-semibold mb-4">Print Barcode</h3>
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700">Jumlah Kode</label>
          <input type="number" v-model="printJumlah" min="1"
            class="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="Masukkan jumlah kode" />
        </div>
        <div class="flex justify-end gap-3 form-add-actions barcode-print-actions">
          <button type="button" @click="closePrintModal">
            Batal
          </button>
          <button type="button" @click="handlePrint">
            Print
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from "vue";
import Swal from "sweetalert2";
import { transitionAfterSubmit } from "~/utils/submitTransition";
import { showSuccessAlert } from "~/composables/useSuccessAlert";
import { useRuntimeConfig } from "#imports";
const { $api } = useNuxtApp();
const kodebarang = ref(null);
const searchQuery = ref("");
const barang = ref([]);
const isLoading = ref(true);
const newProduct = ref({
  jenisbarang_nama: "",
  jenisbarang_kode: "",
  jenisbarang_jumlah: 0,
});
const errors = ref({});
const isModalOpen = ref(false);
const isModalPrintOpen = ref(false);
const selectedProduct = ref(null);
const printJumlah = ref(1);
const url = ref("");
const currentPage = ref(1);
const itemsPerPage = ref(10);
const isSubmitting = ref(false);

const fetchData = async () => {
  try {
    const response = await $api.get(`${url.value}/api/jenisbarang`);
    barang.value = response.data.data.map((item) => ({
      jenisbarang_id: item.jenisbarang_id,
      jenisbarang_kode: item.jenisbarang_kode,
      jenisbarang_nama: item.jenisbarang_nama,
      jenisbarang_jumlah: item.jumlah_barang,
      created_at: item.created_at,
    }));
  } catch (error) {
    console.error("Error fetching data:", error);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  const config = useRuntimeConfig();
  url.value = config.public.apiBase;
  fetchData();
});

const startItem = computed(() => {
  if (listBarang.value.length === 0) return 0;
  if (itemsPerPage.value === "all") return 1;

  return (currentPage.value - 1) * Number(itemsPerPage.value) + 1;
});

const endItem = computed(() => {
  if (listBarang.value.length === 0) return 0;
  if (itemsPerPage.value === "all") return listBarang.value.length;

  return Math.min(
    currentPage.value * Number(itemsPerPage.value),
    listBarang.value.length
  );
});

const listBarang = computed(() => {
  const sorted = [...barang.value].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
  const q = searchQuery.value.toLowerCase();
  return q
    ? sorted.filter(
      (item) =>
        item.jenisbarang_nama?.toLowerCase().includes(q) ||
        item.jenisbarang_kode?.toLowerCase().includes(q)
    )
    : sorted;
});

const pagination = computed(() => {
  if (itemsPerPage.value === "all") {
    return listBarang.value;
  }

  const start = (currentPage.value - 1) * itemsPerPage.value;
  return listBarang.value.slice(start, start + itemsPerPage.value);
});


const totalPages = computed(() => {
  if (itemsPerPage.value === "all") return 1;

  return Math.max(
    1,
    Math.ceil(listBarang.value.length / Number(itemsPerPage.value))
  );
});

const openModal = () => {
  isModalOpen.value = true;
  errors.value = {};
};

const closeModal = () => {
  isModalOpen.value = false;
  isSubmitting.value = false;
  newProduct.value = { jenisbarang_nama: "", jenisbarang_kode: "", jenisbarang_jumlah: 0 };
  errors.value = {};
};

function validateProduct() {
  errors.value = {};
  if (!newProduct.value.jenisbarang_kode.trim())
    errors.value.jenisbarang_kode = "Kode barang wajib diisi";
  else if (newProduct.value.jenisbarang_kode.length > 5)
    errors.value.jenisbarang_kode = "Kode barang maksimal 5 karakter";

  if (!newProduct.value.jenisbarang_nama.trim())
    errors.value.jenisbarang_nama = "Nama barang wajib diisi";

  return Object.keys(errors.value).length === 0;
}

const submitProduct = async () => {
  if (isSubmitting.value) return;
  if (!validateProduct()) {
    Swal.fire("Gagal!", "Silakan lengkapi semua field wajib.", "error");
    return;
  }

  const startedAt = Date.now();
  isSubmitting.value = true;
  const itemName = newProduct.value.jenisbarang_nama;
  try {
    const response = await $api.post(`${url.value}/api/jenisbarang`, {
      jenisbarang_kode: newProduct.value.jenisbarang_kode,
      jenisbarang_nama: newProduct.value.jenisbarang_nama,
      jenisbarang_jumlah: 0,
    });

    if (response.status === 201) {
      await transitionAfterSubmit(startedAt, () => {
        isSubmitting.value = false;
        closeModal();
        fetchData();
      });
      await showSuccessAlert({ action: "add", itemName, listName: "barang" });
    }
  } catch (error) {
    console.error("Error adding product:", error);
    isSubmitting.value = false;
    Swal.fire("Gagal!", "Terjadi kesalahan saat menambahkan produk.", "error");
  } finally {
    isSubmitting.value = false;
  }
};

watch(newProduct, () => {
  errors.value = {};
}, { deep: true });

const deleteProduct = async (id, itemName) => {
  const result = await Swal.fire({
    title: "Konfirmasi Hapus",
    text: `Anda yakin ingin menghapus "${itemName}"?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Ya, Hapus!",
    cancelButtonText: "Batal",
    reverseButtons: true,
  });

  if (result.isConfirmed) {
    try {
      await $api.delete(`${url.value}/api/jenisbarang/${id}`);
      barang.value = barang.value.filter((item) => item.jenisbarang_id !== id);
      await showSuccessAlert({ action: "delete", itemName, listName: "barang" });

    } catch (error) {
      Swal.fire("Gagal", "Terjadi kesalahan saat menghapus data.", "error");
    }
  }
};

const paginatedPages = computed(() => {
  if (itemsPerPage.value === "all") return [1];

  const total = totalPages.value;
  const current = currentPage.value;

  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, "...", total];
  if (current >= total - 2) return [1, "...", total - 2, total - 1, total];
  return [1, "...", current - 1, current, current + 1, "...", total];
});

const openModelPrint = (product) => {
  selectedProduct.value = { ...product };
  const tipe = "tunggal";

  printJumlah.value = product.jenisbarang_jumlah;
  isModalPrintOpen.value = true;
};

const handlePrint = async () => {
  const kodeBarang = selectedProduct.value.jenisbarang_kode;
  const jenisbarang_id = selectedProduct.value.jenisbarang_id;
  const tipeBarang = selectedProduct.value.jenisbarang_tipe;

  // const jumlah = tipeBarang === "majemuk" ? printJumlah.value : 1;
  const jumlah = Number(printJumlah.value);
  if (!jumlah || jumlah < 1) {
    alert("Jumlah harus minimal 1!");
    return;
  }

  try {
    let barcodeData = [];
    const response = await $api.post(`${url.value}/api/codebarang`, {
      jumlah_barang: jumlah,
      code_jenisbarang_id: jenisbarang_id,
    });
    barcodeData = response.data.data;

    const win = window.open("", "", "width=800,height=600");
    if (!win) return;

    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print Barcode</title>
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"><\/script>
          <style>
            @media print {
              @page {
                size: A4 landscape;
                margin: 0;
              }
              body {
                margin: 0;
              }
              .page {
                page-break-after: always;
                width: 100vw;
                height: 100vh;
                position: relative;
              }
            }
            .barcode-container {
              position: absolute;
              bottom: 20px;
              right: 20px;
              text-align: center;
              font-size: 10px;
            }
          </style>
        </head>
        <body>
          ${barcodeData
        .map(
          (item, i) => `
            <div class="page">
              <div class="barcode-container">
                <div>${item.code_nama}</div>
                <svg id="barcode-${i}"></svg>
              </div>
            </div>
          `
        )
        .join("")}

          <script>
            window.onload = function() {
              const barcodes = ${JSON.stringify(barcodeData)};
              for (let i = 0; i < barcodes.length; i++) {
                JsBarcode("#barcode-" + i, barcodes[i].code_nama, {
                  format: "CODE128",
                  lineColor: "#000",
                  width: 2,
                  height: 60,
                  displayValue: false
                });
              }
              window.print();
            }
          <\/script>
        </body>
      </html>
    `);

    win.document.close();
    closePrintModal();
  } catch (error) {
    console.error("Gagal update jumlah code barang:", error);
    alert("Gagal melakukan update jumlah barcode. Coba lagi.");
  }
};

const closePrintModal = () => {
  isModalPrintOpen.value = false;
  selectedProduct.value = null;
};

watch(isModalOpen, async (val) => {
  if (val) {
    await nextTick();
    kodebarang.value.focus();
  }
});
</script>

<style scoped>
* {
  font-family: "Nunito", sans-serif;
}

.search-box {
  border: 1px solid #ccc;
  padding: 10px;
  width: 385px;
  height: 34px;
}

.datatable {
  width: 100%;
  min-width: 1100px;
  max-width: none;

  border-collapse: collapse;

  font-size: 13px;

  table-layout: auto;
}

.datatable thead {
  background: #F3F4F6;
}

.datatable th,
.datatable td {
  padding: 10px;
  text-align: left;
  font-size: 12px;
}

.datatable th {
  padding: 12px 14px;

  text-align: left;

  font-size: 12px;
  font-weight: 600;

  color: #6B7280;

  white-space: nowrap;

  border-bottom: 1px solid #E5E7EB;

  user-select: none;
}

.btn-add {
  background-color: #3d8bfd;
  color: white;
  border-radius: 5px;
  cursor: pointer;
  font-size: 12px;
}

.btn-add:hover {
  background-color: #3d8bfd;
}

.fixed {
  position: fixed;
}

.bg-gray-800 {
  background-color: rgba(0, 0, 0, 0.5);
}

.bg-white input:focus {
  outline: none;
  border-color: #8e9196;
  color: #111827;
}

/* =========================================================
   RESPONSIVE - CODE PAGE
   
   TABLE WRAPPER
   ========================= */

.datatable-wrapper {
  width: 100%;
  max-width: 100%;
  min-width: 0;

  overflow-x: auto;
  overflow-y: hidden;

  /* border: 1px solid #E5E7EB; */
  border-radius: 12px;

  background: #fff;

  margin-bottom: 16px;

  -webkit-overflow-scrolling: touch;

  scrollbar-width: thin;
}

.datatable {
  width: 100%;
  min-width: 760px;
  max-width: none;
  border-collapse: collapse;
  table-layout: auto;
}

.datatable th,
.datatable td {
  padding: 10px;
  text-align: left;
  font-size: 12px;
  white-space: nowrap;
}

.search-box {
  width: 385px;
  max-width: 100%;
  box-sizing: border-box;
}


/* =========================================================
   TABLET
   768px - 1024px
   ========================================================= */

@media (max-width: 1024px) {

  .search-box {
    width: 300px;
    max-width: 100%;
  }

  .datatable-wrapper {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    overflow-x: auto;
    overflow-y: hidden;
  }

  .datatable {
    width: 800px !important;
    min-width: 800px !important;
    max-width: none !important;
  }
}

.datatable-scroll {
  overflow-x: auto;
}

.datatable th.sticky-action,
.datatable td.sticky-action {
  position: sticky;
  right: 0;
  z-index: 1;
  background-color: var(--row-bg);   /* bukan #ffffff lagi */
}

.datatable th.sticky-action {
  position: sticky;
  right: 0;
  z-index: 2;
  background-color: #f3f4f6;         /* header tetap sama dengan header lain */
}


/* =========================================================
   MOBILE
   <= 767px
   ========================================================= */

@media (max-width: 767px) {

  .judul {
    font-size: 18px !important;
  }


  .page-table-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .search-box {
    width: 100% !important;
    max-width: none;
    height: 40px;
    box-sizing: border-box;
  }

  .btn-add {
    width: 104px !important;
    height: 34px !important;
    padding: 0 12px;
    align-self: flex-end;
    font-size: 11px;
  }

  .datatable-wrapper {
    display: block;
    width: 100%;
    max-width: 100%;
    min-width: 0;

    overflow-x: auto;
    overflow-y: hidden;

    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
  }

  .datatable {
    display: table;

    width: 760px !important;
    min-width: 760px !important;
    max-width: none !important;

    table-layout: auto;
    border-collapse: collapse;
  }

  .datatable th,
  .datatable td {
    padding: 10px 12px;
    font-size: 12px;
    white-space: nowrap;
  }

  .flex.justify-between.items-center.mt-8.mb-4.text-xs {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .flex.justify-between.items-center.mt-8.mb-4.text-xs>div:first-child {
    justify-content: flex-start;
  }

  .flex.justify-between.items-center.mt-8.mb-4.text-xs>div:last-child {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
  }

  .flex.justify-between.items-center.mt-8.mb-4.text-xs>div:last-child button {
    white-space: nowrap;
  }

  .fixed.inset-0 {
    padding: 12px;
    box-sizing: border-box;
  }

  .fixed.inset-0>div {
    width: 100%;
    max-width: none;
    max-height: calc(100vh - 24px);
    overflow-y: auto;
    box-sizing: border-box;
  }

  .fixed.inset-0 form .flex.justify-end {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .fixed.inset-0 form .flex.justify-end button {
    width: 100%;
    margin: 0 !important;
  }
}


/* =========================================================
   SMALL PHONE
   <= 480px
   ========================================================= */

@media (max-width: 480px) {

  .judul {
    font-size: 17px !important;
  }

  .search-box {
    height: 40px;
    padding: 10px;
  }

  .btn-add {
    width: 90px !important;
    height: 32px !important;
    font-size: 10px;
    padding: 0 10px;
  }

  .datatable-wrapper {
    width: 100%;
    max-width: 100%;
    min-width: 0;

    overflow-x: auto;
    overflow-y: hidden;

    -webkit-overflow-scrolling: touch;
  }

  .datatable {
    display: table;

    width: 760px !important;
    min-width: 760px !important;
    max-width: none !important;

    table-layout: auto;
  }

  .datatable th,
  .datatable td {
    padding: 9px 10px;
    font-size: 11px;
    white-space: nowrap;
  }

  .flex.justify-between.items-center.mt-8.mb-4.text-xs>div:last-child {
    gap: 4px;
  }

  .flex.justify-between.items-center.mt-8.mb-4.text-xs>div:last-child button {
    padding: 6px 9px;
    font-size: 11px;
  }

  .fixed.inset-0 {
    padding: 8px;
  }

  .fixed.inset-0>div {
    max-height: calc(100vh - 16px);
  }
}

.datatable-wrapper {
  position: relative;
  display: flex;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border-radius: 12px;
  background: #fff;
}

.datatable-scroll {
  flex: 1 1 auto;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
}

.datatable {
  width: 100%;
  min-width: 900px;
  border-collapse: separate !important;
  border-spacing: 0;
}

.datatable-action {
  position: relative;
  flex: 0 0 150px;
  width: 150px;
  min-width: 150px;
  z-index: 2;
  background: #fff;
  overflow: hidden;
}

.datatable-action-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate !important;
  border-spacing: 0;
}

.datatable thead th,
.datatable-action-table thead th {
  height: 46px;
  box-sizing: border-box;
  background: #f3f4f6;
  color: #6b7280;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
  white-space: nowrap;
  border-bottom: 1px solid #e5e7eb;
}

.datatable tbody td,
.datatable-action-table tbody td {
  height: 49px;
  box-sizing: border-box;
  padding: 10px;
  font-size: 12px;
  white-space: nowrap;
}

.datatable-action-table tbody tr {
  height: 49px;
}

.datatable-action-table tbody tr:nth-child(odd) {
  background: #fff;
}

.datatable-action-table tbody tr:nth-child(even) {
  background: #f9fafb;
}

.datatable-action-table td > div {
  display: flex;
  align-items: center;
  gap: 8px;
  width: max-content;
}

@media (max-width: 1024px) {
  .datatable-wrapper {
    width: 100%;
    max-width: 100%;
  }

  .datatable {
    width: 900px;
    min-width: 900px;
  }

  .datatable-action {
    flex-basis: 150px;
    width: 150px;
    min-width: 150px;
  }
}
</style>