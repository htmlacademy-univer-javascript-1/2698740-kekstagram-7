import { renderGallery } from './gallery.js';
import { getData, sendData } from './api.js';
import { showAlert, debounce } from './util.js';
import { setOnFormSubmit, closeModal } from './form.js';
import { showSuccessMessage, showErrorMessage } from './message.js';
import { initFilters } from './filter.js';

setOnFormSubmit((data) =>
  sendData(data)
    .then(() => {
      closeModal();
      showSuccessMessage();
    })
    .catch(() => {
      showErrorMessage();
    })
);

getData()
  .then((photos) => {
    const debouncedRenderGallery = debounce(renderGallery);
    renderGallery(photos);
    initFilters(photos, debouncedRenderGallery);
  })
  .catch((error) => {
    showAlert(error.message);
  });
