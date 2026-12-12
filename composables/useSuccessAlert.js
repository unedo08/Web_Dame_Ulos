import Swal from "sweetalert2";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

export function showSuccessAlert({ action, itemName, listName, title, message }) {
  const listLabel = listName
    ? `${listName.charAt(0).toUpperCase()}${listName.slice(1)}`
    : "";
  const safeItemName = escapeHtml(itemName ?? "");
  const titles = {
    add: `${listLabel} berhasil ditambahkan`,
    edit: "Perubahan berhasil disimpan",
    delete: `${listLabel} berhasil dihapus`,
  };
  const actionMessages = {
    add: `<strong>${safeItemName}</strong> ditambahkan ke daftar ${listName}.`,
    edit: `Perubahan pada <strong>${safeItemName}</strong> tersimpan.`,
    delete: `<strong>${safeItemName}</strong> dihapus dari daftar ${listName}.`,
  };
  const customHtmlMessage = message?.includes("{itemName}")
    ? message.replaceAll("{itemName}", `<strong>${safeItemName}</strong>`)
    : null;

  return Swal.fire({
    title: title ?? titles[action],
    ...(action
      ? { html: actionMessages[action] }
      : customHtmlMessage
        ? { html: customHtmlMessage }
        : { text: message }),
    icon: "success",
    confirmButtonText: "Selesai",
    buttonsStyling: false,
    customClass: {
      popup: "app-success-popup",
      confirmButton: "app-success-confirm",
    },
  });
}
