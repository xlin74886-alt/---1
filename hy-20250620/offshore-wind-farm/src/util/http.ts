import axios from 'axios';
import config from "../config/config";

let http = axios.create({
    baseURL: config.baseURL,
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

http.interceptors.response.use((response) => {
    let res;
    if (response.status === 200) res = response.data;
    return res;
});

export default http;