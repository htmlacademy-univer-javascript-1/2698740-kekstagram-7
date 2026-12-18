import { isEscapeKey } from './util.js';

const MESSAGE_Z_INDEX = '10';

const successTemplateElement = document.querySelector('#success').content.querySelector('.success');
const errorTemplateElement = document.querySelector('#error').content.querySelector('.error');

const showMessage = (templateElement, closeButtonClass) => {
  const messageElement = templateElement.cloneNode(true);
  const closeButtonElement = messageElement.querySelector(closeButtonClass);

  const onDocumentKeydown = (evt) => {
    if (isEscapeKey(evt)) {
      evt.preventDefault();
      closeMessage();
    }
  };

  const onOverlayClick = (evt) => {
    if (evt.target === messageElement) {
      closeMessage();
    }
  };

  const onCloseButtonClick = () => {
    closeMessage();
  };

  function closeMessage() {
    messageElement.remove();
    closeButtonElement.removeEventListener('click', onCloseButtonClick);
    messageElement.removeEventListener('click', onOverlayClick);
    document.removeEventListener('keydown', onDocumentKeydown);
  }

  closeButtonElement.addEventListener('click', onCloseButtonClick);
  messageElement.addEventListener('click', onOverlayClick);
  document.addEventListener('keydown', onDocumentKeydown);

  messageElement.style.zIndex = MESSAGE_Z_INDEX;
  document.body.append(messageElement);
};

const showSuccessMessage = () => showMessage(successTemplateElement, '.success__button');
const showErrorMessage = () => showMessage(errorTemplateElement, '.error__button');

export { showSuccessMessage, showErrorMessage };
