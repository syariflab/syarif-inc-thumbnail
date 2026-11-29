export async function exportArtwork(artboard, button, status) {
  if (!window.html2canvas) {
    status.textContent = "Library ekspor belum termuat. Periksa koneksi internet lalu coba lagi.";
    return;
  }

  const oldText = button.innerHTML;
  button.disabled = true;
  button.innerHTML = '<span class="material-symbols-rounded">hourglass_top</span> Menyiapkan PNG...';
  status.textContent = "Memastikan foto dan font siap...";

  try {
    // Tunggu font yang dipakai headline dan teks pendukung.
    if (document.fonts?.load) {
      await Promise.all([
        document.fonts.load('900 100px "Roboto Condensed"'),
        document.fonts.load('700 40px Roboto'),
        document.fonts.ready
      ]);
    }

    // Background foto menggunakan object URL. Tunggu file sumber selesai
    // didekode agar html2canvas tidak menangkap layer foto yang belum siap.
    const photoLayer = document.getElementById("photoLayer");
    if (photoLayer) {
      const background = getComputedStyle(photoLayer).backgroundImage;
      const match = background.match(/url\(["']?(.*?)["']?\)/);
      if (match?.[1]) {
        const image = new Image();
        image.src = match[1];
        if (image.decode) {
          await image.decode();
        } else {
          await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = reject;
          });
        }
      }
    }

    status.textContent = "Merender langsung pada resolusi 1080 × 1920...";

    // Render artboard langsung pada ukuran akhir. Jangan mengambil screenshot
    // preview kecil lalu memperbesarnya karena itu dapat mengurangi detail.
    const canvas = await window.html2canvas(artboard, {
      backgroundColor: "#172b3a",
      scale: 1,
      width: 1080,
      height: 1920,
      windowWidth: 1080,
      windowHeight: 1920,
      useCORS: true,
      allowTaint: false,
      logging: false,
      imageTimeout: 20000,
      onclone: clonedDocument => {
        const clonedArtboard = clonedDocument.getElementById("artboard");
        if (!clonedArtboard) return;

        clonedArtboard.style.setProperty("width", "1080px", "important");
        clonedArtboard.style.setProperty("height", "1920px", "important");
        clonedArtboard.style.setProperty("min-width", "1080px", "important");
        clonedArtboard.style.setProperty("max-width", "1080px", "important");
        clonedArtboard.style.setProperty("aspect-ratio", "auto", "important");
        clonedArtboard.style.setProperty("border-radius", "0", "important");
        clonedArtboard.style.setProperty("box-shadow", "none", "important");

        // Sembunyikan kontrol editor; hanya desain akhir yang diekspor.
        const moveHandle = clonedDocument.getElementById("moveHandle");
        if (moveHandle) moveHandle.style.display = "none";

        clonedArtboard.querySelectorAll(".direct-edit").forEach(element => {
          element.style.outline = "none";
        });
      }
    });

    if (canvas.width !== 1080 || canvas.height !== 1920) {
      throw new Error(`Ukuran hasil tidak sesuai: ${canvas.width} × ${canvas.height}`);
    }

    // PNG melalui Blob lebih aman untuk gambar besar dibanding toDataURL.
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(result => {
        if (result) resolve(result);
        else reject(new Error("PNG gagal dibuat."));
      }, "image/png");
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "syarif-inc-thumbnail-1080x1920.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    status.textContent = "PNG 1080 × 1920 berhasil diekspor.";
  } catch (error) {
    console.error(error);
    status.textContent = "Ekspor gagal. Periksa foto sumber dan koneksi font, lalu coba lagi.";
  } finally {
    button.disabled = false;
    button.innerHTML = oldText;
  }
}
