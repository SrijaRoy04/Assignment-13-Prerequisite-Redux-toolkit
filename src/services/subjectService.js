import { mockAxiosRequest } from './api';
import { SEED_SUBJECTS, readPersistedCollection } from './seedData';

export const subjectService = {
  async fetchSubjects() {
    return mockAxiosRequest({
      method: 'GET',
      url: '/subjects',
      delayMs: 220,
      handler: () => readPersistedCollection('subjects', SEED_SUBJECTS),
    });
  },

  async createSubject(subject) {
    return mockAxiosRequest({
      method: 'POST',
      url: '/subjects',
      data: subject,
      delayMs: 150,
      handler: () => ({ ...subject }),
    });
  },

  async updateSubject(subject) {
    return mockAxiosRequest({
      method: 'PUT',
      url: `/subjects/${subject.subjectId}`,
      data: subject,
      delayMs: 150,
      handler: () => ({ ...subject }),
    });
  },

  async deleteSubject(subjectId) {
    return mockAxiosRequest({
      method: 'DELETE',
      url: `/subjects/${subjectId}`,
      delayMs: 150,
      handler: () => ({ subjectId }),
    });
  },
};
