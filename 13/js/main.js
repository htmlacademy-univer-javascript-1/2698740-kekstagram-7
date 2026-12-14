import { renderGallery } from './gallery.js';
import { getData, sendData } from './api.js';
import { showAlert, debounce } from './util.js';
import { setOnFormSubmit, closeModal } from './form.js';
import { showSuccessMessage, showErrorMessage } from './message.js';
import { initFilters, getFilteredPictures } from './filter.js';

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
    initFilters(photos, debouncedRenderGallery);
    renderGallery(getFilteredPictures());
  })
  .catch((err) => {
    showAlert(err.message);
  });
