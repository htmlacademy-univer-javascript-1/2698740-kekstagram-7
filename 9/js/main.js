import { createPhotos } from './data.js';
import { renderGallery } from './gallery.js';
import './form.js';

const photos = createPhotos();
renderGallery(photos);
