document.addEventListener(
    "DOMContentLoaded",
    async () => {

        /*
        后续联调接口

        fetch('/api/regression')
        .then(...)
        */

        renderCharts();
    }
);

async function fetchRegressionResult() {

    try {

        const response =
            await fetch(
                "/api/regression"
            );

        const data =
            await response.json();

        console.log(data);

    } catch(error) {

        console.log(
            "等待后端接口接入"
        );
    }
}