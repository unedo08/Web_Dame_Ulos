<template>
  <main class="login-page">
    <title>Login | Dame Ulos</title>
    <div class="login-card">
      <section class="login-form-panel" aria-labelledby="login-title">
        <div class="login-form-content">
          <img
            src="/assets/image/DameUlosLogo2.png"
            alt="Dame Ulos"
            class="login-logo"
          />
          <h1 id="login-title">Selamat datang kembali</h1>
          <p class="login-intro">Masuk untuk melanjutkan ke aplikasi Dame Ulos.</p>

          <form @submit.prevent="handleLogin" class="login-form" novalidate>
          <p v-if="errorMessage" class="login-error-alert" role="alert" aria-live="polite">
            {{ errorMessage }}
          </p>
          <div class="login-field">
            <label for="email" class="login-label">Alamat email</label>
            <input id="email" v-model="email" type="email" autocomplete="username"
              :aria-invalid="Boolean(fieldErrors.email)"
              :class="{ 'login-input-error': fieldErrors.email }"
              class="login-input" placeholder="Masukkan alamat email"
              @input="clearLoginErrors" />
            <p v-if="fieldErrors.email" class="login-field-error" role="alert">
              {{ fieldErrors.email }}
            </p>
          </div>

          <div class="login-field">
            <label for="password" class="login-label">Kata sandi</label>
            <div class="login-password-control">
              <input id="password" v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                :aria-invalid="Boolean(fieldErrors.password)"
                :class="{ 'login-input-error': fieldErrors.password }"
                class="login-input" placeholder="Masukkan kata sandi"
                @input="clearLoginErrors" />
              <button
                type="button"
                class="login-password-toggle"
                :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
                :aria-pressed="showPassword"
                aria-controls="password"
                @click="showPassword = !showPassword"
              >
                <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
                  stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                  <path d="M9.9 5.2A10.7 10.7 0 0112 5c5 0 8.3 4.1 9 7-.3 1.2-1.1 2.5-2.2 3.6" />
                  <path d="M6.2 6.2C4.4 7.4 3.3 9.2 3 12c.7 2.9 4 7 9 7 1.1 0 2.1-.2 3-.6" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
                  stroke-linejoin="round" aria-hidden="true">
                  <path d="M2.5 12s3.3-7 9.5-7 9.5 7 9.5 7-3.3 7-9.5 7-9.5-7-9.5-7z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
            <p v-if="fieldErrors.password" class="login-field-error" role="alert">
              {{ fieldErrors.password }}
            </p>
          </div>

          <button type="submit" :disabled="isSubmitting" class="login-submit">
            <svg v-if="isSubmitting" class="login-spinner" xmlns="http://www.w3.org/2000/svg"
              fill="none" viewBox="0 0 24 24" aria-hidden="true">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            <span>{{ isSubmitting ? "Memproses..." : "Masuk" }}</span>
            <svg v-if="!isSubmitting" class="login-submit-arrow" xmlns="http://www.w3.org/2000/svg"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>
        </form>
        </div>
      </section>

      <section class="login-image-panel" aria-label="Warisan Ulos dan Mandar Tarutung">
        <img src="/image/Login-pic.png" alt="" class="login-image" />
        <div class="login-image-overlay"></div>
        <div class="login-image-content">
          <span class="login-location">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
              <path d="M6 0 12 6 6 12 0 6z" />
            </svg>
            SILINDUNG, TARUTUNG
          </span>
          <h2>Warisan dalam<br />sehelai tenun</h2>
          <p>Melestarikan warisan budaya Batak melalui tenun tradisional gedog dengan pewarna alami — dari tangan penenun Silindung untuk dunia.</p>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";
import { useRuntimeConfig } from "#imports";

const email = ref("");
const password = ref("");
const showPassword = ref(false);
const errorMessage = ref("");
const fieldErrors = ref({ email: "", password: "" });
const isSubmitting = ref(false);
const router = useRouter();
const url = ref("");

onMounted(() => {
  url.value = useRuntimeConfig().public.apiBase;
});

const handleLogin = async () => {
  if (isSubmitting.value) return;
  fieldErrors.value = {
    email: email.value.trim() ? "" : "email wajib diisi.",
    password: password.value ? "" : "password wajib diisi.",
  };
  errorMessage.value = "";

  if (fieldErrors.value.email || fieldErrors.value.password) {
    return;
  }

  isSubmitting.value = true;
  try {
    sessionStorage.clear();
    const res = await axios.post(`${url.value}/api/login`, {
      email: email.value.trim(),
      password: password.value,
    });
    const expiresAt = Date.now() + res.data.expires_in * 1000;

    sessionStorage.setItem("name", res.data.user.name);
    sessionStorage.setItem("role", res.data.user.role.id);
    sessionStorage.setItem("auth_token", res.data.token);
    sessionStorage.setItem("expired_at", expiresAt);

    localStorage.setItem("name", res.data.user.name);
    localStorage.setItem("role", res.data.user.role.id);
    localStorage.setItem("auth_token", res.data.token);
    localStorage.setItem("expired_at", expiresAt);

    isSubmitting.value = false;
    router.push("/beranda");
  } catch (error) {
    const status = error?.response?.status;
    if ([400, 401, 403, 404, 422].includes(status)) {
      errorMessage.value = "Email atau password yang dimasukkan salah atau belum terdaftar.";
    } else {
      errorMessage.value = "Tidak dapat memproses login saat ini. Silakan coba lagi.";
    }
  } finally {
    isSubmitting.value = false;
  }
};

const clearLoginErrors = () => {
  fieldErrors.value = { email: "", password: "" };
  errorMessage.value = "";
};

definePageMeta({
  layout: false,
});
</script>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 32px;
  box-sizing: border-box;
  background: #f8f6f3;
  color: #251b16;
  font-family: "Nunito", Arial, sans-serif;
}

.login-card {
  display: grid;
  grid-template-columns: minmax(0, 0.77fr) minmax(0, 1fr);
  gap: 40px;
  width: min(1120px, 100%);
  min-height: 700px;
  padding: 12px;
  box-sizing: border-box;
  border: 1px solid #eadfd6;
  border-radius: 36px;
  background: #fff;
  box-shadow: 0 20px 60px rgb(61 37 22 / 8%);
}

.login-form-panel {
  display: flex;
  align-items: center;
  min-width: 0;
  padding: 28px 0 28px 40px;
  box-sizing: border-box;
}

.login-form-content {
  width: 100%;
  max-width: 370px;
}

.login-logo {
  display: block;
  width: 112px;
  height: 72px;
  margin-bottom: 22px;
  object-fit: contain;
  object-position: left center;
}

.login-kicker {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 16px;
  color: #914512;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.login-kicker-line {
  width: 20px;
  height: 1px;
  background: #b36a32;
}

.login-form-panel h1,
.login-image-content h2 {
  font-family: Georgia, "Times New Roman", serif;
  font-weight: 400;
}

.login-form-panel h1 {
  margin: 0;
  font-size: clamp(38px, 4vw, 48px);
  line-height: 1.12;
  letter-spacing: -0.035em;
}

.login-intro {
  margin: 14px 0 0;
  color: #76675d;
  font-size: 14px;
  line-height: 1.6;
}

.login-form {
  display: grid;
  gap: 12px;
  margin-top: 28px;
}

.login-field {
  display: grid;
  gap: 5px;
}

.login-label {
  color: #30251f;
  font-size: 13px;
  font-weight: 700;
}

.login-input {
  width: 100%;
  height: 46px;
  padding: 0 15px;
  box-sizing: border-box;
  border: 1px solid #d5c7bc;
  border-radius: 12px;
  outline: none;
  background: #fbfaf9;
  color: #30251f;
  font: inherit;
  font-size: 14px;
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.login-input::placeholder {
  color: #88796f;
}

.login-input:focus {
  border-color: #914512;
  box-shadow: 0 0 0 3px rgb(145 69 21 / 13%);
}

.login-password-control {
  position: relative;
}

.login-password-control .login-input {
  padding-right: 48px;
}

.login-password-toggle {
  position: absolute;
  top: 50%;
  right: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 5px;
  transform: translateY(-50%);
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #76675d;
  cursor: pointer;
}

.login-password-toggle:hover {
  color: #693640;
}

.login-password-toggle:focus-visible {
  outline: 2px solid rgb(105 54 64 / 35%);
  outline-offset: 1px;
}

.login-password-toggle svg {
  width: 20px;
  height: 20px;
}

.login-submit {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 46px;
  margin-top: 24px;
  padding: 0 48px;
  border: 0;
  border-radius: 999px;
  background: #874921;
  color: #fff;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 160ms ease;
}

.login-submit:hover:not(:disabled) {
  background: #6d351b;
}

.login-submit:active:not(:disabled) {
  transform: translateY(1px);
}

.login-submit:focus-visible {
  outline: 3px solid rgb(135 73 33 / 28%);
  outline-offset: 3px;
}

.login-submit:disabled {
  opacity: 0.68;
  cursor: not-allowed;
}

.login-spinner {
  position: absolute;
  left: 18px;
  width: 18px;
  height: 18px;
  animation: login-spin 0.8s linear infinite;
}

.login-submit-arrow {
  position: absolute;
  right: 18px;
  width: 17px;
  height: 17px;
}

.login-image-panel {
  position: relative;
  min-width: 0;
  min-height: 676px;
  overflow: hidden;
  border-radius: 28px;
  background: #382723;
  isolation: isolate;
}

.login-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.login-image-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(105, 54, 64, 0.46) 0%,
    rgba(79, 40, 50, 0.76) 44%,
    rgba(43, 23, 28, 0.9) 70%,
    rgba(24, 10, 14, 0.97) 100%
  );
}

.login-image-content {
  position: absolute;
  right: 34px;
  bottom: 34px;
  left: 34px;
  color: #fff;
}

.login-location {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-height: 26px;
  padding: 0 11px;
  border: 1px solid rgb(255 255 255 / 28%);
  border-radius: 999px;
  background: rgb(29 20 20 / 55%);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.login-location svg {
  width: 8px;
  height: 8px;
}

.login-image-content h2 {
  margin: 17px 0 12px;
  font-size: clamp(32px, 3.2vw, 40px);
  line-height: 1.08;
  letter-spacing: -0.025em;
}

.login-image-content p {
  max-width: 330px;
  margin: 0;
  color: rgb(255 255 255 / 88%);
  font-size: 13px;
  line-height: 1.7;
}

.login-field-error,
.login-error-alert {
  color: #dc2626;
  font-size: 13px;
  line-height: 1.4;
}

.login-field-error {
  margin-top: 0;
}

.login-input-error {
  border-color: #dc2626 !important;
}

.login-error-alert {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid #fecaca;
  border-radius: 10px;
  background: #fef2f2;
}

@keyframes login-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 900px) {
  .login-page {
    padding: 24px;
  }

  .login-card {
    grid-template-columns: minmax(0, 0.92fr) minmax(0, 1fr);
    gap: 20px;
    min-height: 630px;
  }

  .login-form-panel {
    padding-left: 24px;
  }

  .login-image-panel {
    min-height: 606px;
  }
}

@media (max-width: 700px) {
  .login-page {
    align-items: center;
    padding: 24px 14px;
  }

  .login-card {
    grid-template-columns: 1fr;
    gap: 0;
    width: min(460px, 100%);
    min-height: 0;
    padding: 8px;
    border-radius: 26px;
  }

  .login-form-panel {
    padding: 26px 18px 22px;
  }

  .login-form-content {
    max-width: none;
  }

  .login-logo {
    width: 104px;
    height: 66px;
    margin-bottom: 20px;
  }

  .login-form-panel h1 {
    font-size: 38px;
  }

  .login-form {
    margin-top: 24px;
  }

  .login-image-panel {
    display: none;
  }

  .login-input {
    height: 48px;
    font-size: 16px;
  }

  .login-submit {
    min-height: 48px;
  }
}

@media (max-width: 700px) and (max-height: 680px) {
  .login-page {
    align-items: flex-start;
  }
}

@media (prefers-reduced-motion: reduce) {
  .login-input,
  .login-submit {
    transition: none;
  }

  .login-spinner {
    animation-duration: 1.8s;
  }
}
</style>
