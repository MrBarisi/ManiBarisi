(function () {
  var $ = function (id) { return document.getElementById(id); };
  var fa = function (n) { return Number(n).toLocaleString("fa-IR"); };

  /* ---------- صفحه‌ها (مسیریابی با #) ---------- */
  var pages = ["profile", "courses", "university", "checklist", "ai"];
  var links = document.querySelectorAll("#nav a");

  function route() {
    var h = location.hash.slice(1);
    if (pages.indexOf(h) < 0) h = "profile";
    pages.forEach(function (p) { $("page-" + p).hidden = p !== h; });
    links.forEach(function (a) {
      if (a.dataset.p === h) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var active = document.querySelector("#nav a[aria-current]");
    if (active && active.scrollIntoView) active.scrollIntoView({ inline: "center", block: "nearest" });
    document.title = $("page-" + h).dataset.title + " | رواق";
    scrollTo(0, 0);
  }
  addEventListener("hashchange", route);
  route();

  /* ---------- پروفایل: شمارندهٔ اهداف ---------- */
  var goals = document.querySelectorAll("#goals input");
  function countGoals() {
    var done = 0;
    goals.forEach(function (g) { if (g.checked) done++; });
    $("goalCount").textContent = fa(done) + " از " + fa(goals.length);
  }
  goals.forEach(function (g) { g.addEventListener("change", countGoals); });
  countGoals();

  /* ---------- AI: انتخاب مهارت ---------- */
  var SKILLS = ["برنامه‌نویسی", "زبان انگلیسی", "مدیریت زمان", "مهارت‌های ارتباطی", "ایمیل‌نویسی حرفه‌ای", "آمادگی مصاحبه"];
  $("skills").innerHTML = SKILLS.map(function (s, i) {
    return '<label class="skill"><input type="radio" name="skill" value="' + s + '"' + (i === 0 ? " checked" : "") + "><span>" + s + "</span></label>";
  }).join("");

  var dlg = $("startDlg"), msgs = $("msgs"), ctx = { skill: "", notes: "" };

  function add(text, cls) {
    var d = document.createElement("div");
    d.className = "m " + cls;
    d.textContent = text;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return d;
  }
  function closeDlg() { dlg.close(); }

  $("startBtn").addEventListener("click", function () { dlg.showModal(); });
  $("dlgClose").addEventListener("click", closeDlg);
  $("dlgCancel").addEventListener("click", closeDlg);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeDlg(); });

  $("dlgForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var chosen = document.querySelector('input[name="skill"]:checked');
    ctx.skill = chosen ? chosen.value : "";
    ctx.notes = $("notes").value.trim();
    $("ctx").textContent = "مهارت: " + ctx.skill;
    add("شروع گفتگو برای «" + ctx.skill + "»" + (ctx.notes ? "\nنکات: " + ctx.notes : ""), "user");
    add("آماده‌ام. اولین سؤالت دربارهٔ «" + ctx.skill + "» چیست؟", "bot");
    closeDlg();
    $("chatInput").focus();
  });

  /* ---------- AI: گفتگو ----------
     فعلاً پاسخ آزمایشی است. برای وصل‌کردن به هوش مصنوعی واقعی،
     فقط همین تابع را عوض کن: باید یک Promise برگرداند که متن پاسخ است.
     (کلید API را هرگز داخل این فایل نگذار؛ از یک سرور واسط استفاده کن.) */
  function askAI(message, context) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        resolve("این نسخهٔ آزمایشی است و هنوز به هوش مصنوعی وصل نشده.\nپیام تو: «" + message + "»");
      }, 700);
    });
  }

  $("chatForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var input = $("chatInput"), text = input.value.trim();
    if (!text) return;
    input.value = "";
    add(text, "user");
    var wait = add("در حال نوشتن...", "bot typing");
    askAI(text, ctx).then(function (reply) {
      wait.className = "m bot"; wait.textContent = reply; msgs.scrollTop = msgs.scrollHeight;
    }).catch(function () {
      wait.className = "m bot"; wait.textContent = "پاسخی دریافت نشد. دوباره امتحان کن.";
    });
  });
})();
