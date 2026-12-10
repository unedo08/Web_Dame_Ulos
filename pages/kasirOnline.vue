<template>
  <div class="judul text-xl font-semibold mb-4">Menu Kasir</div>

  <div class="flex items-start justify-between pt-2">
    <!-- Input Section -->
    <div class="flex flex-col flex-1 space-y-2">
      <input class="search-box p-2 border rounded-md" v-model="searchQueryCustomer" type="text"
        placeholder="Nama Customer" />
      <input class="search-box p-2 border rounded-md" v-model="searchQueryPhone" type="text"
        placeholder="Nomor Telepon" />
    </div>

    <div class="flex space-x-2 ml-4">
      <button class="bg-green-500 text-white rounded-md hover:bg-green-600 w-[104px] h-[34px]"
        @click="openModalOnline = true">
        Online
      </button>
    </div>
  </div>

  <div>
    <table class="datatable">
      <thead>
        <tr>
          <th>No</th>
          <th>Nama Item</th>
          <th>Jumlah</th>
          <th>Harga</th>
          <th class="hidden">code</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="datatableItems.length === 0">
          <td colspan="5">
            <EmptyState
              :search-query="searchQueryCustomer"
              title="Data customer tidak ditemukan"
              message="Belum ada data customer."
            />
          </td>
        </tr>
        <tr v-for="(item, index) in datatableItems" :key="index">
          <td>{{ index + 1 }}</td>
          <td>{{ item.barangentry_nama }}</td>
          <td>
            <input type="number" v-model.number="item.quantity" class="w-16 border px-2 py-1" min="1" />
            <!-- {{ item.quantity }} -->
          </td>
          <td>
            <input type="number" v-model.number="item.barangentry_harga_net" class="w-28 border rounded px-2 py-1"
              min="0" />
            <!-- {{ item.barangentry_harga_net }} -->
          </td>
          <td class="hidden">{{ item.code_nama }}</td>
        </tr>
      </tbody>
    </table>
    <div class="mt-4 text-right font-semibold text-lg">
      Subtotal: {{ formatRupiah(subtotal) }}
    </div>
  </div>

  <ModalOnline v-if="openModalOnline" @close="openModalOnline = false" @submit-online="handleSubmitOnline" />
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import ModalOnline from "../components/ModalOnline.vue";
import axios from "axios";
import { useRuntimeConfig } from "#imports";

const searchQueryCustomer = ref("");
const searchQueryPhone = ref("");
const url = ref("");
const openModalOnline = ref(false)

const barcodeInput = ref("");
let barcodeTimeout = null;

const datatableItems = ref([]);

onMounted(() => {
  const config = useRuntimeConfig();
  url.value = config.public.apiBase;
  window.addEventListener("keydown", handleBarcodeInput);
});

const subtotal = computed(() => {
  return datatableItems.value.reduce((total, item) => {
    const qty = item.quantity || 0;
    const harga = parseFloat(item.barangentry_harga_net) || 0;
    return total + qty * harga;
  }, 0);
});

function formatRupiah(number) {
  return number.toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  });
}

async function handleSubmitOnline(form, done) {
  if (!form.metodePembayaran) {
    alert("Pilih metode pembayaran");
    done?.();
    return;
  }

  const jumlahBarang = datatableItems.value.reduce(
    (total, item) => total + (item.quantity || 0),
    0
  );

  const payload = {
    transaksi_nama_customer: form.namaPenerima,
    transaksi_nomor_telepon: form.nomor_telepon,
    transaksi_jumlah_barang: jumlahBarang,
    transaksi_total_harga: subtotal.value,
    transaksi_cara_bayar: form.metodePembayaran,
    transaksi_tipe: "online",
    transaksi_status: "pending",
    transaksi_catatan: form.catatan,
  };

  try {
    const token = sessionStorage.getItem("auth_token")
    const { data } = await axios.post(`${url.value}/api/transaksi`, payload, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    });
    const transaksi_id = data.data.transaksi_id;

    for (const item of datatableItems.value) {
      try {
        const { data: barangResponse } = await axios.get(
          `${url.value}/api/entrybarang/getDataByCode/${item.code_nama}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          }
        }
        );

        const barangData = barangResponse.data;
        if (!barangData || !barangData.barangentry_id) {
          // console.warn(`Barang tidak ditemukan untuk kode: ${item.code_nama}`);
          continue;
        }

        const detailPayload = {
          transaksidetail_transaksi_id: transaksi_id,
          transaksidetail_barang_id: barangData.barangentry_id,
          transaksidetail_jumlah_barang: item.quantity,
          transaksidetail_harga_barang: item.barangentry_harga_net,
        };

        await axios.post(`${url.value}/api/transaksi-detail`, detailPayload, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          }
        });
      } catch (innerErr) {
        console.error("Gagal menambahkan detail transaksi:", innerErr);
      }
    }

    const pengirimanPayload = {
      pengirimanBarang_transaksi_id: transaksi_id,
      pengirimanBarang_nama_penerima: form.namaPenerima,
      pengirimanBarang_akun_penerima: form.namaAkun,
      pengirimanBarang_no_telepon: form.nomor_telepon,
      pengirimanBarang_harga_kirim_barang: form.biayaPengiriman,
      pengirimanBarang_jenis_pengiriman_barang: form.pengiriman,
      pengirimanBarang_alamat_pengiriman_barang: form.alamat,
      pengirimanBarang_catatan: form.catatan,
      pengirimanBarang_status: 'Proses'
    }

    await axios.post(`${url.value}/api/pengiriman-barang`, pengirimanPayload, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    });

    const { data: responsePrint } = await axios.get(
      `${url.value}/api/transaksi/${transaksi_id}`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    }
    );

    const transaksi = responsePrint.data;
    const detailWithNames = await Promise.all(
      transaksi.details.map(async (detail) => {
        const barangRes = await axios.get(
          `${url.value}/api/entrybarang/${detail.transaksidetail_barang_id}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          }
        }
        );
        return {
          ...detail,
          barangentry_nama:
            barangRes.data.data.barangentry_nama || "Tidak Diketahui",
        };
      })
    );

    // printToNewTab(transaksi, detailWithNames);

    form.paymentMethod = "";
    form.notes = "";
    form.namaPenerima = "";
    form.nomor_telepon = "";
    form.platform = "";
    form.pengiriman = "";
    form.metodePembayaran = "";
    form.alamat = "";
    form.namaAkun = "";
    form.hargaTerjual = "";
    form.namaAkun = "";
    form.biayaPengiriman = "";
    form.catatan = "";
    datatableItems.value = [];
    done?.();
    openModalOnline.value = false;

  } catch (err) {
    console.error("Gagal menyimpan transaksi online:", err);
  } finally {
    done?.();
  }
}


const handleBarcodeInput = (e) => {
  if (barcodeTimeout) clearTimeout(barcodeTimeout);

  if (e.key === "Enter") {
    const scannedCode = barcodeInput.value.trim();
    if (scannedCode) {
      fetchDataByBarcode(scannedCode);
    }
    barcodeInput.value = "";
  } else if (/^[a-zA-Z0-9]$/.test(e.key)) {
    barcodeInput.value += e.key;
  }
  barcodeTimeout = setTimeout(() => {
    barcodeInput.value = "";
  }, 300);
};

const fetchDataByBarcode = async (code) => {
  try {
    const configURL = useRuntimeConfig();
    const baseURL = configURL.public.apiBase;
    const token = sessionStorage.getItem("auth_token")
    const { data } = await axios.get(
      `${baseURL}/api/entrybarang/getDataKasir/` + code, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    }
    );

    if (data && Array.isArray(data.data) && data.data.length > 0) {
      const item = data.data[0];
      const existingItem = datatableItems.value.find(
        (i) => i.barangentry_nama === item.barangentry_nama
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        datatableItems.value.push({
          barangentry_nama: item.barangentry_nama,
          quantity: 1,
          barangentry_harga_net: item.barangentry_harga_net,
          isEditing: false,
          code_nama: code,
        });
      }
    } else {
      alert("Data tidak ditemukan");
    }
  } catch (error) {
    console.error(error);
    alert("Gagal mengambil data barang");
  }
};

function printToNewTab(data, items) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert("Pop-up blocker menghalangi membuka tab baru.");
    return;
  }

  // Helper fungsi format Rupiah
  const formatRupiah = (number) => {
    if (!number) return "Rp0";
    return number.toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    });
  };

  // Helper fungsi format Tanggal
  const formatTanggal = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const htmlContent = `
  <!DOCTYPE html>
  <html lang="id">
  <head>
    <meta charset="UTF-8" />
    <title>Print Transaksi</title>
    <style>
      /* Reset & base */
      body {
        font-family: Arial, sans-serif;
        margin: 0; padding: 20px;
        background: #fff;
        color: #000;
      }
      .print-area {
        max-width: 600px;
        margin: 0 auto;
        padding: 20px;
        box-sizing: border-box;
      }
      .text-center {
        text-align: center;
      }
      .mb-2 { margin-bottom: 0.5rem; }
      .mb-4 { margin-bottom: 1rem; }
      .my-4 { margin-top: 1rem; margin-bottom: 1rem; }
      .font-bold { font-weight: 700; }
      .font-semibold { font-weight: 600; }
      .text-sm { font-size: 0.875rem; }
      .text-base { font-size: 1rem; }
      .w-24 { width: 96px; }
      .h-auto { height: auto; }
      .mx-auto { margin-left: auto; margin-right: auto; }
      .table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.9rem;
      }
      table th, table td {
        padding: 8px 6px;
        border-bottom: 1px solid #ccc;
      }
      table th {
        text-align: left;
        font-weight: 600;
        border-bottom: 2px solid #444;
      }
      table td {
        vertical-align: top;
      }
      table td.text-left {
        text-align: left;
      }
      .total-bayar {
        text-align: right;
        font-weight: 700;
        font-size: 1.1rem;
        margin-top: 20px;
      }
      /* Print styles */
      @media print {
        body {
          margin: 0; padding: 0;
        }
        .print-area {
          box-shadow: none;
          width: 100%;
          max-width: none;
          margin: 0;
          padding: 0;
        }
      }
    </style>
  </head>
  <body>
    <div class="print-area">

      <div class="text-center mb-4">
        <img src="/image/DameUlosLogo2.png" alt="Logo" class="w-24 h-auto mx-auto mb-2" />
        <h2 class="font-bold text-base">Dame Ulos Tarutung</h2>
      </div>

      <h2 class="font-bold text-center mb-2">Struk Transaksi</h2>
      <p class="text-center text-sm mb-4">Terima kasih telah berbelanja!</p>

      <div class="mb-4 text-sm">
        <p><strong>Nama Customer:</strong> ${data.transaksi_nama_customer || "-"
    }</p>
        <p><strong>No Telepon:</strong> ${data.transaksi_nomor_telepon || "-"
    }</p>
        <p><strong>Metode Pembayaran:</strong> ${data.transaksi_cara_bayar || "-"
    }</p>
        <p><strong>Jumlah Barang:</strong> ${data.transaksi_jumlah_barang ||
    items.reduce((acc, i) => acc + i.transaksidetail_jumlah_barang, 0)
    }</p>
        <p><strong>Total:</strong> ${formatRupiah(
      data.transaksi_total_harga ||
      items.reduce(
        (acc, i) =>
          acc +
          i.transaksidetail_jumlah_barang *
          i.transaksidetail_harga_barang,
        0
      )
    )}</p>
        <p><strong>Waktu:</strong> ${formatTanggal(data.created_at)}</p>
      </div>

      <div class="my-4">
        <h3 class="font-semibold mb-2">Detail Barang:</h3>
        <table class="table">
          <thead>
            <tr>
              <th>Nama</th>
              <th class="text-left">Qty</th>
              <th class="text-left">Harga</th>
              <th class="text-left">Total</th>
            </tr>
          </thead>
          <tbody>
            ${items
      .map(
        (item) => `
              <tr>
                <td>${item.barangentry_nama}</td>
                <td class="text-left">${item.transaksidetail_jumlah_barang}</td>
                <td class="text-left">${formatRupiah(
          item.transaksidetail_harga_barang
        )}</td>
                <td class="text-left">${formatRupiah(
          item.transaksidetail_jumlah_barang *
          item.transaksidetail_harga_barang
        )}</td>
              </tr>
            `
      )
      .join("")}
          </tbody>
        </table>
      </div>

      <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 1.1rem; margin-top: 20px;">
  <div>Jumlah Barang: ${items.reduce(
        (acc, i) => acc + i.transaksidetail_jumlah_barang,
        0
      )}</div>
  <div>Subtotal: ${formatRupiah(
        data.transaksi_total_harga ||
        items.reduce(
          (acc, i) =>
            acc +
            i.transaksidetail_jumlah_barang * i.transaksidetail_harga_barang,
          0
        )
      )}</div>
</div>

    </div>

    <script>
      window.onload = function() {
        window.print();
      };
    <\/script>
  </body>
  </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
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
  border-collapse: collapse;
  margin-top: 20px;
}

.datatable th,
.datatable td {
  padding: 10px;
  border: 1px solid #ddd;
  text-align: left;
}

.datatable th {
  background-color: #f4f4f4;
}

.input-field {
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 8px;
  width: 100%;
  box-sizing: border-box;
}

.btn-yellow {
  background-color: #f59e0b;
  color: white;
  padding: 10px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: background-color 0.3s;
}

.btn-yellow:hover {
  background-color: #b45309;
}

.btn-red {
  background-color: #ef4444;
  color: white;
  padding: 10px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: background-color 0.3s;
}

.btn-red:hover {
  background-color: #b91c1c;
}

.btn-green {
  background-color: #22c55e;
  color: white;
  padding: 10px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: background-color 0.3s;
}

.btn-green:hover {
  background-color: #166534;
}
</style>
