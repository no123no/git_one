function showTip(text, type = "success") {
    const tipDom = document.createElement("div");
    tipDom.className = `tip ${type}`;
    tipDom.innerText = text;
    document.querySelector(".main").prepend(tipDom);
    setTimeout(() => {
        tipDom.remove();
    }, 3000);
}

function setBtnLoading(btn) {
    btn.disabled = true;
    btn.innerText = "处理中...";
}
function resetBtn(btn, text = "提交") {
    btn.disabled = false;
    btn.innerText = text;
}

window.onload = function() {
    console.log("系统加载完成");
}