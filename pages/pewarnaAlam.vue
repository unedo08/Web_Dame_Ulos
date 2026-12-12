<template>
    <div>
        <title>Menu Benang</title>

        <div class="bk-page-header">
            <h1 class="bk-page-title">Benang</h1>
        </div>

        <div class="bn-tabs">
            <button class="bn-tab" :class="{ 'is-active': activeTab === 'masuk' }" @click="setTab('masuk')">Barang
                Masuk</button>
            <button class="bn-tab" :class="{ 'is-active': activeTab === 'stok' }" @click="setTab('stok')">Stok
                Benang</button>
            <button class="bn-tab" :class="{ 'is-active': activeTab === 'keluar' }" @click="setTab('keluar')">Benang
                Keluar</button>
        </div>

        <!-- ============================ TAB: BARANG MASUK ============================ -->
        <section v-show="activeTab === 'masuk'">
            <div class="page-table-toolbar bk-toolbar">
                <div class="bk-search-box">
                    <MagnifyingGlassIcon class="bk-search-icon" />
                    <input v-model="masukSearch" type="text" placeholder="Cari warna..." class="bk-search-input" @input="
                        masukPage = 1;
                    getMasuk();
                    " />
                </div>
                <div class="bk-actions">
                    <button class="bn-btn-pa" @click="openPa">Pewarna Alam</button>
                    <button class="bn-btn-tx" @click="openTx">Textile</button>
                </div>
            </div>

            <div class="bk-table-wrapper" v-sticky-action-shadow>
                <table class="bk-table bk-masuk-table">
                    <thead>
                        <tr>
                            <th>Tanggal</th>
                            <th>Tipe Benang</th>
                            <th>Jenis Benang</th>
                            <th>Warna</th>
                            <th>Jumlah Benang</th>
                            <th>Author</th>
                            <th v-if="isSuperAdmin" class="table-action-left">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-if="masukLoading">
                            <td :colspan="isSuperAdmin ? 7 : 6"><TableLoadingState /></td>
                        </tr>
                        <tr v-else-if="masukPaginated.length === 0" class="bk-empty-row">
                            <td :colspan="isSuperAdmin ? 7 : 6">
                                <EmptyState
                                    :search-query="masukSearch"
                                    title="Data benang masuk tidak ditemukan"
                                    message="Belum ada data benang masuk."
                                />
                            </td>
                        </tr>
                        <tr v-else v-for="row in masukPaginated" :key="row.benang_masuk_id">
                            <td>{{ formatDate(row.tanggal) }}</td>
                            <td>
                                <span class="bn-chip"
                                    :class="row.benang_masuk_tipe === 'PEWARNA_ALAM' ? 'bn-chip-pa' : 'bn-chip-tx'">
                                    {{ row.tipe_label }}
                                </span>
                            </td>
                            <td>{{ row.jenis_nama || "-" }}</td>
                            <td>{{ row.benang_masuk_warna }}</td>
                            <td>{{ row.benang_masuk_jumlah }}</td>
                            <td>{{ row.author || "-" }}</td>
                            <td v-if="isSuperAdmin">
                                <div class="bk-action-group">
                                    <button class="bk-btn-icon" title="Edit" @click="openMasukEdit(row)">
                                        <PencilIcon class="bk-icon bk-icon-edit" />
                                    </button>
                                    <button class="bk-btn-icon" title="Hapus" @click="askMasukDelete(row)">
                                        <TrashIcon class="bk-icon bk-icon-delete" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="cl-pagination" v-if="masukData.length">
                <div class="cl-pagination-left">
                    <span>
                        Menampilkan {{ masukStartItem }} sampai {{ masukEndItem }}
                        dari {{ masukData.length }}
                    </span>

                    <span class="cl-pagination-sep">|</span>

                    <span>Tampilkan</span>

                    <select v-model="masukPerPage" class="cl-perpage-select" @change="masukPage = 1">
                        <option :value="10">10</option>
                        <option :value="25">25</option>
                        <option :value="50">50</option>
                        <option :value="100">100</option>
                    </select>

                    <span>data</span>
                </div>

                <div class="cl-pagination-pages">
                    <button class="cl-page-nav" :disabled="masukPage === 1" @click="masukPage = 1">
                        &#xAB;
                    </button>

                    <button class="cl-page-nav" :disabled="masukPage === 1" @click="masukPage--">
                        &#x3C;
                    </button>

                    <template v-for="(page, idx) in masukPaginatedPages" :key="idx">
                        <button v-if="page !== '...'" class="cl-page-btn"
                            :class="{ 'cl-page-btn--active': masukPage === page }" @click="masukPage = page">
                            {{ page }}
                        </button>

                        <span v-else class="cl-page-btn cl-page-btn--dots">
                            ...
                        </span>
                    </template>

                    <button class="cl-page-nav" :disabled="masukPage === masukTotalPage" @click="masukPage++">
                        &#x3E;
                    </button>

                    <button class="cl-page-nav" :disabled="masukPage === masukTotalPage"
                        @click="masukPage = masukTotalPage">
                        &#xBB;
                    </button>
                </div>
            </div>
        </section>

        <!-- ============================ TAB: STOK BENANG ============================ -->
        <section v-show="activeTab === 'stok'">
            <div class="page-table-toolbar bk-toolbar">
                <div class="bn-filter-group">
                    <button class="bn-filter-btn" :class="{ 'is-active': stokFilter === 'ALL' }"
                        @click="setStokFilter('ALL')">All</button>
                    <button class="bn-filter-btn" :class="{ 'is-active': stokFilter === 'TEXTILE' }"
                        @click="setStokFilter('TEXTILE')">Textile</button>
                    <button class="bn-filter-btn" :class="{ 'is-active': stokFilter === 'PEWARNA_ALAM' }"
                        @click="setStokFilter('PEWARNA_ALAM')">Pewarna Alam</button>
                </div>
            </div>

            <div class="bk-table-wrapper" v-sticky-action-shadow>
                <table class="bk-table">
                    <thead>
                        <tr>
                            <th>Tipe</th>
                            <th>Jenis Benang</th>
                            <th>Warna</th>
                            <th>Jumlah Benang</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-if="stokLoading">
                            <td colspan="4"><TableLoadingState /></td>
                        </tr>
                        <tr v-else-if="stokPaginated.length === 0" class="bk-empty-row">
                            <td colspan="4">
                                <EmptyState
                                    title="Data stok tidak ditemukan"
                                    message="Belum ada data stok benang."
                                />
                            </td>
                        </tr>
                        <tr v-else v-for="(row, i) in stokPaginated" :key="i">
                            <td>
                                <span class="bn-chip"
                                    :class="row.benang_masuk_tipe === 'PEWARNA_ALAM' ? 'bn-chip-pa' : 'bn-chip-tx'">
                                    {{ row.tipe_label }}
                                </span>
                            </td>
                            <td>{{ row.jenis_nama || "-" }}</td>
                            <td>{{ row.benang_masuk_warna }}</td>
                            <td>{{ row.total_jumlah }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="cl-pagination" v-if="stokData.length">
                <div class="cl-pagination-left">
                    <span>
                        Menampilkan {{ stokStartItem }} sampai {{ stokEndItem }}
                        dari {{ stokData.length }}
                    </span>

                    <span class="cl-pagination-sep">|</span>

                    <span>Tampilkan</span>

                    <select v-model="stokPerPage" class="cl-perpage-select" @change="stokPage = 1">
                        <option :value="10">10</option>
                        <option :value="25">25</option>
                        <option :value="50">50</option>
                        <option :value="100">100</option>
                    </select>

                    <span>data</span>
                </div>

                <div class="cl-pagination-pages">
                    <button class="cl-page-nav" :disabled="stokPage === 1" @click="stokPage = 1">
                        &#xAB;
                    </button>

                    <button class="cl-page-nav" :disabled="stokPage === 1" @click="stokPage--">
                        &#x3C;
                    </button>

                    <template v-for="(page, idx) in stokPaginatedPages" :key="idx">
                        <button v-if="page !== '...'" class="cl-page-btn"
                            :class="{ 'cl-page-btn--active': stokPage === page }" @click="stokPage = page">
                            {{ page }}
                        </button>

                        <span v-else class="cl-page-btn cl-page-btn--dots">
                            ...
                        </span>
                    </template>

                    <button class="cl-page-nav" :disabled="stokPage === stokTotalPage" @click="stokPage++">
                        &#x3E;
                    </button>

                    <button class="cl-page-nav" :disabled="stokPage === stokTotalPage"
                        @click="stokPage = stokTotalPage">
                        &#xBB;
                    </button>
                </div>
            </div>
        </section>

        <!-- ============================ TAB: BENANG KELUAR ============================ -->
        <section v-show="activeTab === 'keluar'">
            <div class="page-table-toolbar bk-toolbar">
                <div class="bk-search-box">
                    <MagnifyingGlassIcon class="bk-search-icon" />
                    <input v-model="keluarSearch" type="text" placeholder="Cari nama penenun..." class="bk-search-input"
                        @input="getKeluar" />
                </div>
                <div class="bk-actions">
                    <div class="bk-date-filters">
                        <input type="date" v-model="startDate" class="bk-date-input" />
                        <input type="date" v-model="endDate" class="bk-date-input" />
                    </div>
                    <button class="bk-btn-export" @click="exportExcel">Export Excel</button>
                    <button class="bk-btn-add" @click="openKeluarTambah">+ Benang Keluar</button>
                </div>
            </div>

            <div class="bk-table-wrapper" v-sticky-action-shadow>
                <table class="bk-table bk-keluar-table">
                    <thead>
                        <tr>
                            <th>Petugas Benang</th>
                            <th>Tanggal Keluar</th>
                            <th>Tanggal Selesai</th>
                            <th>Nama Penenun</th>
                            <th>Warna</th>
                            <th>Tipe</th>
                            <th>Jenis</th>
                            <th>Jumlah</th>
                            <th>Author</th>
                            <th>Status</th>
                            <th class="table-action-left">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-if="keluarLoading">
                            <td colspan="11"><TableLoadingState /></td>
                        </tr>
                        <tr v-else-if="keluarPaginated.length === 0" class="bk-empty-row">
                            <td colspan="11">
                                <EmptyState
                                    :search-query="keluarSearch"
                                    title="Data benang keluar tidak ditemukan"
                                    message="Belum ada data benang keluar."
                                />
                            </td>
                        </tr>
                        <tr v-else v-for="row in keluarPaginated" :key="row.benang_keluar_id">
                            <td>{{ row.petugas || "-" }}</td>
                            <td>{{ formatDate(row.tanggal_keluar) }}</td>
                            <td>{{ row.tanggal_selesai ? formatDate(row.tanggal_selesai) : "-" }}</td>
                            <td>{{ row.nama_penenun }}</td>
                            <td>{{ row.warna || "-" }}</td>
                            <td>{{ row.tipe || "-" }}</td>
                            <td>{{ row.jenis || "-" }}</td>
                            <td>{{ row.jumlah }}</td>
                            <td>{{ row.author || "-" }}</td>
                            <td>
                                <span class="status-chip"
                                    :class="row.status === 'DONE' ? 'bn-badge-done' : 'bn-badge-proses'">
                                    {{ formatStatusLabel(row.status === 'DONE' ? 'Done' : 'Proses') }}
                                </span>
                            </td>
                            <td>
                                <div class="bk-action-group">
                                    <button v-if="row.status !== 'DONE'" class="bk-btn-icon" title="Selesai"
                                        @click="openSelesai(row)">
                                        <CheckCircleIcon class="bk-icon bk-icon-done" />
                                    </button>
                                    <button v-else class="bk-btn-icon" title="Lihat Detail"
                                        @click="openKeluarView(row)">
                                        <EyeIcon class="bk-icon bk-icon-view" />
                                    </button>
                                    <button class="bk-btn-icon" title="Hapus" @click="askKeluarDelete(row)">
                                        <TrashIcon class="bk-icon bk-icon-delete" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="cl-pagination" v-if="keluarData.length">
                <div class="cl-pagination-left">
                    <span>
                        Menampilkan {{ keluarStartItem }} sampai {{ keluarEndItem }}
                        dari {{ keluarData.length }}
                    </span>

                    <span class="cl-pagination-sep">|</span>

                    <span>Tampilkan</span>

                    <select v-model="keluarPerPage" class="cl-perpage-select" @change="keluarPage = 1">
                        <option :value="10">10</option>
                        <option :value="25">25</option>
                        <option :value="50">50</option>
                        <option :value="100">100</option>
                    </select>

                    <span>data</span>
                </div>

                <div class="cl-pagination-pages">
                    <button class="cl-page-nav" :disabled="keluarPage === 1" @click="keluarPage = 1">
                        &#xAB;
                    </button>

                    <button class="cl-page-nav" :disabled="keluarPage === 1" @click="keluarPage--">
                        &#x3C;
                    </button>

                    <template v-for="(page, idx) in keluarPaginatedPages" :key="idx">
                        <button v-if="page !== '...'" class="cl-page-btn"
                            :class="{ 'cl-page-btn--active': keluarPage === page }" @click="keluarPage = page">
                            {{ page }}
                        </button>

                        <span v-else class="cl-page-btn cl-page-btn--dots">
                            ...
                        </span>
                    </template>

                    <button class="cl-page-nav" :disabled="keluarPage === keluarTotalPage" @click="keluarPage++">
                        &#x3E;
                    </button>

                    <button class="cl-page-nav" :disabled="keluarPage === keluarTotalPage"
                        @click="keluarPage = keluarTotalPage">
                        &#xBB;
                    </button>
                </div>
            </div>
        </section>

        <!-- ===== Modal: Tambah Pewarna Alami ===== -->
        <div v-if="isPaOpen" class="bk-modal-overlay" @click.self="closePa">
            <div class="bk-modal">
                <div class="bk-modal-header">
                    <h2>Tambah Pewarna Alami</h2>
                    <button class="bk-modal-close" @click="closePa"></button>
                </div>
                <div class="bk-modal-body">
                    <div class="bk-form-group">
                        <label>Warna Barang <span class="bk-required">*</span></label>
                        <input ref="paColorInput" v-model="paForm.warna" type="text" placeholder="Masukkan warna barang"
                            :class="{ 'is-invalid': paErrors.warna }" />
                        <small v-if="paErrors.warna">{{ paErrors.warna }}</small>
                    </div>
                    <div class="bk-form-group">
                        <label>Jenis Benang <span class="bk-required">*</span></label>
                        <select v-model="paForm.jenis_id">
                            <option value="" disabled>Pilih jenis benang</option>
                            <option v-for="j in jenisBenangList" :key="j.id" :value="j.id">{{ j.jenisbenang_nama }}
                            </option>
                        </select>
                        <small v-if="paErrors.jenis_id">{{ paErrors.jenis_id }}</small>
                    </div>
                    <div class="bk-form-group">
                        <label>Jumlah Benang <span class="bk-required">*</span></label>
                        <input v-model="paForm.jumlah" type="number" min="1" placeholder="Masukkan jumlah benang"
                            :class="{ 'is-invalid': paErrors.jumlah }" />
                        <small v-if="paErrors.jumlah">{{ paErrors.jumlah }}</small>
                    </div>
                    <div class="bk-form-group">
                        <label>Sumber Warna <span class="bk-required">*</span></label>
                        <select v-model="paForm.sumber_warna">
                            <option value="" disabled>Pilih sumber warna</option>
                            <option v-for="(w, i) in sumberWarnaList" :key="i" :value="w">{{ w }}</option>
                        </select>
                        <small v-if="paErrors.sumber_warna">{{ paErrors.sumber_warna }}</small>
                    </div>
                </div>
                <div class="bk-modal-footer form-add-actions">
                    <button class="bk-btn-cancel" @click="closePa">Batal</button>
                    <button class="bk-btn-save inline-flex items-center justify-center" :disabled="paSubmitting" @click="submitPa">
                        <svg v-if="paSubmitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                        </svg>
                        {{ paSubmitting ? "Menyimpan..." : "Simpan" }}
                    </button>
                </div>
            </div>
        </div>

        <!-- ===== Modal: Tambah Textile ===== -->
        <div v-if="isTxOpen" class="bk-modal-overlay" @click.self="closeTx">
            <div class="bk-modal">
                <div class="bk-modal-header">
                    <h2>Tambah Textile</h2>
                    <button class="bk-modal-close" @click="closeTx"></button>
                </div>
                <div class="bk-modal-body">
                    <div class="bk-form-group">
                        <label>Warna Benang <span class="bk-required">*</span></label>
                        <input ref="textileColorInput" v-model="txForm.warna" type="text" placeholder="Masukkan warna benang"
                            :class="{ 'is-invalid': txErrors.warna }" />
                        <small v-if="txErrors.warna">{{ txErrors.warna }}</small>
                    </div>
                    <div class="bk-form-group">
                        <label>Jenis Benang <span class="bk-required">*</span></label>
                        <select v-model="txForm.jenis_id">
                            <option value="" disabled>Pilih jenis benang</option>
                            <option v-for="j in jenisBenangList" :key="j.id" :value="j.id">{{ j.jenisbenang_nama }}
                            </option>
                        </select>
                        <small v-if="txErrors.jenis_id">{{ txErrors.jenis_id }}</small>
                    </div>
                    <div class="bk-form-group">
                        <label>Jumlah Benang <span class="bk-required">*</span></label>
                        <input v-model="txForm.jumlah" type="number" min="1" placeholder="Masukkan jumlah benang"
                            :class="{ 'is-invalid': txErrors.jumlah }" />
                        <small v-if="txErrors.jumlah">{{ txErrors.jumlah }}</small>
                    </div>
                </div>
                <div class="bk-modal-footer form-add-actions">
                    <button class="bk-btn-cancel" @click="closeTx">Batal</button>
                    <button class="bk-btn-save inline-flex items-center justify-center" :disabled="txSubmitting" @click="submitTx">
                        <svg v-if="txSubmitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                        </svg>
                        {{ txSubmitting ? "Menyimpan..." : "Simpan" }}
                    </button>
                </div>
            </div>
        </div>

        <!-- ===== Modal: Edit Benang Masuk (superadmin) ===== -->
        <div v-if="isMasukEditOpen" class="bk-modal-overlay" @click.self="closeMasukEdit">
            <div class="bk-modal">
                <div class="bk-modal-header">
                    <h2>Edit Benang Masuk</h2>
                    <button class="bk-modal-close" @click="closeMasukEdit"></button>
                </div>
                <div class="bk-modal-body">
                    <div class="bk-form-group">
                        <label>Warna <span class="bk-required">*</span></label>
                        <input v-model="masukEditForm.warna" type="text"
                            :class="{ 'is-invalid': masukEditErrors.warna }" />
                        <small v-if="masukEditErrors.warna">{{ masukEditErrors.warna }}</small>
                    </div>
                    <div class="bk-form-group">
                        <label>Jenis Benang <span class="bk-required">*</span></label>
                        <select v-model="masukEditForm.jenis_id">
                            <option value="" disabled>Pilih jenis benang</option>
                            <option v-for="j in jenisBenangList" :key="j.id" :value="j.id">{{ j.jenisbenang_nama }}
                            </option>
                        </select>
                        <small v-if="masukEditErrors.jenis_id">{{ masukEditErrors.jenis_id }}</small>
                    </div>
                    <div class="bk-form-group">
                        <label>Jumlah Benang <span class="bk-required">*</span></label>
                        <input v-model="masukEditForm.jumlah" type="number" min="1"
                            :class="{ 'is-invalid': masukEditErrors.jumlah }" />
                        <small v-if="masukEditErrors.jumlah">{{ masukEditErrors.jumlah }}</small>
                    </div>
                    <div class="bk-form-group" v-if="masukEditForm.tipe === 'PEWARNA_ALAM'">
                        <label>Sumber Warna</label>
                        <select v-model="masukEditForm.sumber_warna">
                            <option value="">-</option>
                            <option v-for="(w, i) in sumberWarnaList" :key="i" :value="w">{{ w }}</option>
                        </select>
                    </div>
                </div>
                <div class="bk-modal-footer form-add-actions">
                    <button class="bk-btn-cancel" @click="closeMasukEdit">Batal</button>
                    <button class="bk-btn-save inline-flex items-center justify-center" :disabled="masukEditSubmitting" @click="submitMasukEdit">
                        <svg v-if="masukEditSubmitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                        </svg>
                        {{ masukEditSubmitting ? "Menyimpan..." : "Simpan" }}
                    </button>
                </div>
            </div>
        </div>

        <!-- ===== Modal: Tambah Benang Keluar ===== -->
        <div v-if="isKeluarTambahOpen" class="bk-modal-overlay" @click.self="closeKeluarTambah">
            <div class="bk-modal bk-modal-lg">
                <div class="bk-modal-header">
                    <h2>Tambah Benang Keluar</h2>
                    <button class="bk-modal-close" @click="closeKeluarTambah"></button>
                </div>
                <div class="bk-modal-body">
                    <div class="bk-form-group">
                        <label>Nama Penenun <span class="bk-required">*</span></label>
                        <input ref="keluarWeaverInput" v-model="keluarForm.nama_penenun" type="text" placeholder="Masukkan nama penenun"
                            :class="{ 'is-invalid': keluarErrors.nama_penenun }" />
                        <small v-if="keluarErrors.nama_penenun">{{ keluarErrors.nama_penenun }}</small>
                    </div>

                    <div class="bk-items-section">
                        <div class="bk-items-label">Jenis Benang <span class="bk-required">*</span></div>
                        <div class="bn-keluar-head">
                            <div>Warna</div>
                            <div>Tipe</div>
                            <div>Jenis</div>
                            <div>Jumlah</div>
                            <div></div>
                        </div>

                        <div v-for="(item, idx) in keluarItems" :key="item._key" class="bn-keluar-row">
                            <div class="bn-cell">
                                <select v-model="item.warna" :class="{ 'is-invalid': item.errWarna }"
                                    @change="onKeluarWarnaChange(item)">
                                    <option value="" disabled>Warna</option>
                                    <option v-for="(w, i) in warnaOptions" :key="i" :value="w"
                                        :disabled="!warnaPunyaStok(w)">
                                        {{ w }}{{ warnaPunyaStok(w) ? "" : " — stok habis" }}
                                    </option>
                                </select>
                                <small v-if="item.errWarna">{{ item.errWarna }}</small>
                            </div>
                            <div class="bn-cell">
                                <select v-model="item.tipe" :class="{ 'is-invalid': item.errTipe }"
                                    @change="onKeluarTipeChange(item)">
                                    <option value="" disabled>Tipe</option>
                                    <option v-for="p in pewarnaList" :key="p.pewarna_id" :value="p.pewarna_kode"
                                        :disabled="!tipePunyaStok(item.warna, p.pewarna_kode)">
                                        {{ p.pewarna_nama }}
                                    </option>
                                </select>
                                <small v-if="item.errTipe">{{ item.errTipe }}</small>
                            </div>
                            <div class="bn-cell">
                                <select v-model="item.jenis_id" :class="{ 'is-invalid': item.errJenis }">
                                    <option value="" disabled>Jenis</option>
                                    <option v-for="j in jenisBenangList" :key="j.id" :value="j.id"
                                        :disabled="!jenisPunyaStok(item.warna, item.tipe, j.id)">
                                        {{ j.jenisbenang_nama }}
                                    </option>
                                </select>
                                <small v-if="item.errJenis">{{ item.errJenis }}</small>
                            </div>
                            <div class="bn-cell">
                                <input v-model="item.jumlah" type="number" min="1" placeholder="0"
                                    :class="{ 'is-invalid': item.errJumlah }" />
                                <small v-if="item.errJumlah">{{ item.errJumlah }}</small>
                                <small v-else-if="sisaStok(item) !== null" class="bn-stok-hint">
                                    Stok tersedia: {{ sisaStok(item) }}
                                </small>
                            </div>
                            <button class="bk-btn-remove-item bn-btn-remove" :disabled="keluarItems.length <= 1"
                                @click="removeKeluarRow(idx)">
                                <TrashIcon class="bk-icon bk-icon-delete" />
                            </button>
                        </div>

                        <button class="bk-btn-add-item" @click="addKeluarRow">+ Add</button>
                    </div>
                </div>
                <div class="bk-modal-footer form-add-actions">
                    <button class="bk-btn-cancel" @click="closeKeluarTambah">Batal</button>
                    <button class="bk-btn-save inline-flex items-center justify-center" :disabled="keluarSubmitting" @click="submitKeluar">
                        <svg v-if="keluarSubmitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                        </svg>
                        {{ keluarSubmitting ? "Menyimpan..." : "Simpan" }}
                    </button>
                </div>
            </div>
        </div>

        <!-- ===== Modal: Penyelesaian Benang Keluar (Selesai) ===== -->
        <div v-if="isSelesaiOpen" class="bk-modal-overlay" @click.self="closeSelesai">
            <div class="bk-modal">
                <div class="bk-modal-header">
                    <h2>Penyelesaian Benang Keluar</h2>
                    <button class="bk-modal-close" @click="closeSelesai"></button>
                </div>
                <div class="bk-modal-body">
                    <div class="bn-warning">
                        <ExclamationTriangleIcon class="bn-warning-icon" />
                        <div class="bn-warning-text">
                            <strong>Perhatian!</strong>
                            Pastikan catatan dan foto hasil sudah sesuai. Data benang keluar yang sudah
                            diselesaikan tidak dapat diubah atau dibatalkan kembali.
                        </div>
                    </div>
                    <div class="bk-form-group">
                        <label>Catatan <span class="bk-required">*</span></label>
                        <textarea v-model="selesaiForm.catatan" class="bn-textarea" placeholder="Masukkan catatan"
                            :class="{ 'is-invalid': selesaiErrors.catatan }"></textarea>
                        <small v-if="selesaiErrors.catatan">{{ selesaiErrors.catatan }}</small>
                    </div>
                    <div class="bk-form-group">
                        <label>Foto Hasil <span class="bk-required">*</span></label>
                        <input class="bn-foto-input" type="file" accept="image/*" @change="handleFotoUpload" />
                        <small v-if="selesaiErrors.foto">{{ selesaiErrors.foto }}</small>
                        <img v-if="fotoPreview" :src="fotoPreview" class="bn-foto-preview" />
                    </div>
                </div>
                <div class="bk-modal-footer">
                    <button class="bk-btn-cancel" @click="closeSelesai">Batal</button>
                    <button class="bk-btn-save inline-flex items-center justify-center" :disabled="selesaiSubmitting" @click="submitSelesai">
                        <svg v-if="selesaiSubmitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                        </svg>
                        {{ selesaiSubmitting ? "Menyimpan..." : "Tambah" }}
                    </button>
                </div>
            </div>
        </div>

        <!-- ===== Modal: Detail Penyelesaian (View) ===== -->
        <div v-if="isKeluarViewOpen" class="bk-modal-overlay" @click.self="closeKeluarView">
            <div class="bk-modal">
                <div class="bk-modal-header">
                    <h2>Detail Penyelesaian</h2>
                    <button class="bk-modal-close" @click="closeKeluarView"></button>
                </div>
                <div class="bk-modal-body">
                    <div class="bk-view-info">
                        <p><strong>Nama Penenun:</strong> {{ keluarViewRecord?.nama_penenun }}</p>
                        <p><strong>Tanggal Selesai:</strong> {{ formatDate(keluarViewRecord?.tanggal_selesai) }}</p>
                        <p><strong>Author:</strong> {{ keluarViewRecord?.author || "-" }}</p>
                    </div>
                    <div class="bk-form-group">
                        <label>Catatan</label>
                        <p style="font-size:13px;color:#374151;margin:0">{{ keluarViewRecord?.catatan || "-" }}</p>
                    </div>
                    <div class="bk-form-group">
                        <label>Foto Hasil</label>
                        <img v-if="keluarViewRecord?.foto_hasil" :src="keluarViewRecord.foto_hasil"
                            class="bn-view-foto" />
                        <p v-else style="font-size:13px;color:#9ca3af;margin:0">Tidak ada foto</p>
                    </div>
                </div>
                <div class="bk-modal-footer">
                    <button class="bk-btn-save" @click="closeKeluarView">Tutup</button>
                </div>
            </div>
        </div>

        <!-- ===== Delete confirm: Benang Masuk ===== -->
        <div v-if="isMasukDeleteOpen" class="bk-modal-overlay" @click.self="cancelMasukDelete">
            <div class="bk-confirm-card">
                <div class="bk-confirm-body">
                    <div class="bk-confirm-icon-wrap bk-confirm-delete-icon-wrap">
                        <svg viewBox="0 0 80 80" fill="none" class="bk-confirm-svg">
                            <circle cx="40" cy="40" r="34" stroke="#f87171" stroke-width="4" />
                            <line x1="40" y1="26" x2="40" y2="44" stroke="#f87171" stroke-width="4.5"
                                stroke-linecap="round" />
                            <circle cx="40" cy="53" r="2.5" fill="#f87171" />
                        </svg>
                    </div>
                    <div class="bk-confirm-title">Hapus Data Benang?</div>
                    <div class="bk-confirm-subtitle">Data benang ini akan dihapus permanen dan tidak dapat dibatalkan.</div>
                    <div class="bk-confirm-actions">
                        <button class="bk-confirm-cancel-btn" @click="cancelMasukDelete">Batal</button>
                        <button class="bk-confirm-delete-btn" @click="confirmMasukDelete">Ya, dihapus</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- ===== Delete confirm: Benang Keluar ===== -->
        <div v-if="isKeluarDeleteOpen" class="bk-modal-overlay" @click.self="cancelKeluarDelete">
            <div class="bk-confirm-card">
                <div class="bk-confirm-body">
                    <div class="bk-confirm-icon-wrap bk-confirm-delete-icon-wrap">
                        <svg viewBox="0 0 80 80" fill="none" class="bk-confirm-svg">
                            <circle cx="40" cy="40" r="34" stroke="#f87171" stroke-width="4" />
                            <line x1="40" y1="26" x2="40" y2="44" stroke="#f87171" stroke-width="4.5"
                                stroke-linecap="round" />
                            <circle cx="40" cy="53" r="2.5" fill="#f87171" />
                        </svg>
                    </div>
                    <div class="bk-confirm-title">Hapus Data Benang?</div>
                    <div class="bk-confirm-subtitle">Data benang ini akan dihapus permanen dan tidak dapat dibatalkan.</div>
                    <div class="bk-confirm-actions">
                        <button class="bk-confirm-cancel-btn" @click="cancelKeluarDelete">Batal</button>
                        <button class="bk-confirm-delete-btn" @click="confirmKeluarDelete">Ya, dihapus</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- ===== Shared confirm popup (success / error) ===== -->
        <div v-if="isConfirmOpen" class="bk-modal-overlay" @click.self="closeConfirm">
            <div class="bk-confirm-card">
                <div class="bk-confirm-body">
                    <div v-if="confirmType === 'success'" class="bk-confirm-icon-wrap">
                        <svg viewBox="0 0 80 80" fill="none" class="bk-confirm-svg">
                            <circle cx="40" cy="40" r="29" stroke="#4ade80" stroke-width="4" stroke-linecap="round" />
                            <polyline points="24,42 35,53 56,30" stroke="#4ade80" stroke-width="4.5"
                                stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </div>
                    <div v-else class="bk-confirm-icon-wrap">
                        <svg viewBox="0 0 80 80" fill="none" class="bk-confirm-svg">
                            <circle cx="40" cy="40" r="29" stroke="#f87171" stroke-width="4" />
                            <line x1="27" y1="27" x2="53" y2="53" stroke="#f87171" stroke-width="4.5"
                                stroke-linecap="round" />
                            <line x1="53" y1="27" x2="27" y2="53" stroke="#f87171" stroke-width="4.5"
                                stroke-linecap="round" />
                        </svg>
                    </div>
                    <div class="bk-confirm-title">{{ confirmTitle }}</div>
                    <div class="bk-confirm-subtitle">{{ confirmSubtitle }}</div>
                    <button class="bk-confirm-close-btn" @click="onConfirmButton">{{ confirmButtonText }}</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from "vue";
import "@/assets/css/barang-keluar.css";
import "@/assets/css/benang.css";
import { formatStatusLabel } from "~/utils/formatStatusLabel";
import { useFocusOnOpen } from "@/composables/useFocusOnOpen";
import {
    MagnifyingGlassIcon, PencilIcon, EyeIcon, TrashIcon,
    CheckCircleIcon, ExclamationTriangleIcon,
} from "@heroicons/vue/24/outline";
import { useBenang } from "@/composables/useBenang";

const {
    isSuperAdmin, activeTab, setTab,
    jenisBenangList, pewarnaList, sumberWarnaList, warnaAlamList,
    isConfirmOpen, confirmType, confirmTitle, confirmSubtitle, confirmButtonText, closeConfirm, onConfirmButton,
    formatDate,
    masukData, masukSearch, masukLoading, getMasuk,
    isPaOpen, paForm, paErrors, paSubmitting, openPa, closePa, submitPa,
    isTxOpen, txForm, txErrors, txSubmitting, openTx, closeTx, submitTx,
    isMasukEditOpen, masukEditForm, masukEditErrors, masukEditSubmitting, openMasukEdit, closeMasukEdit, submitMasukEdit,
    isMasukDeleteOpen, pendingMasukDelete, askMasukDelete, cancelMasukDelete, confirmMasukDelete,
    stokData, stokLoading, stokFilter, setStokFilter,
    warnaPunyaStok, tipePunyaStok, jenisPunyaStok,
    keluarData, keluarSearch, keluarLoading, getKeluar, startDate, endDate, exportExcel,
    isKeluarTambahOpen, keluarForm, keluarItems, keluarErrors, keluarSubmitting,
    openKeluarTambah, closeKeluarTambah, addKeluarRow, removeKeluarRow, submitKeluar,
    warnaOptions, sisaStok, onKeluarWarnaChange, onKeluarTipeChange,
    isSelesaiOpen, selesaiRecord, selesaiForm, selesaiErrors, fotoPreview, selesaiSubmitting,
    openSelesai, closeSelesai, handleFotoUpload, submitSelesai,
    isKeluarViewOpen, keluarViewRecord, openKeluarView, closeKeluarView,
    isKeluarDeleteOpen, pendingKeluarDelete, askKeluarDelete, cancelKeluarDelete, confirmKeluarDelete,
    masukPage, masukPerPage, masukTotalPage, masukPaginated, masukPaginatedPages, masukStartItem, masukEndItem, stokPage, stokPerPage,
    stokPaginated, stokTotalPage, stokPaginatedPages, stokStartItem, stokEndItem, keluarPage, keluarPerPage, keluarPaginated, keluarTotalPage,
    keluarPaginatedPages, keluarStartItem, keluarEndItem,
} = useBenang();

const paColorInput = ref(null);
const textileColorInput = ref(null);
const keluarWeaverInput = ref(null);
useFocusOnOpen(isPaOpen, paColorInput);
useFocusOnOpen(isTxOpen, textileColorInput);
useFocusOnOpen(isKeluarTambahOpen, keluarWeaverInput);
</script>
