const pictureTemplateElement = document.querySelector('#picture')
  .content
  .querySelector('.picture');
const picturesContainerElement = document.querySelector('.pictures');

const createThumbnail = (picture, onThumbnailClick) => {
  const { url, description, likes, comments } = picture;
  const thumbnailElement = pictureTemplateElement.cloneNode(true);

  const imageElement = thumbnailElement.querySelector('.picture__img');
  imageElement.src = url;
  imageElement.alt = description;

  thumbnailElement.querySelector('.picture__likes').textContent = likes;
  thumbnailElement.querySelector('.picture__comments').textContent = comments.length;

  thumbnailElement.addEventListener('click', (evt) => {
    evt.preventDefault();
    onThumbnailClick(picture);
  });

  return thumbnailElement;
};

const renderThumbnails = (pictures, onThumbnailClick) => {
  picturesContainerElement.querySelectorAll('.picture').forEach((pictureElement) => pictureElement.remove());

  const fragment = document.createDocumentFragment();

  pictures.forEach((picture) => {
    fragment.append(createThumbnail(picture, onThumbnailClick));
  });

  picturesContainerElement.append(fragment);
};

export { renderThumbnails };
