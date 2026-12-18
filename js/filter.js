const PICTURES_COUNT = 10;
const RANDOM_SORT_OFFSET = 0.5;

const Filter = {
  DEFAULT: 'filter-default',
  RANDOM: 'filter-random',
  DISCUSSED: 'filter-discussed',
};

const filterElement = document.querySelector('.img-filters');
let currentFilter = Filter.DEFAULT;
let pictures = [];
let onFilterChange = null;

const sortRandomly = () => Math.random() - RANDOM_SORT_OFFSET;

const sortByComments = (pictureA, pictureB) =>
  pictureB.comments.length - pictureA.comments.length;

const getFilteredPictures = () => {
  switch (currentFilter) {
    case Filter.RANDOM:
      return [...pictures].sort(sortRandomly).slice(0, PICTURES_COUNT);
    case Filter.DISCUSSED:
      return [...pictures].sort(sortByComments);
    default:
      return [...pictures];
  }
};

const onFilterClick = (evt) => {
  const clickedButtonElement = evt.target.closest('.img-filters__button');
  if (!clickedButtonElement || clickedButtonElement.id === currentFilter) {
    return;
  }

  const activeButtonElement = filterElement.querySelector('.img-filters__button--active');
  if (activeButtonElement) {
    activeButtonElement.classList.remove('img-filters__button--active');
  }
  clickedButtonElement.classList.add('img-filters__button--active');
  currentFilter = clickedButtonElement.id;

  if (onFilterChange) {
    onFilterChange(getFilteredPictures());
  }
};

const initFilters = (loadedPictures, callback) => {
  filterElement.classList.remove('img-filters--inactive');
  pictures = [...loadedPictures];
  onFilterChange = callback;

  if (currentFilter !== Filter.DEFAULT) {
    onFilterChange(getFilteredPictures());
  }
};

filterElement.addEventListener('click', onFilterClick);

export { initFilters };
