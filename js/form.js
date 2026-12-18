import { isEscapeKey } from './util.js';
import { initScale, destroyScale, resetScale } from './scale.js';
import { initEffects, destroyEffects, resetEffects } from './effect.js';

const FILE_TYPES = ['jpg', 'jpeg', 'png'];
const DEFAULT_PREVIEW_SRC = 'img/upload-default-image.jpg';
const MAX_HASHTAG_COUNT = 5;
const MAX_COMMENT_LENGTH = 140;
const VALID_SYMBOLS = /^#[a-zа-яё0-9]{1,19}$/i;

const ValidatorPriority = {
  COUNT: 3,
  UNIQUE: 2,
  PATTERN: 1,
};

const ErrorText = {
  INVALID_COUNT: `Максимум ${MAX_HASHTAG_COUNT} хэштегов`,
  NOT_UNIQUE: 'Хэштеги не должны повторяться',
  INVALID_PATTERN: 'Неправильный хэштег',
  INVALID_COMMENT_LENGTH: `Длина комментария не может составлять больше ${MAX_COMMENT_LENGTH} символов`,
};

const SubmitButtonText = {
  IDLE: 'Опубликовать',
  SENDING: 'Публикую...',
};

const formElement = document.querySelector('.img-upload__form');
const overlayElement = formElement.querySelector('.img-upload__overlay');
const cancelButtonElement = formElement.querySelector('.img-upload__cancel');
const fileFieldElement = formElement.querySelector('.img-upload__input');
const hashtagFieldElement = formElement.querySelector('.text__hashtags');
const commentFieldElement = formElement.querySelector('.text__description');
const submitButtonElement = formElement.querySelector('.img-upload__submit');
const photoPreviewElement = formElement.querySelector('.img-upload__preview img');
const effectsPreviewElements = formElement.querySelectorAll('.effects__preview');

let currentPreviewUrl = null;
let cachedTagString = null;
let cachedTags = [];
let onFormSubmitCallback = null;

const pristine = new Pristine(formElement, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__field-wrapper--error',
});

const isTextFieldFocused = () =>
  document.activeElement === hashtagFieldElement ||
  document.activeElement === commentFieldElement;

const isErrorMessageShown = () => document.querySelector('.error') !== null;

const isValidType = (file) => {
  const fileName = file.name.toLowerCase();
  return FILE_TYPES.some((extension) => fileName.endsWith(`.${extension}`));
};

const revokePreviewUrl = () => {
  if (currentPreviewUrl) {
    URL.revokeObjectURL(currentPreviewUrl);
    currentPreviewUrl = null;
  }
};

const resetPreview = () => {
  revokePreviewUrl();
  photoPreviewElement.src = DEFAULT_PREVIEW_SRC;
  effectsPreviewElements.forEach((previewElement) => {
    previewElement.style.backgroundImage = '';
  });
};

const getNormalizedTags = (tagString) => {
  if (tagString !== cachedTagString) {
    cachedTagString = tagString;
    cachedTags = tagString
      .trim()
      .toLowerCase()
      .split(' ')
      .filter((tag) => tag.length);
  }

  return cachedTags;
};

const resetTagCache = () => {
  cachedTagString = null;
  cachedTags = [];
};

const hasValidTags = (value) => getNormalizedTags(value).every((tag) => VALID_SYMBOLS.test(tag));

const hasValidCount = (value) => getNormalizedTags(value).length <= MAX_HASHTAG_COUNT;

const hasUniqueTags = (value) => {
  const tags = getNormalizedTags(value);
  return tags.length === new Set(tags).size;
};

const hasValidCommentLength = (value) => value.length <= MAX_COMMENT_LENGTH;

const blockSubmitButton = () => {
  submitButtonElement.disabled = true;
  submitButtonElement.textContent = SubmitButtonText.SENDING;
};

const unblockSubmitButton = () => {
  submitButtonElement.disabled = false;
  submitButtonElement.textContent = SubmitButtonText.IDLE;
};

const onDocumentKeydown = (evt) => {
  if (isEscapeKey(evt) && !isTextFieldFocused() && !isErrorMessageShown()) {
    evt.preventDefault();
    closeModal();
  }
};

const onCancelButtonClick = (evt) => {
  evt.preventDefault();
  closeModal();
};

const onFormSubmit = async (evt) => {
  evt.preventDefault();

  const isValid = pristine.validate();
  if (isValid && onFormSubmitCallback) {
    blockSubmitButton();
    await onFormSubmitCallback(new FormData(evt.target));
    unblockSubmitButton();
  }
};

const onFileInputChange = () => {
  const file = fileFieldElement.files[0];

  if (!file || !isValidType(file)) {
    fileFieldElement.value = '';
    return;
  }

  revokePreviewUrl();
  currentPreviewUrl = URL.createObjectURL(file);
  photoPreviewElement.src = currentPreviewUrl;
  effectsPreviewElements.forEach((previewElement) => {
    previewElement.style.backgroundImage = `url('${currentPreviewUrl}')`;
  });

  openModal();
};

function openModal() {
  overlayElement.classList.remove('hidden');
  document.body.classList.add('modal-open');
  initScale();
  initEffects();
  document.addEventListener('keydown', onDocumentKeydown);
  cancelButtonElement.addEventListener('click', onCancelButtonClick);
  formElement.addEventListener('submit', onFormSubmit);
}

function closeModal() {
  formElement.reset();
  resetScale();
  destroyScale();
  resetEffects();
  destroyEffects();
  resetPreview();
  resetTagCache();
  pristine.reset();
  overlayElement.classList.add('hidden');
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);
  cancelButtonElement.removeEventListener('click', onCancelButtonClick);
  formElement.removeEventListener('submit', onFormSubmit);
}

const setOnFormSubmit = (callback) => {
  onFormSubmitCallback = callback;
};

pristine.addValidator(
  hashtagFieldElement,
  hasValidCount,
  ErrorText.INVALID_COUNT,
  ValidatorPriority.COUNT,
  true
);

pristine.addValidator(
  hashtagFieldElement,
  hasUniqueTags,
  ErrorText.NOT_UNIQUE,
  ValidatorPriority.UNIQUE,
  true
);

pristine.addValidator(
  hashtagFieldElement,
  hasValidTags,
  ErrorText.INVALID_PATTERN,
  ValidatorPriority.PATTERN,
  true
);

pristine.addValidator(
  commentFieldElement,
  hasValidCommentLength,
  ErrorText.INVALID_COMMENT_LENGTH
);

fileFieldElement.addEventListener('change', onFileInputChange);

export { setOnFormSubmit, closeModal };
