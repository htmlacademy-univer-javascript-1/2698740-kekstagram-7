import { renderGallery } from './gallery.js';
import { getData, sendData } from './api.js';
import { showAlert } from './util.js';
import { setOnFormSubmit, closeModal } from './form.js';
import { showSuccessMessage, showErrorMessage } from './message.js';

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
    renderGallery(photos);
  })
  .catch((err) => {
    showAlert(err.message);
  });
