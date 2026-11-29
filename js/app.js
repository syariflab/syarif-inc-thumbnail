import { initializeEditor } from "./editor.js";
import { exportArtwork } from "./export.js";

initializeEditor();

document.getElementById("exportButton").addEventListener("click", () => {
  exportArtwork(
    document.getElementById("artboard"),
    document.getElementById("exportButton"),
    document.getElementById("exportStatus")
  );
});