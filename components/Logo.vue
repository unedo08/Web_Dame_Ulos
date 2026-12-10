<script setup>
const loading = ref(false)
</script>

<template>
    <div class="sidebar-logo">
        <img src="/image/DameUlosLogoCamel.png" alt="Dame Ulos" />
    </div>
</template>

<style scoped>
.sidebar-logo {
    width: 100%;
    max-width: 220px;
    overflow: hidden;
}

.sidebar-logo img {
    display: block;
    width: 100%;
    height: auto;
    object-fit: contain;
}
</style>