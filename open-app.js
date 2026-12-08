// "일행 앱에서 열기" 버튼 (카카오톡 인앱 브라우저만). [BACKEND-183] ieum-studio/ieum-agent#1338
// j/index.html과 404.html이 같이 쓴다. 서버 호출, 저장, 외부 자원 없음.
// - 숫자 6자리 코드만 앱 주소에 싣는다. 방 이름 등 다른 값은 싣지 않는다.
// - 자동으로 열지 않는다. 사용자가 버튼을 눌렀을 때만 연다(앱이 없거나 1.0이면 아이폰에서 오류 창이 뜰 수 있어서).
// - 앱이 열리지 않아도 코드는 화면에 글자로 남는다(직접 입력, 지우 [REVIEW-315] 권고).
// - 카카오톡 밖(사파리·크롬)은 지금처럼 유니버설 링크·앱 링크·스마트 앱 배너를 쓴다.
(function () {
  // 스킴(ieumonetap://j?c=)을 아는 앱(1.1.0)이 App Store와 Google Play에 모두 나간 뒤 true로 바꾼다.
  // 그 전에는 지금 동작 그대로다(아이폰 카카오톡은 사파리로 열기, 안드로이드는 버튼 없음).
  // 바꾸기 전 실기기 시험: 주소 끝에 #app 을 붙이면 그 화면에서만 켜진다(서버로 가지 않음).
  var SCHEME_ON = false;
  var PLAY = "https://play.google.com/store/apps/details?id=studio.ieum.onetap";

  window.ieumOpenApp = function (code) {
    var ua = navigator.userAgent;
    if (!/^[0-9]{6}$/.test(code || "") || !/KAKAOTALK/i.test(ua)) return;
    var ios = /iPhone|iPad|iPod/.test(ua);
    var android = /Android/i.test(ua);
    var on = SCHEME_ON || location.hash === "#app";
    var row = document.getElementById("open-row");
    var open = document.getElementById("open");
    var outside = "kakaotalk://web/openExternal?url=" + encodeURIComponent("https://ieum-studio.github.io/j/?c=" + code);
    if (!row || !open) return;

    if (on && ios) {
      open.href = "ieumonetap://j?c=" + code;
      // 앱이 없을 때를 위해 사파리로 열기를 함께 둔다(사파리에서는 스마트 앱 배너로 받기·열기)
      var alt = document.getElementById("outside");
      if (alt) {
        alt.href = outside;
        document.getElementById("outside-row").hidden = false;
      }
    } else if (on && android) {
      // package를 넣어 다른 앱이 가로채지 못하게 하고, 앱이 없거나 스킴을 모르는 판(1.0)이면 Google Play로 간다(오류 화면 없음)
      open.href = "intent://j?c=" + code + "#Intent;scheme=ieumonetap;package=studio.ieum.onetap;S.browser_fallback_url=" +
        encodeURIComponent(PLAY) + ";end";
    } else if (ios) {
      open.href = outside;
    } else {
      return;
    }
    row.hidden = false;

    if (on) {
      open.addEventListener("click", function () {
        // 1.5초 뒤에도 이 화면이 보이면 앱이 열리지 않은 것으로 보고 직접 입력 안내를 띄운다
        setTimeout(function () {
          var hint = document.getElementById("open-hint");
          if (hint && !document.hidden) hint.hidden = false;
        }, 1500);
      });
    }
  };
})();
