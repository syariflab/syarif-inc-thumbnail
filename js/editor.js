const $ = id => document.getElementById(id);

export function initializeEditor() {
  const artboard = $("artboard");
  const photoLayer = $("photoLayer");
  let photoUrl = null;

  const fields = [
    ["categoryInput", "categoryPreview"],
    ["kickerInput", "kickerPreview"],
    ["blueInput", "bluePreview"],
    ["subtitleInput", "subtitlePreview"],
    ["footerInput", "footerPreview"]
  ];

  const normalizeText = value => value.replace(/\r/g, "").trim();

  fields.forEach(([inputId, previewId]) => {
    const input = $(inputId);
    const preview = $(previewId);
    input.addEventListener("input", () => {
      preview.textContent = input.value;
    });
    preview.addEventListener("input", () => {
      input.value = preview.textContent;
    });
    preview.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault();
        input.value = preview.textContent.trim();
        preview.blur();
      }
    });
    preview.addEventListener("blur", () => {
      const value = normalizeText(preview.textContent);
      preview.textContent = value;
      input.value = value;
    });
  });

  const titleInput = $("titleInput");
  const titlePreview = $("titlePreview");
  titleInput.addEventListener("input", () => {
    titlePreview.innerText = titleInput.value.toUpperCase();
  });
  titlePreview.addEventListener("input", () => {
    titleInput.value = titlePreview.innerText.toUpperCase();
  });
  titlePreview.addEventListener("blur", () => {
    const value = titlePreview.innerText.replace(/\r/g, "").trim().toUpperCase();
    titlePreview.innerText = value;
    titleInput.value = value;
  });

  // Drag seluruh grup headline melalui pegangan khusus agar teks tetap bisa diedit.
  const headlineBlock = $("headlineBlock");
  const moveHandle = $("moveHandle");
  let dragState = null;
  let textOffset = { x: 0, y: 0 };

  const applyTextOffset = () => {
    headlineBlock.style.transform = `translate(${textOffset.x}px, ${textOffset.y}px)`;
  };

  moveHandle.addEventListener("pointerdown", event => {
    event.preventDefault();
    moveHandle.setPointerCapture(event.pointerId);
    dragState = {
      startX: event.clientX,
      startY: event.clientY,
      originX: textOffset.x,
      originY: textOffset.y
    };
    artboard.classList.add("moving-text");
  });

  moveHandle.addEventListener("pointermove", event => {
    if (!dragState) return;
    const bounds = artboard.getBoundingClientRect();
    const block = headlineBlock.getBoundingClientRect();
    const dx = event.clientX - dragState.startX;
    const dy = event.clientY - dragState.startY;
    const minX = -block.left + bounds.left;
    const maxX = bounds.right - block.right;
    const minY = -block.top + bounds.top;
    const maxY = bounds.bottom - block.bottom;
    textOffset.x = Math.max(dragState.originX + minX, Math.min(dragState.originX + maxX, dragState.originX + dx));
    textOffset.y = Math.max(dragState.originY + minY, Math.min(dragState.originY + maxY, dragState.originY + dy));
    applyTextOffset();
  });

  const finishDrag = () => {
    if (!dragState) return;
    dragState = null;
    artboard.classList.remove("moving-text");
  };
  moveHandle.addEventListener("pointerup", finishDrag);
  moveHandle.addEventListener("pointercancel", finishDrag);
  $("resetTextPosition").addEventListener("click", () => {
    textOffset = { x: 0, y: 0 };
    applyTextOffset();
  });

  $("templateGrid").addEventListener("click", event => {
    const button = event.target.closest("[data-template]");
    if (!button) return;
    const number = button.dataset.template;
    artboard.className = `artboard template-${number}`;
    if (!$("shadowToggle").checked) artboard.classList.add("no-shadow");
    if (!$("shadeToggle").checked) artboard.classList.add("no-shade");
    document.querySelectorAll(".template-option").forEach(item => item.classList.toggle("active", item === button));
  });

  $("photoInput").addEventListener("change", event => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(file);
    photoLayer.style.backgroundImage = `url("${photoUrl}")`;
    photoLayer.style.backgroundPosition = "center";
    $("photoZoom").value = 100;
    photoLayer.style.transform = "scale(1)";
  });

  $("removePhoto").addEventListener("click", () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = null;
    photoLayer.style.backgroundImage = "linear-gradient(135deg,#385d80,#182e4a 55%,#d07842)";
    $("photoInput").value = "";
  });

  $("photoZoom").addEventListener("input", event => {
    photoLayer.style.transform = `scale(${Number(event.target.value) / 100})`;
  });

  document.querySelectorAll(".color-choice").forEach(button => {
    button.addEventListener("click", () => {
      document.documentElement.style.setProperty("--blue", button.dataset.blue);
      document.querySelectorAll(".color-choice").forEach(item => item.classList.toggle("selected", item === button));
    });
  });

  $("shadowToggle").addEventListener("change", event => artboard.classList.toggle("no-shadow", !event.target.checked));
  $("shadeToggle").addEventListener("change", event => artboard.classList.toggle("no-shade", !event.target.checked));
}