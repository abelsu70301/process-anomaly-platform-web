const loginMessage = document.getElementById("loginMessage");  //取得登入狀態文字
const googleLoginButton = document.getElementById("googleLoginButton");  //取得模擬 Google 登入按鈕
const logoutButton = document.getElementById("logoutButton");  //登出按鈕
const loginNotice = document.getElementById("loginNotice");  //按下登入後跳出的說明框
const continueGoogleLogin = document.getElementById("continueGoogleLogin");  //前往 Google 按鈕



//登入按鈕事件
googleLoginButton.addEventListener("click", function() {
    loginNotice.showModal();  //showModal():打開 HTML 的 <dialog> 對話框
});

continueGoogleLogin.addEventListener("click", function() {  // user 按下前往 Google 按鈕
    const mode = window.location.origin === "http://localhost:7777"
        ? "local"  //條件成立時的值
        : "demo";  //不成立時的值

    window.location.href = `./auth/google/login?mode=${mode}`;  //讓 brower 導向後端登入網址
});

//查詢目前是否登入
async function loadLoginStatus() {
    try {
        const response = await fetch("./api/auth/me");  //向 api 詢問登入狀態
        const data = await readJson(response);  //解析 JSON
        googleLoginButton.hidden = data.logged_in;  //如果 data.logged_in 是 true，登入按鈕會隱藏，登出顯示
        logoutButton.hidden = !data.logged_in;   //false則相反

        loginMessage.textContent = data.logged_in
            ? "已使用學校 Google 帳號登入"  //true 時的值
            : "目前尚未登入 Google";  //false 的值
    } catch (error) {
        console.error("無法確認登入狀態:", error);
        loginMessage.textContent = "無法確認登入狀態，請重新整理";
    }
}

document.addEventListener("DOMContentLoaded", loadLoginStatus);  //HTML 文件解析完成後呼叫 loadLoginStatus

//登出按鈕事件
logoutButton.addEventListener("click", async function() {
    try {
        const response = await fetch("./api/auth/logout", { method: "POST"});  //呼叫 api
        await readJson(response);
        window.dispatchEvent(new Event("analysis:logout"));  //登出時清掉畫面上的紀錄
        await loadLoginStatus();  //再查一次狀態
    } catch (error) {
        loginMessage.textContent = `登出失敗：${error.message}`;
    }
});