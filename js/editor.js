const $ = id => document.getElementById(id);

export function initializeEditor() {
  const artboard = $("artboard");
  const photoLayer = $("photoLayer");
  let photoUrl = null;

  const fields = [
    ["kickerInput", "kickerPreview"],
    ["blueInput", "bluePreview"],
    ["subtitleInput", "subtitlePreview"],
    ["footerInput", "footerPreview"],
    ["categoryInput", "categoryPreview"]
  ];
  fields.forEach(([inputId, previewId]) => {
    const input = $(inputId);
    if (input) input.addEventListener("input", () => $(previewId).textContent = input.value);
  });

  $("titleInput").addEventListener("input", event => {
    $("titlePreview").textContent = event.target.value.toUpperCase();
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
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(file);
    photoLayer.style.backgroundImage = `url("${photoUrl}")`;
    photoLayer.style.backgroundPosition = "center";
    $("photoZoom").value = 100;
    photoLayer.style.setProperty("--photo-zoom", "1");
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