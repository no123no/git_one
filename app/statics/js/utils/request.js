class Request {
    constructor(baseurl) {
        BASE_URL = baseurl;
    }

    request = async function (path, method, header, request_data) {
        const response = await fetch(path, {
            method: method, // 指定请求方法
            headers: header,
            body: request_data
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok ' + response.statusText);
        }
        
        data = await response.json();

        if (data.code === 0) {
            return data;
        } 
        
        alert(data.message);
        return Promise.reject(data);
    }

    get = function (path) {
        return this.request(this.BASE_URL + path, "GET", {}, {});
    }

    post = function (path, header, request_data) {
        return this.request(this.BASE_URL + path, "POST", header, request_data);
    }
}


request = new Request("http://localhost:5000");

export default request;