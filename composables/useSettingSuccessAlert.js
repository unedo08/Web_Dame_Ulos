import Swal from "sweetalert2";

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

export function showSettingSuccessAlert({ action, itemName, listName }) {
  const listLabel = `${listName.charAt(0).toUpperCase()}${listName.slice(1)}`;
  const safeItemName = escapeHtml(itemName);
  const titles = {
    add: `${listLabel} berhasil ditambahkan`,
    edit: "Perubahan berhasil disimpan",
    delete: `${listLabel} berhasil dihapus`,
  };
  const messages = {
    add: `<strong>${safeItemName}</strong> ditambahkan ke daftar ${listName}.`,
    edit: `Perubahan pada <strong>${safeItemName}</strong> tersimpan.`,
    delete: `<strong>${safeItemName}</strong> dihapus dari daftar ${listName}.`,
  };

  return Swal.fire({
    title: titles[action],
    html: messages[action],
    icon: "success",
    confirmButtonText: "Selesai",
    buttonsStyling: false,
    customClass: {
      popup: "setting-success-popup",
      confirmButton: "setting-success-confirm",
    },
  });
}
