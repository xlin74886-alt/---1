"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var axios_1 = require("axios");
var config_1 = require("../config/config");
var http = axios_1.default.create({
    baseURL: config_1.default.baseURL,
    timeout: 20000,
    maxContentLength: 2000,
    headers: {},
});
// http.interceptors.request.use((request) => {
// });
// http.interceptors.request.use((request) => {
//     // request.headers['X-AUTH-TOKEN'] = 'customer385d2fafb692417da4a0699f58d4d83e'
//     request.baseURL = config.baseURL;
//     return request;
// });
http.interceptors.response.use(function (response) {
    var res;
    if (response.status === 200)
        res = response.data;
    return res;
});
exports.default = http;
