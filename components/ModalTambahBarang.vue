<template>
  <div class="modal-tambah-overlay" @click.self="$emit('close')">
    <div class="modal-tambah-box">
      <div class="modal-tambah-header">
        <h2 class="modal-tambah-title">Tambah Kode Barang</h2>
        <button class="modal-tambah-close" @click="$emit('close')"></button>
      </div>

      <div class="modal-tambah-body">
        <label class="modal-tambah-label">
          Kode Barang <span class="modal-tambah-required">*</span>
        </label>
        <input ref="inputRef" v-model="kodeBarang" type="text" class="modal-tambah-input"
          placeholder="Masukkan kode barang" @keyup.enter="handleTambah" />
          <p v-if="errorMessage" class="modal-error-text">
            {{ errorMessage }}
          </p>
      </div>


      <div class="modal-tambah-footer form-add-actions">
        <button class="btn-batal" @click="$emit('close')">Batal</button>
        <button class="btn-tambah inline-flex items-center justify-center" :disabled="!kodeBarang.trim() || isSubmitting" @click="handleTambah">
          <svg v-if="isSubmitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
            xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
          </svg>
          {{ isSubmitting ? 'Menyimpan...' : 'Simpan' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue';

const emit = defineEmits(['close', 'tambah']);

const kodeBarang = ref('');
const inputRef = ref(null);
const errorMessage = ref('');
const isSubmitting = ref(false);

function handleTambah() {
  if (isSubmitting.value) return;
  errorMessage.value = '';

  const kode = kodeBarang.value.trim();
  if (!kode) {
    errorMessage.value = 'Kode barang wajib diisi';
    return;
  }

  isSubmitting.value = true;
  emit('tambah', {
    kode,
    setError: (msg) => {
      errorMessage.value = msg;
      isSubmitting.value = false;
    },
    done: () => {
      isSubmitting.value = false;
    }
  });
}

function reset() {
  kodeBarang.value = '';
  isSubmitting.value = false;
  nextTick(() => inputRef.value?.focus());
}

defineExpose({ reset });
</script>

<style>
@import '~/assets/css/kasir.css';
</style>
