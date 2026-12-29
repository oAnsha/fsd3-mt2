import { apiRequest } from './api';

export async function getAllItems(filters = {}) {
  const params = new URLSearchParams();

  if (filters.search && filters.search.trim()) {
    params.append('search', filters.search.trim());
  }
  if (filters.reportType && filters.reportType !== 'All') {
    params.append('reportType', filters.reportType);
  }
  if (filters.category && filters.category !== 'All') {
    params.append('category', filters.category);
  }
  if (filters.status && filters.status !== 'All') {
    params.append('status', filters.status);
  }

  const queryString = params.toString();
  const endpoint = queryString ? `/items?${queryString}` : '/items';
  return apiRequest(endpoint);
}

export async function getItemById(id) {
  return apiRequest(`/items/${id}`);
}

export async function createItem(itemData) {
  return apiRequest('/items', {
    method: 'POST',
    body: JSON.stringify(itemData),
  });
}

export async function updateItem(id, updateData) {
  return apiRequest(`/items/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updateData),
  });
}

export async function deleteItem(id) {
  return apiRequest(`/items/${id}`, {
    method: 'DELETE',
  });
}
