var api = {
  getToken: function () {
    try { return localStorage.getItem('token') || this._token || null; } catch (e) { return null; }
  },
  setToken: function (t) {
    try { localStorage.setItem('token', t); } catch (e) {}
    this._token = t;
  },
  clearToken: function () {
    try { localStorage.removeItem('token'); } catch (e) {}
    this._token = null;
  },
  _token: null,

  _request: async function (method, path, body) {
    var headers = {};
    var token = this.getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;

    var opts = { method: method, headers: headers };
    if (body) {
      headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }

    var res = await fetch(path, opts);
    if (res.status === 204) return null;

    var data;
    try { data = await res.json(); } catch (e) { data = {}; }
    if (!res.ok) throw new Error(data.detail || 'Request failed');
    return data;
  },

  register: function (b) { return this._request('POST', '/api/auth/register', b); },
  login: function (b) { return this._request('POST', '/api/auth/login', b); },
  getMe: function () { return this._request('GET', '/api/auth/me'); },

  getPets: function () { return this._request('GET', '/api/pets'); },
  createPet: function (b) { return this._request('POST', '/api/pets', b); },
  updatePet: function (id, b) { return this._request('PUT', '/api/pets/' + id, b); },
  deletePet: function (id) { return this._request('DELETE', '/api/pets/' + id); },

  getServices: function () { return this._request('GET', '/api/services'); },
  createService: function (b) { return this._request('POST', '/api/services', b); },
  updateService: function (id, b) { return this._request('PUT', '/api/services/' + id, b); },
  deleteService: function (id) { return this._request('DELETE', '/api/services/' + id); },

  getMyBookings: function () { return this._request('GET', '/api/bookings'); },
  createBooking: function (b) { return this._request('POST', '/api/bookings', b); },
  getBooking: function (id) { return this._request('GET', '/api/bookings/' + id); },
  cancelBooking: function (id) { return this._request('DELETE', '/api/bookings/' + id); },
  updateBookingStatus: function (id, status) { return this._request('PATCH', '/api/bookings/' + id + '/status', { status: status }); },
  getAllBookings: function () { return this._request('GET', '/api/admin/bookings'); },
};
