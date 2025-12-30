// import MockAdapter from "../../node_modules/axios-mock-adapter/types/index";
import MockAdapter from 'axios-mock-adapter';
import http from './http';
import { formatDate, random } from './util';

const mock = new MockAdapter(http);
const addGetAdapter = function (url: string, func: Function) {
    mock.onGet(url).reply(() => [200, func()]);
};

// 以下是模拟两个接口的示例
addGetAdapter('/tempData', () => {
    let now = Date.now();
    let data = [];
    for (let i = 0; i < 30; i++) {
        data.unshift({
            time: formatDate(new Date(now), 'HH:mm'),
            value: random(700, 1000) / 10//Math.floor(Math.random() * 300 + 700) / 10,
        })
        now -= 1000 * 60;
    }
    return {
        data
    };
});

export default mock;

// addGetAdapter('/faultList', () => {
//     return {
//         data: [
//         random(3),
//         random(10),
//         random(20)
//     ]};
// });

