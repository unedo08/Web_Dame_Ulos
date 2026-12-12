<template>
  <div v-if="show" class="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40" @click.self="closeModal">
    <div class="bg-white border border-gray-300 shadow-lg rounded-[10px] w-[800px] max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center px-6 py-4">
        <h2 class="text-lg font-bold">Form Marketing</h2>
        <button @click="$emit('close')" class="form-modal-close-size form-modal-close-inline text-gray-500 hover:text-gray-700" aria-label="Tutup form"></button>
      </div>

      <div class="p-6">
        <table class="w-full border border-gray-200 rounded-md mb-4 text-sm">
          <thead class="bg-gray-100">
            <tr>
              <th class="px-3 py-2">Pilih</th>
              <th class="px-3 py-2">Kode Barang</th>
              <th class="px-3 py-2">Nama Barang</th>
              <th class="px-3 py-2 text-center">Jumlah</th>
              <th class="px-3 py-2 text-right">Harga</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in barang" :key="index">
              <td class="px-3 py-2 text-center">
                <input type="checkbox" v-model="item.is_check" class="h-4 w-4" />
              </td>
              <td class="px-3 py-2 text-center">{{ item.kode }}</td>
              <td class="px-3 py-2 text-center">{{ item.nama }}</td>
              <td class="px-3 py-2 text-center">{{ item.jumlah }}</td>
              <td class="px-3 py-2 text-right">{{ formatCurrency(item.harga) }}</td>
              <td class="hidden"> {{ item.platform }}</td>
            </tr>
          </tbody>
        </table>

        <div class="font-semibold mb-4">Nama Akun: {{ namaAkun }}</div>

        <div class="grid grid-cols-2 gap-4">

          <div>
            <label class="block text-sm font-medium mb-1">Nama Penerima <span style="color:red">*</span></label>
            <input v-model="form.nama_penerima" type="text" class="w-full border rounded-md px-3 py-2"
              placeholder="Masukkan nama penerima" />
            <p v-if="errors.nama_penerima" class="text-red-500 text-sm mt-1">{{ errors.nama_penerima }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">No Telepon/WA <span style="color:red">*</span></label>
            <input v-model="form.no_telepon" type="text" class="w-full border rounded-md px-3 py-2"
              placeholder="Masukkan nomor telepon" />
            <p v-if="errors.no_telepon" class="text-red-500 text-sm mt-1">{{ errors.no_telepon }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Metode Pembayaran <span style="color:red">*</span></label>

            <select v-model="form.metode" class="w-full border rounded-md px-3 py-2">
              <option value="" disabled>Pilih metode pembayaran</option>

              <option v-for="cb in caraBayarList" :key="cb.id" :value="cb.carabayar_kode">
                {{ cb.carabayar_nama }}
              </option>
            </select>

            <p v-if="errors.metode" class="text-red-500 text-sm mt-1">{{ errors.metode }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Biaya Pengiriman <span style="color:red">*</span></label>
            <input :value="formattedBiayaPengiriman" @input="onInputBiayaPengiriman" type="text"
              class="w-full border rounded-md px-3 py-2" placeholder="Masukkan biaya pengiriman" />
            <p v-if="errors.biaya_pengiriman" class="text-red-500 text-sm mt-1">{{ errors.biaya_pengiriman }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Alamat <span style="color:red">*</span></label>
            <textarea v-model="form.alamat" rows="2" class="w-full border rounded-md px-3 py-2"
              placeholder="Masukkan alamat lengkap"></textarea>
            <p v-if="errors.alamat" class="text-red-500 text-sm mt-1">{{ errors.alamat }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Pengiriman<span style="color:red">*</span></label>

            <select v-model="form.pengiriman" class="w-full border rounded-md px-3 py-2">
              <option value="" disabled>Pilih Pengiriman</option>

              <option v-for="jp in jenisPengiriman" :key="jp.id" :value="jp.jenispengiriman_nama">
                {{ jp.jenispengiriman_nama }}
              </option>
            </select>

            <p v-if="errors.pengiriman" class="text-red-500 text-sm mt-1">{{ errors.pengiriman }}</p>
          </div>
        </div>
      </div>

      <div class="flex justify-end gap-2 px-6 py-4 form-add-actions">
        <button @click="closeModal" class="px-4 py-2 rounded-md border border-gray-300 text-gray-800">Batal</button>

        <button @click="submitForm" :disabled="isSubmitting"
          class="px-4 py-2 rounded-md bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center">
          <svg v-if="isSubmitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
            xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
          </svg>
          {{ isSubmitting ? "Menyimpan..." : "Simpan" }}
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from "vue";
import { useRuntimeConfig } from "#imports";
import Swal from "sweetalert2";
import { transitionAfterSubmit } from "~/utils/submitTransition";
import { showSuccessAlert } from "~/composables/useSuccessAlert";
const { $api } = useNuxtApp();

const props = defineProps({
  show: Boolean,
  namaAkun: String,
  barang: Array,
});

const emit = defineEmits(["close", "save"]);

const url = ref("");
const caraBayarList = ref([]);
const jenisPengiriman = ref([]);

const isSubmitting = ref(false);

const form = ref({
  nama_penerima: "",
  no_telepon: "",
  metode: "",
  biaya_pengiriman: "",
  alamat: "",
  pengiriman: "",
});

const errors = reactive({});

onMounted(async () => {
  const config = useRuntimeConfig();
  url.value = config.public.apiBase;

  try {
    const res = await $api.get(`${url.value}/api/carabayar`);
    const resJenisPengiriman = await $api.get(`${url.value}/api/jenispengiriman/all`);
    caraBayarList.value = res.data.data;
    jenisPengiriman.value = resJenisPengiriman.data.data;
  } catch (err) { }
});

const jumlahBarang = computed(() =>
  props.barang.filter(i => i.is_check).reduce((a, b) => a + Number(b.jumlah), 0)
);

const subtotal = computed(() =>
  props.barang.filter(i => i.is_check).reduce((a, b) => a + b.harga * b.jumlah, 0)
);

function parseRupiah(v) {
  return v ? v.toString().replace(/\D/g, "") : "";
}

const formattedBiayaPengiriman = computed(() =>
  form.value.biaya_pengiriman
    ? Number(form.value.biaya_pengiriman).toLocaleString("id-ID")
    : ""
);

function onInputBiayaPengiriman(e) {
  form.value.biaya_pengiriman = parseRupiah(e.target.value);
}

function validate() {
  errors.nama_penerima = form.value.nama_penerima ? "" : "Nama Penerima wajib diisi";
  errors.no_telepon = form.value.no_telepon ? "" : "No Telepon wajib diisi";
  errors.metode = form.value.metode ? "" : "Metode Pembayaran wajib diisi";
  errors.biaya_pengiriman = form.value.biaya_pengiriman ? "" : "Biaya Pengiriman wajib diisi";
  errors.alamat = form.value.alamat ? "" : "Alamat wajib diisi";
  errors.pengiriman = form.value.pengiriman ? "" : "Jenis Pengiriman wajib diisi";

  return Object.values(errors).every(e => !e);
}

async function submitForm() {
  if (isSubmitting.value) return;
  if (!validate()) {
    Swal.fire("Gagal!", "Silakan lengkapi semua field wajib.", "error");
    return;
  }

  const barangTerpilih = props.barang.filter(i => i.is_check);
  if (barangTerpilih.length === 0) {
    Swal.fire("Gagal!", "Pilih minimal satu barang!", "warning");
    return;
  }

  const startedAt = Date.now();
  const itemName = props.namaAkun;
  isSubmitting.value = true;

  try {
    const totalHarga = barangTerpilih.reduce((sum, item) => {
      return sum + Number(item.harga);
    }, 0);

    const totalJumlah = barangTerpilih.reduce((sum, item) => {
      return sum + Number(item.jumlah);
    }, 0);

    const trx = await $api.post(`${url.value}/api/transaksi`, {
      transaksi_nama_customer: props.namaAkun,
      transaksi_nomor_telepon: form.value.no_telepon,
      transaksi_jumlah_barang: totalJumlah,
      transaksi_total_harga: totalHarga,
      transaksi_cara_bayar: form.value.metode,
      transaksi_tipe: "Live",
      transaksi_status: "Live",
      transaksi_catatan: ""
    });

    const transaksi_id = trx.data.data.transaksi_id;
    for (const item of barangTerpilih) {
      const barangRes = await $api.get(
        `${url.value}/api/entrybarang/getDataByCode/${item.kode}`
      );
      const barangData = barangRes.data;
      await $api.post(`${url.value}/api/transaksi-detail`, {
        transaksidetail_transaksi_id: transaksi_id,
        transaksidetail_barang_id: barangData.data.barangentry_id,
        transaksidetail_jumlah_barang: item.jumlah,
        transaksidetail_harga_barang: Number(item.harga),
        transaksidetail_platform: item.platform,
        transaksidetail_status_penjualan: 1
      });

      await $api.patch(
        `${url.value}/api/live-barang/${item.live_order_id}/check`,
        {}
      );
    }

    await $api.post(`${url.value}/api/pengiriman-barang`, {
      pengirimanBarang_transaksi_id: transaksi_id,
      pengirimanBarang_nama_penerima: form.value.nama_penerima,
      pengirimanBarang_akun_penerima: props.namaAkun,
      pengirimanBarang_no_telepon: form.value.no_telepon,
      pengirimanBarang_harga_kirim_barang: form.value.biaya_pengiriman,
      pengirimanBarang_jenis_pengiriman_barang: form.value.pengiriman,
      pengirimanBarang_alamat_pengiriman_barang: form.value.alamat,
      pengirimanBarang_catatan: "",
      pengirimanBarang_status: "Proses",
    });

    await transitionAfterSubmit(startedAt, () => {
      isSubmitting.value = false;
      emit("save");
      emit("close");
    });
    await showSuccessAlert({ action: "add", itemName, listName: "transaksi" });

  } catch (err) {
    isSubmitting.value = false;
    Swal.fire("Gagal!", "Terjadi kesalahan saat menyimpan.", "error");
  } finally {
    isSubmitting.value = false;
  }
}

function closeModal() {
  emit("close");
  form.value = {
    nama_penerima: "",
    no_telepon: "",
    metode: "",
    biaya_pengiriman: "",
    alamat: "",
    pengiriman: "",
  };
}

function formatCurrency(v) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(v);
}
</script>

<style scoped>
* {
  font-family: "Poppins", "Inter", sans-serif;
}

table {
  border: 1px solid #E4E6FC;
}

th {
  background: #F8F8FB;
}

td {
  border-top: 1px solid #E4E6FC;
}

input,
textarea,
select {
  border: 1px solid #E4E6FC;
  background: #FDFDFF;
  padding: 8px 10px;
  border-radius: 6px;
}

input:focus,
textarea:focus,
select:focus {
  border-color: #0A84FF;
  box-shadow: 0 0 0 2px rgba(10, 132, 255, 0.15);
}

button.bg-blue-500:hover {
  background-color: #0077e6;
}
</style>
