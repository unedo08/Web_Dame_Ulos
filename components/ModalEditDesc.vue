<template>
  <div v-if="show" class="po-desc-overlay fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-[2000]" @click.self="closeModal">
    <div class="po-desc-modal bg-white rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-lg relative">
      <div class="form-modal-header">
        <h2 class="text-xl font-bold">Edit Barang Ready</h2>
        <button class="form-modal-close-size" aria-label="Tutup form" @click="closeModal"></button>
      </div>

      <form>
        <div class="ready-edit-fields grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label>Kode Barang <span style="color:red">*</span></label>
            <input v-model="form.code" type="text" required class="form-control bg-gray-100 border-gray-300" readonly
              disabled />
          </div>
          <div class="hidden">
            <label>Kode Barang <span style="color:red">*</span></label>
            <input v-model="form.barangentry_code_id" type="text" required class="form-control" />
          </div>

          <div>
            <label>Nama Ulos <span style="color:red">*</span></label>
            <input v-model="form.barangentry_nama" type="text" required class="form-control" />
          </div>

          <div>
            <label>Warna Ulos <span style="color:red">*</span></label>
            <input v-model="form.barangentry_warna" type="text" required class="form-control" />
          </div>

          <div>
            <label>Nama Penenun <span style="color:red">*</span></label>
            <input v-model="form.barangentry_nama_penenun" type="text" required class="form-control" />
          </div>

          <div>
            <label>Nama Panirat <span style="color:red">*</span></label>
            <input v-model="form.barangentry_nama_panirat" type="text" required class="form-control" />
          </div>

          <div>
            <label>Dyer <span style="color:red">*</span></label>
            <input v-model="form.barangentry_dryer" type="text" required class="form-control" />
          </div>

          <div>
            <label>Modal <span style="color:red">*</span></label>
            <div class="flex">
              <div class="modal-currency-prefix bg-gray-100 border border-gray-300 rounded-l-md px-3 flex items-center text-gray-600 text-sm">
                Rp
              </div>
              <input v-model="formattedModal" @input="updateModal" type="text" required
                class="w-full border border-gray-300 rounded-r-md px-3 py-2 text-right focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
          </div>

          <div>
            <label>Harga Price Tag <span style="color:red">*</span></label>
            <div class="flex">
              <div class="modal-currency-prefix bg-gray-100 border border-gray-300 rounded-l-md px-3 flex items-center text-gray-600 text-sm">
                Rp
              </div>
              <input v-model="formattedPriceTag" @input="updatePriceTag" type="text" required
                class="w-full border border-gray-300 rounded-r-md px-3 py-2 text-right focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
          </div>

          <div>
            <label>Harga Net <span style="color:red">*</span></label>
            <div class="flex">
              <div class="modal-currency-prefix bg-gray-100 border border-gray-300 rounded-l-md px-3 flex items-center text-gray-600 text-sm">
                Rp
              </div>
              <input v-model="formattedHargaNet" @input="updateHargaNet" type="text" required
                class="w-full border border-gray-300 rounded-r-md px-3 py-2 text-right focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
          </div>

          <!-- <div>
            <label>Ukuran Ulos <span style="color:red">*</span></label>
            <input v-model="form.barangentry_ukuran_ulos" type="text" required class="form-control" />
          </div>

          <div>
            <label>Ukuran Mandar</label>
            <input v-model="form.barangentry_ukuran_mandar" type="text" class="form-control" />
          </div> -->
          <div>
            <label>Jumlah Barang</label>
            <input v-model="form.barangentry_jumlah_barang" type="text" class="form-control" />
          </div>
        </div>

        <div class="po-desc-actions form-add-actions flex justify-end mt-6 space-x-4">
          <button type="button" class="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400" @click="closeModal">
            Batal
          </button>
          <button type="button" @click="submitForm" :disabled="isSubmittingEdit"
            class="bg-cyan-600 text-white px-6 py-2 rounded-md hover:bg-cyan-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed inline-flex items-center justify-center">
            <svg v-if="isSubmittingEdit" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
              xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
            </svg>
            {{ isSubmittingEdit ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import Swal from 'sweetalert2';
import { showSuccessAlert } from "~/composables/useSuccessAlert";
import { transitionAfterSubmit } from '~/utils/submitTransition';
import { useRuntimeConfig } from "#imports";
const { $api } = useNuxtApp();
const url = ref("");
const isSubmittingEdit = ref(false);

onMounted(async () => {
  const config = useRuntimeConfig();
  url.value = config.public.apiBase;
});

const props = defineProps({
  id: Number,
  show: Boolean,
});
const emit = defineEmits(['close', 'saved']);

const loading = ref(false);
const form = ref({
  code: '',
  barangentry_code_id: '',
  barangentry_nama: '',
  barangentry_warna: '',
  barangentry_nama_penenun: '',
  barangentry_nama_panirat: '',
  barangentry_dryer: '',
  barangentry_modal: 0,
  barangentry_price_tag: 0,
  barangentry_harga_net: 0,
  // barangentry_ukuran_ulos: '',
  // barangentry_ukuran_mandar: '',
  barangentry_jumlah_barang: 0
});

const formatNumber = (value) => {
  if (value === null || value === undefined || value === '') return '';
  return Number(value || 0).toLocaleString('id-ID');
};

const parseNumber = (val) => {
  return Number(String(val).replace(/\./g, '')) || 0;
};

const formattedModal = ref('');
const formattedPriceTag = ref('');
const formattedHargaNet = ref('');

const updateModal = (e) => {
  if (!e.target.value.trim()) {
    form.value.barangentry_modal = '';
    formattedModal.value = '';
    return;
  }

  const raw = parseNumber(e.target.value);
  form.value.barangentry_modal = raw;
  formattedModal.value = formatNumber(raw);
};

const updatePriceTag = (e) => {
  if (!e.target.value.trim()) {
    form.value.barangentry_price_tag = '';
    formattedPriceTag.value = '';
    return;
  }

  const raw = parseNumber(e.target.value);
  form.value.barangentry_price_tag = raw;
  formattedPriceTag.value = formatNumber(raw);
};

const updateHargaNet = (e) => {
  if (!e.target.value.trim()) {
    form.value.barangentry_harga_net = '';
    formattedHargaNet.value = '';
    return;
  }

  const raw = parseNumber(e.target.value);
  form.value.barangentry_harga_net = raw;
  formattedHargaNet.value = formatNumber(raw);
};

const loadData = async () => {
  try {
    const res = await $api.get(`${url.value}/api/entrybarang/${props.id}`);
    form.value = { ...res.data.data };
    const code = await $api.get(`${url.value}/api/codebarang/${form.value.barangentry_code_id}`)
    form.value.code = code.data.code_nama;

    formattedModal.value = formatNumber(form.value.barangentry_modal);
    formattedPriceTag.value = formatNumber(form.value.barangentry_price_tag);
    formattedHargaNet.value = formatNumber(form.value.barangentry_harga_net);
  } catch (err) {
    Swal.fire("Gagal", "Gagal memuat data!", "error");
  }
};

const submitForm = async () => {
  if (isSubmittingEdit.value) return;

  const requiredTextFields = [
    form.value.barangentry_nama,
    form.value.barangentry_warna,
    form.value.barangentry_nama_penenun,
    form.value.barangentry_nama_panirat,
    form.value.barangentry_dryer,
  ];
  const requiredPriceFields = [
    formattedModal.value,
    formattedPriceTag.value,
    formattedHargaNet.value,
  ];

  if (
    requiredTextFields.some((value) => !String(value ?? '').trim()) ||
    requiredPriceFields.some((value) => !value.trim())
  ) {
    await Swal.fire(
      'Field wajib belum lengkap',
      'Lengkapi semua field wajib sebelum menyimpan.',
      'warning'
    );
    return;
  }

  const startedAt = Date.now();
  const itemName = form.value.barangentry_nama;
  isSubmittingEdit.value = true;
  try {
    const payload = {
      barangentry_code_id: String(form.value.barangentry_code_id),
      barangentry_nama: form.value.barangentry_nama,
      barangentry_warna: form.value.barangentry_warna,
      barangentry_nama_penenun: form.value.barangentry_nama_penenun,
      barangentry_nama_panirat: form.value.barangentry_nama_panirat,
      barangentry_dryer: form.value.barangentry_dryer,
      barangentry_modal: Number(form.value.barangentry_modal),
      barangentry_price_tag: Number(form.value.barangentry_price_tag),
      barangentry_harga_net: Number(form.value.barangentry_harga_net),
      // barangentry_ukuran_ulos: form.value.barangentry_ukuran_ulos,
      // barangentry_ukuran_mandar: form.value.barangentry_ukuran_mandar,
      barangentry_jumlah_barang: form.value.barangentry_jumlah_barang,
    }
    await $api.put(`${url.value}/api/entrybarang/ready-stock-desc/${props.id}`, payload);
    await transitionAfterSubmit(startedAt, () => {
      isSubmittingEdit.value = false;
      emit('saved');
      closeModal();
    });
    await showSuccessAlert({ action: "edit", itemName, listName: "barang" });
  } catch (err) {
    isSubmittingEdit.value = false;
    Swal.fire("Gagal", "Gagal menyimpan data!", "error");
  } finally {
    isSubmittingEdit.value = false;
  }
};

const closeModal = () => {
  emit('close');
};

watch(() => props.show, (newVal) => {
  if (newVal && props.id) {
    loadData();
  }
});
</script>

<style scoped>
.form-control {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  padding: 0.5rem 0.75rem;
  margin-bottom: 0;
  outline: none;
}

.ready-edit-fields > div > .flex {
  width: 100%;
  min-width: 0;
}

.ready-edit-fields > div > .flex > input {
  flex: 1 1 0%;
  min-width: 0;
}

.form-control:focus {
  border-color: #06b6d4;
  box-shadow: 0 0 0 3px rgba(6, 182, 212, 0.3);
}

.bg-gray-800 {
  background-color: rgba(0, 0, 0, 0.5);
}

@media (max-width: 767px) {
  .po-desc-overlay {
    align-items: flex-start !important;
    padding: 12px !important;
  }

  .po-desc-modal {
    box-sizing: border-box;
    width: 100% !important;
    max-width: 560px !important;
    max-height: calc(100vh - 24px) !important;
    max-height: calc(100dvh - 24px) !important;
    margin: 0 auto !important;
    padding: 16px !important;
  }

  .po-desc-modal h2 {
    margin: 0 36px 16px 0 !important;
    line-height: 1.35;
  }

  .ready-edit-fields {
    grid-template-columns: minmax(0, 1fr) !important;
    gap: 12px !important;
  }

  .ready-edit-fields > div:not(.hidden) {
    min-width: 0;
  }

  .ready-edit-fields .form-control {
    box-sizing: border-box;
    margin-bottom: 0;
  }

  .po-desc-actions {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px !important;
    margin-top: 16px !important;
  }

  .po-desc-actions button {
    width: 100%;
    min-width: 0;
    padding-left: 8px;
    padding-right: 8px;
    white-space: normal;
  }
}
</style>
