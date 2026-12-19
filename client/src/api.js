const API_URL = 'http://localhost:3001/transaction';

const request = async (path = '', method = 'GET', body) => {
  const res = await fetch(API_URL + path, {
    method,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path} failed: ${res.status}`);
  return method === 'GET' ? res.json() : res;
};

export const getTransactions = () => request();
export const createTransaction = (data) => request('', 'POST', data);
export const deleteTransaction = (id) => request(`/${id}`, 'DELETE');
export const updateBudget = (id, account_balance) => request(`/${id}`, 'PUT', { account_balance });
