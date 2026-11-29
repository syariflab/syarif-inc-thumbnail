export async function exportArtwork(artboard, button, status) {
  if (!window.html2canvas) {
    status.textContent = "Library ekspor belum termuat. Periksa koneksi internet lalu coba lagi.";
    return;
  }
  const oldText = button.innerHTML;
  button.disabled = true;
  button.innerHTML = '<span class="material-symbols-rounded">hourglass_top</span> Menyiapkan PNG...';
  status.textContent = "Sedang membuat gambar 1080 × 1920...";
  try {
    if (document.fonts?.ready) await document.fonts.ready;
    const canvas = await window.html2canvas(artboard, {
      backgroundColor: "#172b3a",
      scale: 1080 / artboard.getBoundingClientRect().width,
      width: artboard.getBoundingClientRect().width,
      height: artboard.getBoundingClientRect().height,
      useCORS: true,
      allowTaint: false,
      logging: false
    });
    const output = document.createElement("canvas");
    output.width = 1080;
    output.height = 1920;
    const ctx = output.getContext("2d");
    ctx.drawImage(canvas, 0, 0, 1080, 1920);
    const blob = await new Promise(resolve => output.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("Gambar gagal dibuat.");
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "syarif-inc-thumbnail.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    status.textContent = "PNG berhasil disiapkan. Periksa folder Download.";
  } catch (error) {
    console.error(error);
    status.textContent = "Ekspor gagal. Coba gunakan foto yang lebih kecil atau muat ulang halaman.";
  } finally {
    button.disabled = false;
    button.innerHTML = oldText;
  }
}