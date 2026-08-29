import api from './api';

export const uploadFile = (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  return api
    .post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => onProgress?.(Math.round((evt.loaded * 100) / evt.total)),
    })
    .then((r) => r.data.data);
};

export const uploadAudio = (blob) => {
  const formData = new FormData();
  formData.append('audio', blob, 'message-vocal.webm');
  return api
    .post('/upload/audio', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    .then((r) => r.data.data);
};

export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append('avatar', file);
  return api
    .post('/upload/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    .then((r) => r.data.data);
};
