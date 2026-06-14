let BASE_URL = "http://localhost:5000";

const request = {
    request: async function(path, method, header, request_data) {
        const response = await fetch(BASE_URL + path, {
            method: method,
            headers: header,
            body: request_data
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok ' + response.statusText);
        }
        
        const data = await response.json();

        if (data.code === 0) {
            return data;
        } 
        
        alert(data.message);
        return Promise.reject(data);
    },

    get: function(path) {
        return this.request(path, "GET", {}, {});
    },

    post: function(path, header, request_data) {
        return this.request(path, "POST", header, request_data);
    },

    delete: function(path) {
        return this.request(path, "DELETE", {}, {});
    }
};

export default request;