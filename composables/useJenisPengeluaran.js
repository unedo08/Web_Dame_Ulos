import { ref, computed, watch } from "vue";
import Swal from "sweetalert2";
import { useNuxtApp, useRuntimeConfig } from "#imports";
import { formatStatusLabel } from "~/utils/formatStatusLabel";

export function useJenisPengeluaran() {

    const { $api } = useNuxtApp();
    const config = useRuntimeConfig();
    const baseUrl = config.public.apiBase;

    const jenisPengeluaran = ref([]);
    const search = ref("");
    const currentPage = ref(1);
    const itemsPerPage = ref(10);

    const isModalOpen = ref(false);
    const isEditMode = ref(false);
    const isLoading = ref(false);
    const isFetching = ref(true);

    const form = ref({
        jenis_pengeluaran_id: null,
        jenis_pengeluaran_nama: "",
        jenis_pengeluaran_status: 1,
    });

    async function fetchData() {
        try {
            const { data } = await $api.get(`${baseUrl}/api/jenis-pengeluaran/all`);
            jenisPengeluaran.value = data.data ?? [];
        } catch (err) {
            console.error("Gagal fetch data jenis pengeluaran:", err);

            Swal.fire({
                icon: "error",
                title: "Gagal",
                text: "Gagal mengambil data jenis pengeluaran",
            });
        } finally {
            isFetching.value = false;
        }
    }

    const filteredData = computed(() => {
        const q = search.value.toLowerCase().trim();

        if (!q) return jenisPengeluaran.value;

        return jenisPengeluaran.value.filter((item) =>
            item.jenis_pengeluaran_nama?.toLowerCase().includes(q)
        );
    });

    const totalItems = computed(() => filteredData.value.length);

    const startItem = computed(() => {
        if (totalItems.value === 0) return 0;

        return (
            (currentPage.value - 1) *
            Number(itemsPerPage.value) +
            1
        );
    });

    const endItem = computed(() => {
        return Math.min(
            currentPage.value * Number(itemsPerPage.value),
            totalItems.value
        );
    });

    const totalPages = computed(() =>
        Math.max(
            1,
            Math.ceil(
                totalItems.value / Number(itemsPerPage.value)
            )
        )
    );

    const paginatedData = computed(() => {
        const perPage = Number(itemsPerPage.value);

        const start =
            (currentPage.value - 1) * perPage;

        return filteredData.value.slice(
            start,
            start + perPage
        );
    });

    const paginatedPages = computed(() => {
        const total = totalPages.value;
        const current = currentPage.value;

        if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);

        if (current <= 3) return [1, 2, 3, "...", total];

        if (current >= total - 2)
            return [1, "...", total - 2, total - 1, total];

        return [1, "...", current - 1, current, current + 1, "...", total];
    });

    function openModal(data = null) {

        if (data) {
            isEditMode.value = true;

            form.value = {
                jenis_pengeluaran_id: data.jenis_pengeluaran_id,
                jenis_pengeluaran_nama: data.jenis_pengeluaran_nama,
                jenis_pengeluaran_status: data.jenis_pengeluaran_status,
            };

        } else {
            isEditMode.value = false;

            form.value = {
                jenis_pengeluaran_id: null,
                jenis_pengeluaran_nama: "",
                jenis_pengeluaran_status: 1,
            };
        }

        isModalOpen.value = true;
    }

    function closeModal() {
        isModalOpen.value = false;
    }

    async function saveData() {
        if (isLoading.value) return false;
        if (!form.value.jenis_pengeluaran_nama.trim()) return false;

        isLoading.value = true;

        try {

            const payload = {
                jenis_pengeluaran_nama: form.value.jenis_pengeluaran_nama,
                jenis_pengeluaran_status: form.value.jenis_pengeluaran_status,
            };

            if (isEditMode.value) {

                await $api.put(
                    `${baseUrl}/api/jenis-pengeluaran/${form.value.jenis_pengeluaran_id}`,
                    payload
                );

            } else {

                await $api.post(
                    `${baseUrl}/api/jenis-pengeluaran`,
                    payload
                );
            }

            isLoading.value = false;
            closeModal();
            currentPage.value = 1;

            await fetchData();

            return true;

        } catch (err) {

            console.error("Gagal simpan data:", err);
            isLoading.value = false;

            Swal.fire({
                icon: "error",
                title: "Gagal",
                text: isEditMode.value
                    ? "Gagal mengubah data pengeluaran"
                    : "Gagal menambahkan data pengeluaran",
            });

            return false;

        } finally {

            isLoading.value = false;
        }
    }

    async function deleteItem(item) {

        try {

            await $api.delete(
                `${baseUrl}/api/jenis-pengeluaran/${item.jenis_pengeluaran_id}`
            );

            await fetchData();

            if (currentPage.value > totalPages.value) {
                currentPage.value = totalPages.value;
            }

            return true;

        } catch (err) {

            console.error("Gagal hapus data:", err);

            Swal.fire({
                icon: "error",
                title: "Gagal",
                text: "Gagal menghapus data pengeluaran",
            });

            return false;
        }
    }

    function formatDate(dateStr) {

        if (!dateStr) return "-";

        const d = new Date(dateStr);

        const tanggal = d.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });

        const jam = d.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
        }).replace(":", ".");

        return `${tanggal}, ${jam} WIB`;
    }

    function statusChipClass(status) {
        return status == 1 ? "chip-aktif" : "chip-nonaktif";
    }

    function statusLabel(status) {
        return formatStatusLabel(status == 1 ? "Aktif" : "Tidak Aktif");
    }

    function getDisplayDate(item) {
        return item.updated_at && item.updated_at !== item.created_at
            ? item.updated_at
            : item.created_at;
    }

    watch(search, () => {
        currentPage.value = 1;
    });

    return {
        jenisPengeluaran,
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
        startItem,
        endItem,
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
    };
}