import { loadState, saveState, updateState, resetState } from "./utils/store.js?v=13";

const app = document.querySelector("#app");
const modalRoot = document.querySelector("#modal-root");
let state = loadState();
let route = normalizeRoute(location.hash);

const studentId = "SE170001";
const fsoftBUs = ["BU Java Enterprise", "BU React/Frontend", "BU Mobile (iOS/Android)", "BU Banking & Finance", "BU AI/Data", "BU DevOps & Cloud", "BU QA/Testing", "BU .NET"];
const studentMenu = [
  ["dashboard", "Tổng quan OJT", "space_dashboard"], ["eligibility", "Điều kiện OJT", "fact_check"],
  ["profile", "Hồ sơ cá nhân", "badge"], ["cvs", "CV của tôi", "description"],
  ["tracks", "Track theo ngành", "route"], ["companies", "Doanh nghiệp đề xuất", "business"],
  ["jobs", "Vị trí OJT", "work"], ["application", "Đăng ký của tôi", "assignment"],
  ["interview", "Lịch phỏng vấn", "event"], ["placement", "Placement của tôi", "verified"],
  ["reports", "Báo cáo OJT", "summarize"],
];
const employerMenu = [
  ["dashboard", "Tổng quan", "space_dashboard"], ["company-profile", "Hồ sơ công ty", "business"],
  ["participation", "Tham gia kỳ OJT", "handshake"], ["quota", "Quản lý quota", "speed"],
  ["create-position", "Tạo vị trí OJT", "add_box"], ["positions", "Vị trí đã đăng", "work"],
  ["candidates", "Hồ sơ ứng viên", "groups"], ["interviews", "Lịch phỏng vấn", "event"],
  ["accepted-students", "Sinh viên đã nhận", "school"], ["evaluations", "Đánh giá sinh viên", "rate_review"],
];
const adminMenu = [
  ["dashboard", "Dashboard", "space_dashboard"], ["semesters", "Quản lý học kỳ", "calendar_month"],
  ["import-students", "Import sinh viên", "upload_file"], ["students", "Danh sách sinh viên OJT", "school"],
  ["major-rules", "Quy tắc phân ngành", "account_tree"], ["companies", "Doanh nghiệp đối tác", "business"],
  ["company-approval", "Duyệt doanh nghiệp", "approval"], ["quota-approval", "Duyệt quota", "speed"],
  ["position-approval", "Duyệt vị trí OJT", "work_history"], ["registration-period", "Thời gian đăng ký", "timer"],
  ["registration-monitoring", "Theo dõi đăng ký", "manage_search"], ["matching", "Matching placement", "hub"],
  ["ojt-tracking", "Theo dõi phỏng vấn / OJT", "timeline"], ["reports-history", "Báo cáo & lịch sử", "analytics"],
];

window.addEventListener("hashchange", () => { route = normalizeRoute(location.hash); render(); });
document.addEventListener("click", handleClick);
document.addEventListener("submit", handleSubmit);
document.addEventListener("input", handleInput);
document.addEventListener("change", handleInput);

render();

function normalizeRoute(hash) {
  const path = (hash || "#/").replace(/^#/, "") || "/";
  return path.startsWith("/") ? path : `/${path}`;
}

function go(path) {
  route = path;
  if (location.hash !== `#${path}`) history.pushState(null, "", `#${path}`);
  render();
}
function icon(name) { return `<span class="material-symbols-outlined">${name}</span>`; }
function statusClass(status = "") {
  if (/Đã duyệt|Accepted|Đủ điều kiện|Đã tham gia|Đã gửi|Đã import|Đạt/i.test(status)) return "green";
  if (/Chờ|Đang|Mới nộp|Cần nhắc|Cần bổ sung|Cần chỉnh sửa|Sắp/i.test(status)) return "orange";
  if (/Từ chối|Rejected|Lỗi|Bị từ chối/i.test(status)) return "red";
  if (/Shortlist|Phỏng vấn|Đã xem/i.test(status)) return status === "Shortlist" ? "purple" : "blue";
  return "gray";
}
function badge(status) { return `<span class="status ${statusClass(status)}">${status}</span>`; }
function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = message; el.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
function modal(title, body, actions = "") {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-close-modal><section class="modal" onclick="event.stopPropagation()">
    <h2>${title}</h2><div style="margin:14px 0 18px">${body}</div>
    <div class="actions">${actions}<button class="btn ghost" data-close-modal>Đóng</button></div>
  </section></div>`;
}
function drawer(title, body) {
  modalRoot.innerHTML = `<aside class="drawer"><div class="page-title"><h2>${title}</h2><button class="btn ghost" data-close-modal>${icon("close")}</button></div>${body}</aside>`;
}
function closeModal() { modalRoot.innerHTML = ""; }
function query(key) { return sessionStorage.getItem(key) || ""; }
function setQuery(key, value) { sessionStorage.setItem(key, value); render(); }
function currentStudentApplication() {
  return state.app.studentApplicationId ? state.applications.find((a) => a.id === state.app.studentApplicationId) : null;
}
function getActiveSemester() { return state.semesters.find(s => s.status === "Active"); }
function approvedPositions() {
  const sem = getActiveSemester();
  return state.positions.filter(p => p.status === "Đã duyệt" && (!sem || !p.semesterId || p.semesterId === sem.id));
}
function money(n) { return Number(n || 0).toLocaleString("vi-VN"); }

function render() {
  state = loadState();
  if (route === "/") return renderPublic(landingPage());
  if (route === "/login") return renderPublic(loginPage(), true);
  if (route === "/register") return renderPublic(registerPage(), true);
  if (route.startsWith("/student")) return renderShell("student", studentMenu, "Sinh viên", "OJT Hub", "Cổng thông tin sinh viên", renderStudent());
  if (route.startsWith("/employer")) return renderShell("employer", employerMenu, "Doanh nghiệp", "OJT Hub", "Cổng thông tin doanh nghiệp", renderEmployer());
  if (route.startsWith("/admin")) return renderShell("admin", adminMenu, "Phòng QHDN", "FPT University", "Hệ thống OJT Hub", renderAdmin());
  go("/");
}

function renderPublic(content, noHeader = false) {
  app.innerHTML = `${noHeader ? "" : `<header class="public-header on-hero"><a class="brand" href="#/"><img src="./ảnh/logo.png" alt="FPT University"><span><strong>OJT Hub</strong><small style="display:block;font-size:12px;color:#64748b">Đại học FPT</small></span></a><nav class="actions" style="gap:28px"><a href="#/">Trang chủ</a><a href="#viec-noi-bat">Vị trí OJT</a><a href="#quy-trinh">Quy trình</a><a href="#vai-tro">Vai trò</a><a href="#doi-tac">Đối tác</a><a href="#lien-he">Liên hệ</a><a class="btn primary" href="#/login">Đăng nhập</a></nav></header>`}${content}`;
}

function renderShell(role, menu, roleLabel, brand, subtitle, content) {
  const active = route.split("/")[2] || "dashboard";
  app.innerHTML = `<div class="app-shell">
    <aside class="sidebar ${role}">
      <a class="brand" href="#/${role}/dashboard" style="color:#fff"><img src="./ảnh/logo.png" alt="Logo" style="height: 36px; width: auto; object-fit: contain; background: #fff; padding: 3px 6px; border-radius: 6px;"><span>${brand}</span></a>
      <div class="side-subtitle">${subtitle}</div>
      <nav class="nav-list">${menu.map(([id, label, ico]) => `<a class="nav-item ${isActive(role, id, active) ? "active" : ""}" href="#/${role}/${id}">${icon(ico)}<span>${label}</span></a>`).join("")}</nav>
      <div class="side-footer"><div>FPT University</div><div>Support Center</div><a href="#/login">Đăng xuất</a></div>
    </aside>
    <main class="main">
      <header class="topbar"><div><strong>Kỳ đang mở: ${state.app.activeSemester}</strong><div class="muted">Chỉ hiển thị dữ liệu kỳ active</div></div><div class="actions"><a class="btn ghost" href="#/">${icon("home")}Trang Landing</a><span class="badge">${roleLabel}</span><button class="btn ghost" data-action="reset-state">${icon("restart_alt")}Reset demo</button></div></header>
      <section class="content">${content}</section>
    </main>
  </div>`;
}
function isActive(role, id, active) {
  if (id === "tracks" && route.startsWith("/student/tracks")) return true;
  if (id === "jobs" && route.startsWith("/student/jobs")) return true;
  if (id === "positions" && route.startsWith("/employer/positions")) return true;
  if (id === "candidates" && route.startsWith("/employer/candidates")) return true;
  if (id === "import-students" && route === "/admin/import-validation") return true;
  if (id === "students" && route.startsWith("/admin/students/")) return true;
  if (id === "semesters" && route.startsWith("/admin/semesters/")) return true;
  return id === active;
}

function landingPage() {
  const stats = [
    ["school", "496", "Sinh viên đủ điều kiện", "orange"],
    ["business", "42", "Doanh nghiệp đối tác", "blue"],
    ["work_history", "85", "Vị trí OJT đã duyệt", "green"],
    ["assignment", "320", "Hồ sơ đăng ký", "blue"],
    ["verified", "70%", "Placement rate", "green"],
    ["calendar_month", "1", "Kỳ OJT active", "orange"],
  ];
  const values = [
    ["hub", "Điều phối quy trình OJT tập trung", "Tất cả dữ liệu kỳ OJT, hồ sơ, vị trí, đăng ký và placement được quản lý trên một cổng duy nhất.", "blue"],
    ["handshake", "Kết nối sinh viên và doanh nghiệp", "Sinh viên nhìn thấy vị trí đã được duyệt, doanh nghiệp chỉ review hồ sơ ứng viên đã apply.", "orange"],
    ["approval", "Duyệt quota và vị trí minh bạch", "Phòng QHDN kiểm soát quota, trạng thái vị trí và lịch mở cổng đăng ký theo từng kỳ.", "green"],
    ["analytics", "Theo dõi placement và báo cáo toàn kỳ", "Dashboard hỗ trợ theo dõi phỏng vấn, kết quả tuyển chọn, báo cáo OJT và lịch sử kỳ.", "blue"],
  ];
  const steps = [
    ["Import sinh viên đủ điều kiện", "Phòng QHDN đưa danh sách sinh viên đủ điều kiện vào kỳ active."],
    ["Doanh nghiệp tham gia kỳ OJT", "Đối tác cập nhật hồ sơ và đăng ký tham gia Summer 2026."],
    ["Admin duyệt quota và vị trí", "Quota, vị trí OJT được duyệt trước khi sinh viên nhìn thấy."],
    ["Sinh viên đăng ký vị trí phù hợp", "Mỗi sinh viên chỉ có một đăng ký active trong cùng đợt."],
    ["Doanh nghiệp phỏng vấn / tuyển chọn", "Doanh nghiệp review hồ sơ, shortlist, phỏng vấn, accept hoặc reject."],
    ["Placement và báo cáo OJT", "Admin điều phối matching, sinh viên theo dõi placement và nộp báo cáo."],
  ];
  const roles = [
    ["student-role", "school", "Sinh viên", ["Kiểm tra điều kiện OJT", "Upload CV", "Xem track theo ngành", "Đăng ký vị trí", "Theo dõi placement", "Nộp báo cáo OJT"], "#/student/dashboard"],
    ["employer-role", "business_center", "Doanh nghiệp", ["Cập nhật hồ sơ công ty", "Đăng ký tham gia kỳ OJT", "Quản lý quota", "Tạo vị trí OJT", "Xem hồ sơ ứng viên", "Phỏng vấn và đánh giá sinh viên"], "#/employer/dashboard"],
    ["admin-role", "admin_panel_settings", "Phòng QHDN / Admin", ["Quản lý học kỳ OJT", "Import sinh viên đủ điều kiện", "Duyệt doanh nghiệp", "Duyệt quota và vị trí", "Matching placement", "Báo cáo và lịch sử"], "#/admin/dashboard"],
  ];
  const features = [
    ["calendar_month", "Quản lý học kỳ OJT", "Mở, theo dõi và lưu lịch sử các kỳ OJT."],
    ["speed", "Duyệt quota doanh nghiệp", "Kiểm soát requested quota, approved quota và filled quota."],
    ["work_history", "Duyệt vị trí OJT", "Chỉ vị trí đã duyệt mới hiển thị cho sinh viên."],
    ["manage_search", "Theo dõi đăng ký sinh viên", "Search, filter và nhắc nhở theo trạng thái hồ sơ."],
    ["hub", "Matching placement", "Hỗ trợ sinh viên chưa đăng ký, bị từ chối hoặc cần điều phối lại."],
    ["event", "Quản lý phỏng vấn", "Theo dõi lịch, kết quả và trạng thái tuyển chọn."],
    ["summarize", "Báo cáo OJT", "Quản lý mốc nộp báo cáo và đánh giá doanh nghiệp."],
    ["history", "Dữ liệu lịch sử", "Tổng hợp số liệu theo kỳ, ngành và doanh nghiệp."],
  ];
  const partners = [
    ["FPT Software", "Phát triển phần mềm", "SE, AI, IA"],
    ["Enosta", "Software Product", "SE"],
    ["OpenWeb", "Web Technology", "SE"],
    ["FPT AI Center", "AI / Data", "AI"],
    ["JW Marriott", "Hospitality", "Hospitality"],
    ["FPT Retail", "Business / Marketing", "Business"],
  ];
  const featuredJobs = [
    ["FPT", "Thực tập sinh Java Backend", "FPT Software", "Full-time", "Đà Nẵng", "Hot"],
    ["ENO", "Frontend React Intern", "Enosta", "Full-time", "6M - 9M", "Hot"],
    ["AI", "AI Engineer Intern", "FPT Quy Nhơn AI Center", "Hybrid", "Quy Nhơn", "Hot"],
    ["JWM", "Front Office Trainee", "JW Marriott", "Full-time", "Thỏa thuận", "Hot"],
    ["OW", "Full-stack Intern", "OpenWeb", "Remote", "TP.HCM", "Mới"],
    ["FRT", "Marketing Intern", "FPT Retail", "Full-time", "1M - 2M", "Hot"],
    ["KMS", "QA Tester Intern", "KMS Technology", "Hybrid", "Thỏa thuận", "Mới"],
    ["FPT", "Cán bộ Tuyển sinh OJT", "Khối Giáo dục FPT", "Full-time", "Thỏa thuận", "Hot"],
  ];
  return `<main class="landing-page">
  <section class="hero" id="trang-chu">
    <img src="./ảnh/main.png" class="main-hero-banner" alt="OJT Hub Đại học FPT">
  </section>

  <section class="landing-section soft" id="viec-noi-bat">
    <div class="landing-container">
      <div class="section-title-row"><h2>Vị trí OJT nổi bật</h2><a class="view-all" href="#/student/jobs">Xem tất cả ${icon("arrow_forward")}</a></div>
      <div class="landing-grid cols-4">${featuredJobs.map(([logo, titleText, company, type, pay, hot]) => `<article class="landing-card job-card"><div><div class="job-card-top"><span class="mini-logo">${logo}</span><span class="hot-badge">${hot}</span></div><h3>${titleText}</h3><p class="job-meta">${icon("business")} ${company}</p></div><div class="job-card-footer"><span class="work-type">${type}</span><span class="salary">${icon("payments")} ${pay}</span></div></article>`).join("")}</div>
    </div>
  </section>

  <section class="landing-section white">
    <div class="landing-container landing-grid cols-6">${stats.map(([ico, num, label, color]) => `<article class="landing-card stats-card"><div class="landing-icon ${color}">${icon(ico)}</div><strong>${num}</strong><span>${label}</span></article>`).join("")}</div>
  </section>

  <section class="landing-section soft" id="gia-tri">
    <div class="landing-container">
      <div class="section-heading center"><span class="section-kicker">${icon("psychology")} OJT Hub giải quyết điều gì?</span><h2>Một cổng điều phối thống nhất cho học kỳ doanh nghiệp</h2><p>OJT Hub giúp giảm thao tác thủ công, tăng tính minh bạch và cho phép nhà trường theo dõi toàn bộ vòng đời OJT theo dữ liệu tập trung.</p></div>
      <div class="landing-grid cols-4">${values.map(([ico, titleText, desc, color]) => `<article class="landing-card"><div class="landing-icon ${color}">${icon(ico)}</div><h3>${titleText}</h3><p>${desc}</p></article>`).join("")}</div>
    </div>
  </section>

  <section class="landing-section white" id="quy-trinh">
    <div class="landing-container">
      <div class="section-heading"><span class="section-kicker">${icon("timeline")} Quy trình OJT</span><h2>Từ import sinh viên đến placement và báo cáo cuối kỳ</h2><p>Luồng nghiệp vụ được chuẩn hoá theo kỳ active, đảm bảo sinh viên, doanh nghiệp và Phòng QHDN cùng nhìn một trạng thái.</p></div>
      <div class="process">${steps.map(([name, desc], i) => `<article class="process-step"><div class="step-number">${i + 1}</div><h3>${name}</h3><p>${desc}</p></article>`).join("")}</div>
    </div>
  </section>

  <section class="landing-section soft" id="vai-tro">
    <div class="landing-container">
      <div class="section-heading center"><span class="section-kicker">${icon("groups")} Vai trò trong hệ thống</span><h2>Thiết kế riêng cho ba nhóm người dùng OJT</h2></div>
      <div class="landing-grid cols-3">${roles.map(([cls, ico, name, items, href], i) => `<article class="landing-card role-card ${cls}"><div class="landing-icon ${i === 0 ? "orange" : i === 1 ? "blue" : "green"}">${icon(ico)}</div><h3>${name}</h3><ul>${items.map(item => `<li>${item}</li>`).join("")}</ul><br><a class="btn ${i === 0 ? "primary" : i === 1 ? "blue" : "green"}" href="${href}">Xem dashboard</a></article>`).join("")}</div>
    </div>
  </section>

  <section class="landing-section white" id="tinh-nang">
    <div class="landing-container">
      <div class="section-heading"><span class="section-kicker">${icon("auto_awesome")} Tính năng nổi bật</span><h2>Đủ sâu cho nghiệp vụ cấp trường, đủ rõ để demo capstone</h2></div>
      <div class="landing-grid cols-4">${features.map(([ico, titleText, desc], i) => `<article class="landing-card"><div class="landing-icon ${i % 3 === 0 ? "orange" : i % 3 === 1 ? "blue" : "green"}">${icon(ico)}</div><h3>${titleText}</h3><p>${desc}</p></article>`).join("")}</div>
    </div>
  </section>

  <section class="landing-section soft" id="doi-tac">
    <div class="landing-container">
      <div class="section-title-row"><h2>Nhà tài trợ & Đối tác</h2><a class="view-all" href="#/admin/companies">Xem đối tác ${icon("arrow_forward")}</a></div>
      <div class="sponsor-board">
        <div class="sponsor-tier"><h3>Đơn vị tổ chức</h3><div class="sponsor-row"><div class="sponsor-chip featured"><img src="./ảnh/logo.png" alt="FPT University"></div></div></div>
        <div class="sponsor-tier"><h3>Đối tác chiến lược</h3><div class="sponsor-row"><div class="sponsor-chip">FPT Software</div><div class="sponsor-chip">FPT AI Center</div><div class="sponsor-chip">FPT Retail</div></div></div>
        <div class="sponsor-tier"><h3>Doanh nghiệp tham gia OJT</h3><div class="sponsor-row">${["Enosta", "OpenWeb", "JW Marriott", "KMS Technology", "Saigon Technology", "TPBank", "Riikai Technology", "UCTalent", "Sheraton Grand", "TopCV", "FSE", "Backer", "DX82", "Onset", "Hilton Đà Nẵng", "DO Agency", "HV Education", "NG Global", "BPO Media", "FPT Software"].map(name => `<div class="sponsor-chip">${name}</div>`).join("")}</div></div>
      </div>
    </div>
  </section>

  <section class="landing-section white" id="preview">
    <div class="landing-container">
      <div class="section-heading"><span class="section-kicker">${icon("dashboard")} Preview giao diện hệ thống</span><h2>Ba workspace riêng cho sinh viên, doanh nghiệp và Phòng QHDN</h2></div>
      <div class="landing-grid cols-3">
        <article class="landing-card preview-card"><img src="./student-dashboard/screen.png" alt="Student Dashboard"><h3>Student Dashboard</h3><p>Theo dõi điều kiện, CV, vị trí phù hợp, đăng ký và placement.</p><a class="btn primary" href="#/student/dashboard">Xem chi tiết</a></article>
        <article class="landing-card preview-card"><img src="./employer-dashboard/screen.png" alt="Employer Dashboard"><h3>Employer Dashboard</h3><p>Quản lý quota, vị trí, ứng viên, lịch phỏng vấn và đánh giá.</p><a class="btn blue" href="#/employer/dashboard">Xem chi tiết</a></article>
        <article class="landing-card preview-card"><img src="./admin-dashboard/screen.png" alt="Admin Dashboard"><h3>Admin Dashboard</h3><p>Điều phối kỳ OJT, duyệt dữ liệu, matching placement và báo cáo.</p><a class="btn green" href="#/admin/dashboard">Xem chi tiết</a></article>
      </div>
    </div>
  </section>

  <section class="landing-section soft">
    <div class="landing-container benefit-panel">
      <div class="landing-grid cols-2">
        <div><span class="section-kicker" style="background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.18);color:#fff">${icon("account_balance")} Lợi ích cho nhà trường</span><h2>Chuẩn hoá vận hành OJT ở cấp trường</h2><p>OJT Hub giúp Phòng Quan hệ Doanh nghiệp theo dõi dữ liệu tập trung, giảm trao đổi thủ công và tăng khả năng kiểm soát chất lượng placement.</p><ul><li>Chuẩn hoá quy trình OJT</li><li>Giảm thao tác thủ công</li><li>Theo dõi dữ liệu tập trung</li><li>Nâng cao hiệu quả kết nối doanh nghiệp</li><li>Hỗ trợ placement minh bạch</li></ul></div>
        <div class="analytics-card"><h3>OJT Analytics</h3>${["Sinh viên đủ điều kiện 496", "Hồ sơ đăng ký 320", "Placement dự kiến 81%", "Doanh nghiệp active 42"].map((x, i) => `<p>${x}</p><div class="quota-meter"><span style="width:${[92, 68, 81, 74][i]}%"></span></div>`).join("")}</div>
      </div>
    </div>
  </section>

  <section class="landing-section white">
    <div class="landing-container final-cta"><div><h2>Sẵn sàng triển khai OJT Hub cho kỳ Summer 2026?</h2><p>Khởi động demo và khám phá toàn bộ quy trình OJT dành cho Sinh viên, Doanh nghiệp và Phòng QHDN.</p></div><div class="actions"><a class="btn primary" href="#/login">Bắt đầu demo</a><a class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.28)" href="#/login">Đăng nhập hệ thống</a></div></div>
  </section>

  <footer class="footer" id="lien-he">
    <div class="footer-grid">
      <div><a class="brand" href="#/" style="color:#fff"><img src="./ảnh/logo.png" alt="Logo" style="height: 36px; width: auto; object-fit: contain; background: #fff; padding: 3px 6px; border-radius: 6px;"><span>OJT Hub</span></a><p>Nền tảng điều phối học kỳ doanh nghiệp OJT của Đại học FPT.</p></div>
      <div><h4>Điều hướng</h4><a href="#/">Trang chủ</a><a href="#quy-trinh">Quy trình OJT</a><a href="#vai-tro">Vai trò hệ thống</a><a href="#tinh-nang">Tính năng</a><a href="#doi-tac">Doanh nghiệp đối tác</a></div>
      <div><h4>Hệ thống</h4><a href="#/student/dashboard">Sinh viên</a><a href="#/employer/dashboard">Doanh nghiệp</a><a href="#/admin/dashboard">Phòng QHDN</a><a href="#/login">Đăng nhập</a><a href="#/login">Demo hệ thống</a></div>
      <div><h4>Liên hệ</h4><p>Đại học FPT</p><p>Phòng Quan hệ Doanh nghiệp</p><p>Email: qhdn@fpt.edu.vn</p><p>Hotline: 024 7300 1866</p></div>
    </div>
    <div class="footer-bottom"><span>© 2026 OJT Hub - Đại học FPT. All rights reserved.</span><div class="footer-links"><a href="#">Privacy Policy</a><a href="#">Terms of Use</a><a href="#">Contact Support</a></div></div>
  </footer>
  </main>`;
}
function loginPage() {
  const roles = [
    { id: "student", icon: "school", label: "Sinh viên", email: "student@fpt.edu.vn", href: "#/student/dashboard" },
    { id: "employer", icon: "business_center", label: "Doanh nghiệp", email: "hr@techcorp.vn", href: "#/employer/dashboard" },
    { id: "admin", icon: "admin_panel_settings", label: "Admin", email: "admin@fpt.edu.vn", href: "#/admin/dashboard" },
  ];
  const selectedRole = sessionStorage.getItem("loginRole") || "employer";
  const selected = roles.find(r => r.id === selectedRole);
  return `<main class="login-split">
    <!-- LEFT HERO -->
    <div class="login-hero">
      <div class="login-hero-banner">ACTIVE: ${state.app.activeSemester.toUpperCase()}</div>
      <div class="login-hero-body">
        <a href="#/" class="login-hero-brand">
          <span class="brand-mark">OJT</span>
          <div><strong>OJT Hub</strong><small>University Marketplace</small></div>
        </a>
      </div>
      <div class="login-hero-footer">
        <p>"Bridging the gap between academic rigor and professional energy."</p>
        <div class="login-trust-badge">${icon("verified_user")}<span><strong>Trusted Platform</strong><small>Connecting students and industry leaders.</small></span></div>
      </div>
    </div>

    <!-- RIGHT FORM -->
    <div class="login-form-panel">
      <div class="login-form-inner">
        <h1 class="login-heading">Welcome back</h1>
        <p class="login-sub">Select your role to continue.</p>

        <div class="login-role-list">
          ${roles.map(r => `
            <button class="login-role-item ${r.id === selectedRole ? "selected" : ""}" data-action="select-login-role" data-role="${r.id}" data-href="${r.href}">
              <span class="login-role-icon ${r.id}">${icon(r.icon)}</span>
              <span class="login-role-info"><strong>${r.label}</strong><small>${r.email}</small></span>
              ${r.id === selectedRole ? `<span class="login-role-check">${icon("check_circle")}</span>` : ""}
            </button>
          `).join("")}
        </div>

        <div class="login-divider"><span>OR SIGN IN WITH</span></div>

        <div class="login-fields">
          <label class="login-field">
            ${icon("mail")}<input class="input" type="email" placeholder="Email" value="${selected?.email || ""}">
          </label>
          <label class="login-field">
            ${icon("lock")}<input class="input" type="password" placeholder="Password">
            <button class="login-eye" tabindex="-1" data-action="mock-toast" data-message="Toggle password visibility (mock).">${icon("visibility_off")}</button>
          </label>
        </div>

        <div class="login-options">
          <label class="login-remember"><input type="checkbox"> Remember me</label>
          <a href="#" class="login-forgot" data-action="mock-toast" data-message="Tính năng quên mật khẩu đang phát triển.">Forgot your password?</a>
        </div>

        <a class="btn primary login-btn" href="${selected?.href || "#/student/dashboard"}">Sign in to Hub</a>

        <p class="login-register-hint">Don't have an account? <a href="#/register" class="login-request">Request access</a></p>

        <div class="login-footer-links">
          <a href="#">Privacy Policy</a><a href="#">Terms of Service</a><a href="#">Help Center</a>
        </div>
      </div>
    </div>
  </main>`;
}

function registerPage() {
  return `<main class="login-page"><section class="login-panel" style="max-width:640px;width:100%">
    <a class="brand" href="#/"><img src="./ảnh/logo.png" alt="Logo" style="height: 36px; width: auto; object-fit: contain; background: #fff; padding: 3px 6px; border-radius: 6px;"><span>OJT Hub</span></a>
    <h1 style="margin-top:22px">Đăng ký doanh nghiệp</h1>
    <p class="muted">Tạo tài khoản doanh nghiệp để tham gia chương trình OJT tại FPT University.</p>
    <form data-form="register-company" style="margin-top:24px">
      <div class="form-grid">
        <label class="field"><span>Tên công ty *</span><input class="input" name="name" required placeholder="VD: FPT Software"></label>
        <label class="field"><span>Ngành nghề *</span><select class="select" name="industry" required>
          <option value="">Chọn ngành</option><option>Phát triển phần mềm</option><option>AI/Data</option><option>Web Technology</option><option>Retail/Business</option><option>Hospitality</option><option>Digital Marketing</option><option>Khác</option>
        </select></label>
        <label class="field"><span>Website</span><input class="input" name="website" type="url" placeholder="https://"></label>
        <label class="field"><span>Địa chỉ *</span><input class="input" name="address" required placeholder="VD: Đà Nẵng"></label>
        <label class="field"><span>Người liên hệ *</span><input class="input" name="contactPerson" required placeholder="Họ và tên"></label>
        <label class="field"><span>Email liên hệ *</span><input class="input" name="contact" type="email" required placeholder="hr@company.com"></label>
      </div>
      <label class="field" style="margin-top:12px"><span>Mô tả công ty</span><textarea name="description" rows="3" placeholder="Giới thiệu ngắn về công ty và môi trường thực tập..."></textarea></label>
      <label class="field" style="margin-top:12px"><span>Logo công ty</span><input class="input" name="logo" type="file" accept="image/*"></label>
      <div class="actions" style="margin-top:24px;justify-content:space-between">
        <a class="btn ghost" href="#/login">&larr; Quay lại đăng nhập</a>
        <button type="submit" class="btn primary">Đăng ký doanh nghiệp</button>
      </div>
    </form>
  </section></main>`;
}

function title(text, desc = "", actions = "") {
  return `<div class="page-title"><div><h1>${text}</h1>${desc ? `<p>${desc}</p>` : ""}</div><div class="actions">${actions}</div></div>`;
}
function kpis(items) {
  return `<div class="grid cols-${Math.min(items.length, 4)}">${items.map((x) => `<div class="card kpi"><span>${x.label}</span><strong>${x.value}</strong><p class="muted">${x.note || ""}</p></div>`).join("")}</div>`;
}
function cards(items) {
  return `<div class="grid cols-3">${items.map((x) => `<article class="card">
    ${x.image ? `<img src="${x.image}" alt="${x.title} Logo" style="height: 48px; max-width: 140px; object-fit: contain; margin-bottom: 16px; border-radius: 4px;" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(x.title)}&background=f1f5f9&color=475569'">` : ""}
    <div class="page-title" style="margin-bottom: 12px;"><h3>${x.title}</h3>${x.status ? badge(x.status) : ""}</div>${x.body}<div class="actions">${x.actions || ""}</div></article>`).join("")}</div>`;
}
function table(headers, rows) {
  return `<div class="table-wrap"><table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
}

function renderStudent() {
  const parts = route.split("/");
  const page = parts[2] || "dashboard";
  if (page === "dashboard") return studentDashboard();
  if (page === "eligibility") return studentEligibility();
  if (page === "profile") return studentProfile();
  if (page === "cvs") return studentCVs();
  if (page === "tracks") return studentTracks(parts[3]);
  if (page === "companies") return studentCompanies();
  if (page === "jobs") return parts[3] ? studentJobDetail(parts[3]) : studentJobs();
  if (page === "application") return studentApplication();
  if (page === "interview") return studentInterview();
  if (page === "placement") return studentPlacement();
  if (page === "reports") return studentReports();
  return studentDashboard();
}

function studentDashboard() {
  const appNow = currentStudentApplication();
  return `${title("Tổng quan OJT", "Theo dõi lộ trình kỳ Summer 2026 của Nguyễn Minh Anh.", `<a class="btn primary" href="#/student/jobs">${icon("work")}Vị trí OJT</a>`)}
  ${kpis([{ label: "Trạng thái đăng ký", value: appNow ? appNow.status : "Chưa có", note: appNow?.positionTitle || "Bạn có thể xem vị trí phù hợp" }, { label: "CV mặc định", value: state.cvs.find(c => c.default)?.type || "PDF", note: state.cvs.find(c => c.default)?.name || "" }, { label: "Vị trí đã duyệt", value: approvedPositions().length, note: "Chỉ hiện với sinh viên" }])}
  <div class="grid cols-2" style="margin-top:16px">
    <section class="card"><h3>Tiến độ OJT</h3><div class="timeline">${["Đủ điều kiện", "Hoàn thiện CV", "Đăng ký", "Phỏng vấn", "Placement", "Báo cáo"].map((s, i) => `<div class="step ${i < 4 ? "done" : ""}">${s}</div>`).join("")}</div></section>
    <section class="card" style="border: 2px solid var(--fpt-orange);">
      <h3 style="color: var(--fpt-orange); display:flex; align-items:center; gap:8px;">${icon("auto_awesome")} AI Gợi ý việc làm</h3>
      <p class="muted" style="margin-bottom: 12px;">Dựa trên kỹ năng (Java, Spring Boot) từ CV của bạn, AI đề xuất các vị trí sau:</p>
      ${approvedPositions().slice(0, 3).map((p, i) => `
        <div style="padding: 12px; background: #fffaf5; border-radius: 8px; margin-bottom: 8px; display:flex; justify-content:space-between; align-items:center;">
          <div><strong style="color:var(--navy)">${p.title}</strong><br><span class="muted">${p.company}</span></div>
          <span style="color:#10b981; font-weight:bold; background:#ecfdf5; padding:4px 8px; border-radius:12px; font-size:13px;">Match ${95 - i * 4}%</span>
        </div>
      `).join("")}
      <a class="btn ghost" href="#/student/jobs" style="width:100%; margin-top:8px;">Xem thêm vị trí phù hợp</a>
    </section>
  </div>`;
}
function studentEligibility() {
  return `${title("Điều kiện OJT", "Kiểm tra điều kiện tham gia học kỳ doanh nghiệp.")}
  ${cards([{ title: "Tín chỉ và học phần", status: "Đủ điều kiện", body: "<p>Đã hoàn thành các học phần tiên quyết theo ngành SE Track.</p>" }, { title: "CV cá nhân", status: "Đã có CV", body: "<p>CV mặc định đã được chọn và sẵn sàng dùng khi đăng ký.</p>" }, { title: "Cam kết OJT", status: "Đủ điều kiện", body: "<p>Đã xác nhận quy định tham gia kỳ Summer 2026.</p>" }])}`;
}
function studentProfile() {
  const s = state.students.find(x => x.id === studentId);
  const tab = query("studentProfileTab") || "edit";
  const isComplete = studentProfileComplete(s);
  const missing = studentProfileMissing(s);
  const skills = Array.isArray(s.skills) ? s.skills : [];

  const requiredFields = ["name", "major", "academicYear", "email", "phone"];
  const filledCount = requiredFields.filter(k => !!s[k]).length + (skills.length > 0 ? 1 : 0);
  const totalRequired = requiredFields.length + 1;
  const pct = Math.round((filledCount / totalRequired) * 100);
  const barColor = pct === 100 ? "#10b981" : pct >= 60 ? "#f59e0b" : "#ef4444";

  const completenessBar = `
    <div style="margin-bottom:24px;padding:16px 20px;background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span style="font-weight:600;font-size:14px;color:var(--navy)">Độ hoàn thiện hồ sơ</span>
        <span style="font-weight:700;font-size:18px;color:${barColor}">${pct}%</span>
      </div>
      <div style="height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin-bottom:10px">
        <div style="height:100%;width:${pct}%;background:${barColor};border-radius:99px;transition:width .3s"></div>
      </div>
      ${isComplete
        ? `<div style="display:flex;align-items:center;gap:8px;font-size:13px;color:#166534"><span style="background:#dcfce7;border-radius:50%;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;font-size:11px">✓</span><strong>Hồ sơ đầy đủ</strong> — Bạn có thể ứng tuyển vị trí OJT.</div>`
        : `<div style="font-size:13px;color:#92400e"><strong>Còn thiếu:</strong> ${missing.join(" · ")} <a href="#/student/profile" style="margin-left:8px;color:var(--fpt-orange);font-weight:600;text-decoration:none">→ Hoàn thiện ngay</a></div>`
      }
    </div>`;

  const skillChips = skills.map(sk =>
    `<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 12px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:99px;font-size:13px;font-weight:500;color:#1d4ed8">
      ${sk}
      <button type="button" data-action="delete-skill" data-skill="${sk}" style="background:none;border:none;cursor:pointer;padding:0;color:#93c5fd;font-size:14px;line-height:1;display:inline-flex;align-items:center" title="Xóa kỹ năng">✕</button>
    </span>`
  ).join("");

  const editTab = `
    <form data-form="student-profile">
      ${completenessBar}
      <h3 style="margin:0 0 16px;color:var(--navy);font-size:17px;padding-bottom:12px;border-bottom:1px solid #e2e8f0">Thông tin cá nhân (F06.1 / F06.2)</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:28px">
        <label class="field"><span>Họ và tên *</span><input class="input" name="name" value="${s.name || ""}" required placeholder="Nguyễn Văn A"></label>
        <label class="field"><span>Mã sinh viên</span><input class="input" value="${s.id}" readonly style="background:#f1f5f9;cursor:not-allowed;color:#64748b"></label>
        <label class="field"><span>Chuyên ngành *</span><input class="input" name="major" value="${s.major || ""}" required placeholder="Kỹ thuật phần mềm"></label>
        <label class="field"><span>Năm học *</span><input class="input" name="academicYear" value="${s.academicYear || ""}" placeholder="VD: 2022-2026" required></label>
        <label class="field"><span>Email FPT *</span><input class="input" type="email" name="email" value="${s.email || ""}" required></label>
        <label class="field"><span>Số điện thoại *</span><input class="input" name="phone" value="${s.phone || ""}" required placeholder="0901 234 567"></label>
        <label class="field"><span>Cơ sở học tập</span><input class="input" value="${s.campus || ""}" readonly style="background:#f1f5f9;cursor:not-allowed;color:#64748b" title="Liên hệ Admin để thay đổi"></label>
        <label class="field"><span>Track chuyên sâu</span><input class="input" value="${s.track || ""}" readonly style="background:#f1f5f9;cursor:not-allowed;color:#64748b" title="Liên hệ Admin để thay đổi"></label>
      </div>

      <h3 style="margin:0 0 16px;color:var(--navy);font-size:17px;padding-bottom:12px;border-bottom:1px solid #e2e8f0">Kỹ năng (F06.4)</h3>
      <div style="margin-bottom:28px">
        <div style="display:flex;flex-wrap:wrap;gap:8px;min-height:36px;margin-bottom:12px">
          ${skillChips || `<span style="color:var(--muted);font-size:13px;align-self:center">Chưa có kỹ năng nào — hãy thêm ít nhất 1 kỹ năng để ứng tuyển.</span>`}
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <input class="input" id="skill-input" placeholder="VD: Java, React, Machine Learning, UI/UX..." style="flex:1;max-width:340px">
          <button type="button" class="btn primary" data-action="add-skill">${icon("add")} Thêm</button>
        </div>
        <p style="margin:8px 0 0;font-size:12px;color:var(--muted)">Gợi ý: Java · Python · React · SQL · Machine Learning · UI/UX · Marketing · Finance · Data Analysis</p>
      </div>

      <h3 style="margin:0 0 16px;color:var(--navy);font-size:17px;padding-bottom:12px;border-bottom:1px solid #e2e8f0">Liên kết chuyên nghiệp (F06.3)</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:28px">
        <label class="field"><span>${icon("person")} LinkedIn</span><input class="input" name="linkedin" value="${s.linkedin || ""}" placeholder="https://linkedin.com/in/your-name"></label>
        <label class="field"><span>${icon("code")} GitHub</span><input class="input" name="github" value="${s.github || ""}" placeholder="https://github.com/your-username"></label>
        <label class="field" style="grid-column:span 2"><span>${icon("language")} Portfolio / Website</span><input class="input" name="portfolio" value="${s.portfolio || ""}" placeholder="https://yourportfolio.com"></label>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:12px;padding-top:16px;border-top:1px solid #e2e8f0">
        <button type="button" class="btn ghost" data-action="mock-toast" data-message="Đã hủy thay đổi.">Hủy</button>
        <button type="submit" class="btn primary">${icon("save")} Lưu hồ sơ</button>
      </div>
    </form>`;

  const previewTab = `
    <div style="max-width:700px;margin:0 auto">
      <p style="font-size:13px;color:var(--muted);margin-bottom:16px;text-align:center">Đây là giao diện hồ sơ mà nhà tuyển dụng và Admin nhìn thấy.</p>
      <div style="background:linear-gradient(135deg,#002147 0%,#1e3a6e 100%);border-radius:20px 20px 0 0;padding:32px;display:flex;align-items:center;gap:24px;flex-wrap:wrap">
        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(s.name)}&size=90&background=f37021&color=fff&rounded=true&font-size=0.33&bold=true" style="width:90px;height:90px;border-radius:50%;border:4px solid rgba(255,255,255,0.25);flex-shrink:0">
        <div style="color:#fff;flex:1">
          <h2 style="margin:0 0 4px;font-size:24px">${s.name}</h2>
          <p style="margin:0 0 4px;opacity:0.8;font-size:14px">${s.id} · ${s.major || "—"}</p>
          <p style="margin:0;opacity:0.6;font-size:13px">${s.campus} · ${s.academicYear || "—"}</p>
        </div>
        <span style="background:${isComplete ? "#10b981" : "#f59e0b"};color:#fff;padding:6px 16px;border-radius:99px;font-size:13px;font-weight:600;align-self:flex-start">
          ${isComplete ? "✓ Hồ sơ đầy đủ" : "Chưa hoàn thiện"}
        </span>
      </div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 20px 20px;padding:28px">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:24px;padding-bottom:24px;border-bottom:1px solid #f1f5f9">
          ${[["Chuyên ngành", s.major], ["Năm học", s.academicYear], ["Email", s.email], ["Điện thoại", s.phone], ["Track", s.track], ["Cơ sở", s.campus]].map(([l, v]) =>
            `<div><p style="margin:0 0 2px;font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;font-weight:600">${l}</p><p style="margin:0;font-weight:600;color:var(--navy)">${v || `<span style="color:var(--muted);font-weight:400">Chưa cập nhật</span>`}</p></div>`
          ).join("")}
        </div>
        <div style="margin-bottom:20px;padding-bottom:20px;border-bottom:1px solid #f1f5f9">
          <p style="margin:0 0 10px;font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;font-weight:600">Kỹ năng</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            ${skills.length
              ? skills.map(sk => `<span style="padding:4px 12px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:99px;font-size:13px;color:#1d4ed8;font-weight:500">${sk}</span>`).join("")
              : `<span style="color:var(--muted);font-size:13px">Chưa cập nhật kỹ năng</span>`
            }
          </div>
        </div>
        <div>
          <p style="margin:0 0 10px;font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;font-weight:600">Liên kết</p>
          <div style="display:flex;gap:16px;flex-wrap:wrap">
            ${s.linkedin ? `<a href="${s.linkedin}" style="display:inline-flex;align-items:center;gap:6px;color:#0a66c2;font-weight:500;text-decoration:none;font-size:14px">${icon("person")} LinkedIn</a>` : ""}
            ${s.github ? `<a href="${s.github}" style="display:inline-flex;align-items:center;gap:6px;color:#333;font-weight:500;text-decoration:none;font-size:14px">${icon("code")} GitHub</a>` : ""}
            ${s.portfolio ? `<a href="${s.portfolio}" style="display:inline-flex;align-items:center;gap:6px;color:var(--fpt-blue);font-weight:500;text-decoration:none;font-size:14px">${icon("language")} Portfolio</a>` : ""}
            ${!s.linkedin && !s.github && !s.portfolio ? `<span style="color:var(--muted);font-size:13px">Chưa có liên kết chuyên nghiệp</span>` : ""}
          </div>
        </div>
      </div>
    </div>`;

  return `${title("Hồ sơ cá nhân", "Thông tin dùng cho doanh nghiệp và Phòng QHDN xem xét.", `<a class="btn primary" href="#/student/jobs">${icon("work")} Tìm vị trí OJT</a>`)}
  <div class="tabs" style="margin-bottom:20px">
    <button class="tab ${tab === "edit" ? "active" : ""}" data-tab="studentProfileTab" data-value="edit">${icon("edit")} Chỉnh sửa</button>
    <button class="tab ${tab === "preview" ? "active" : ""}" data-tab="studentProfileTab" data-value="preview">${icon("visibility")} Xem trước</button>
  </div>
  <section class="card">${tab === "edit" ? editTab : previewTab}</section>`;
}
function studentCVs() {
  const cvs = state.cvs;
  const typeTag = (type) => type === "PDF"
    ? `<span style="background:#fee2e2;color:#dc2626;padding:2px 8px;border-radius:5px;font-size:11px;font-weight:700;letter-spacing:.4px">PDF</span>`
    : `<span style="background:#dbeafe;color:#1d4ed8;padding:2px 8px;border-radius:5px;font-size:11px;font-weight:700;letter-spacing:.4px">DOCX</span>`;

  const cvRows = cvs.map((cv, i) => `
    <div style="display:flex;align-items:center;gap:16px;padding:16px 0;${i < cvs.length - 1 ? "border-bottom:1px solid #f1f5f9" : ""}">
      <div style="width:46px;height:46px;background:${cv.type === "PDF" ? "#fee2e2" : "#dbeafe"};border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:${cv.type === "PDF" ? "#dc2626" : "#1d4ed8"}">
        ${icon("description")}
      </div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;flex-wrap:wrap">
          <span style="font-weight:600;color:var(--navy);font-size:15px;word-break:break-word">${cv.name}</span>
          ${cv.default ? `<span style="background:#dcfce7;color:#166534;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:600;flex-shrink:0">✓ Mặc định</span>` : ""}
          ${cv.dataUrl ? `<span style="background:#fef3c7;color:#92400e;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:600;flex-shrink:0">Đã upload</span>` : ""}
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          ${typeTag(cv.type)}
          <span style="font-size:12px;color:var(--muted)">${cv.size || "—"}</span>
          <span style="font-size:12px;color:#cbd5e1">·</span>
          <span style="font-size:12px;color:var(--muted)">Cập nhật ${cv.updatedAt}</span>
        </div>
      </div>
      <div class="actions" style="flex-shrink:0">
        <button class="btn ghost" data-action="download-cv" data-id="${cv.id}">${icon("download")} Tải</button>
        ${!cv.default ? `<button class="btn" data-action="default-cv" data-id="${cv.id}">${icon("star")} Đặt mặc định</button>` : ""}
        <button class="btn danger" data-action="delete-cv" data-id="${cv.id}">${icon("delete")}</button>
      </div>
    </div>`).join("");

  const headerActions = `
    <label class="btn primary" style="cursor:pointer;position:relative;overflow:hidden">
      ${icon("upload")} Tải lên CV
      <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" data-cv-upload style="position:absolute;inset:0;opacity:0;cursor:pointer;font-size:0">
    </label>
    <button class="btn" data-action="ai-upload-cv" style="background:linear-gradient(to right,#f37021,#f59e0b);border:none;color:#fff">${icon("auto_awesome")} AI Scan & Upload</button>`;

  const statRow = `
    <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:16px;border-bottom:1px solid #e2e8f0;margin-bottom:4px">
      <div style="display:flex;gap:24px">
        ${[["Tổng", cvs.length], ["PDF", cvs.filter(c => c.type === "PDF").length], ["DOCX", cvs.filter(c => c.type === "DOCX").length]].map(([l, n]) =>
          `<div style="text-align:center"><div style="font-size:22px;font-weight:700;color:var(--navy)">${n}</div><div style="font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.4px">${l}</div></div>`
        ).join("")}
      </div>
      <p style="font-size:12px;color:var(--muted);margin:0">Chỉ hỗ trợ <strong>PDF</strong> và <strong>DOCX</strong> · Tối đa <strong>5 MB</strong></p>
    </div>`;

  return `${title("CV của tôi", `${cvs.length} CV đã lưu · CV Mặc định tự điền khi ứng tuyển.`, headerActions)}
  <section class="card">
    ${statRow}
    ${cvs.length === 0
      ? `<div style="text-align:center;padding:48px;color:var(--muted)">${icon("upload_file")}<p style="margin:10px 0 0;font-size:15px">Chưa có CV nào. Hãy tải lên CV đầu tiên.</p></div>`
      : cvRows}
  </section>`;
}
function studentTracks(slug) {
  const tracks = {
    se: ["Track ngành Kỹ thuật phần mềm", "Java Backend, Frontend React, QA Tester, Full-stack."],
    ai: ["Track ngành Trí tuệ nhân tạo", "AI Engineer, Data Pipeline, ML Evaluation."],
    business: ["Track ngành Marketing / Kinh doanh", "Marketing Intern, Retail Business, Campaign Analytics."],
    hospitality: ["Track ngành Khách sạn / Du lịch", "Front Office, Guest Service, Operation Trainee."],
  };
  if (slug) return `${title(tracks[slug]?.[0] || "Track theo ngành", tracks[slug]?.[1] || "")}<section class="card"><h3>Doanh nghiệp phù hợp</h3>${state.companies.filter(c => (tracks[slug]?.[1] || "").includes(c.tracks.split(",")[0]) || slug === "se" && c.tracks.includes("SE")).map(c => `<p>${c.name} - ${c.industry} ${badge(c.status)}</p>`).join("") || "<p>Đang cập nhật gợi ý.</p>"}</section>`;
  return `${title("Track theo ngành", "Chọn track để xem doanh nghiệp và vị trí phù hợp.")}
  ${cards([{ title: "Kỹ thuật phần mềm", body: "<p>Backend, Frontend, QA, Full-stack.</p>", actions: `<a class="btn blue" href="#/student/tracks/se">Xem track</a>` }, { title: "Trí tuệ nhân tạo", body: "<p>AI/Data, Python, Machine Learning.</p>", actions: `<a class="btn blue" href="#/student/tracks/ai">Xem track</a>` }, { title: "Marketing / Kinh doanh", body: "<p>Retail, Business, Digital Marketing.</p>", actions: `<a class="btn blue" href="#/student/tracks/business">Xem track</a>` }, { title: "Khách sạn / Du lịch", body: "<p>Hospitality, Front Office, Guest Service.</p>", actions: `<a class="btn blue" href="#/student/tracks/hospitality">Xem track</a>` }])}`;
}
function studentCompanies() {
  const q = query("studentCompanySearch").toLowerCase();
  const sem = getActiveSemester();
  const rows = state.companies.filter(c => (!sem || !c.semesterId || c.semesterId === sem.id) && `${c.name} ${c.industry} ${c.tracks}`.toLowerCase().includes(q));
  const logoMap = {
    "fpt-software": "https://logo.clearbit.com/fptsoftware.com",
    "enosta": "https://logo.clearbit.com/enosta.com",
    "openweb": "https://logo.clearbit.com/openweb.com",
    "fpt-ai-center": "https://logo.clearbit.com/fpt.vn",
    "jw-marriott": "https://logo.clearbit.com/marriott.com",
    "fpt-retail": "https://logo.clearbit.com/fptshop.com.vn"
  };
  const semLabel = sem ? sem.name : "—";
  return `${title("Doanh nghiệp đề xuất", `Doanh nghiệp tham gia kỳ ${semLabel}. Dữ liệu kỳ cũ không hiển thị cho sinh viên.`)}
  <div class="toolbar"><input class="input" data-search="studentCompanySearch" placeholder="Tìm doanh nghiệp..." value="${query("studentCompanySearch")}"></div>
  ${cards(rows.map(c => ({ title: c.name, image: logoMap[c.id], status: c.status, body: `<p style="font-weight:600; color:var(--navy)">${c.industry}</p><p class="muted">Track: ${c.tracks}</p><p class="muted">Quota: ${c.quota}</p>` })))}`;
}
function studentJobs() {
  const sem = getActiveSemester();
  const today = new Date().toISOString().split("T")[0];

  // F08.1: Base available positions — active semester, approved, not expired, not closed
  const available = state.positions.filter(p =>
    p.status === "Đã duyệt" &&
    (!sem || !p.semesterId || p.semesterId === sem.id) &&
    (!p.deadline || p.deadline >= today)
  );

  // Filter session keys
  const q = (query("jobQ") || "").toLowerCase();
  const selIndustry = query("jobIndustry");
  const selMode = query("jobMode");
  const selLocation = query("jobLocation");
  const selSkill = query("jobSkill");
  const selCompany = query("jobCompany");
  const selSort = query("jobSort") || "newest";

  // Derive unique filter options
  const industries = [...new Set(available.map(p => p.track).filter(Boolean))].sort();
  const modes = [...new Set(available.map(p => p.mode).filter(Boolean))].sort();
  const locations = [...new Set(available.map(p => p.location).filter(Boolean))].sort();
  const allSkills = [...new Set(available.flatMap(p => p.skills || []))].sort();
  const companies = [...new Set(available.map(p => p.company).filter(Boolean))].sort();

  // Apply filters
  let rows = available.filter(p => {
    if (q && !`${p.title} ${p.company} ${p.description || ""}`.toLowerCase().includes(q)) return false; // F08.3
    if (selIndustry && p.track !== selIndustry) return false; // F08.4
    if (selMode && p.mode !== selMode) return false; // F08.8
    if (selLocation && p.location !== selLocation) return false; // F08.6
    if (selSkill && !(p.skills || []).includes(selSkill)) return false; // F08.5
    if (selCompany && p.company !== selCompany) return false; // F08.7
    return true;
  });

  // F08.9: Sort
  if (selSort === "deadline") rows = [...rows].sort((a, b) => (a.deadline || "9999") < (b.deadline || "9999") ? -1 : 1);
  else if (selSort === "company") rows = [...rows].sort((a, b) => a.company.localeCompare(b.company));
  else if (selSort === "mode") rows = [...rows].sort((a, b) => a.mode.localeCompare(b.mode));

  const activeFilters = [
    selIndustry && `Ngành: ${selIndustry}`,
    selMode && `Hình thức: ${selMode}`,
    selLocation && `Địa điểm: ${selLocation}`,
    selSkill && `Kỹ năng: ${selSkill}`,
    selCompany && `Công ty: ${selCompany}`,
    q && `"${q}"`,
  ].filter(Boolean);

  const logoMap = { "fpt-software": "https://logo.clearbit.com/fptsoftware.com", "enosta": "https://logo.clearbit.com/enosta.com", "openweb": "https://logo.clearbit.com/openweb.com", "fpt-ai-center": "https://logo.clearbit.com/fpt.vn", "jw-marriott": "https://logo.clearbit.com/marriott.com", "fpt-retail": "https://logo.clearbit.com/fptshop.com.vn", "kms": "https://logo.clearbit.com/kms-technology.com" };
  const modeStyle = { "Onsite": ["#dcfce7","#166534"], "Remote": ["#eff6ff","#1d4ed8"], "Hybrid": ["#fef3c7","#92400e"] };
  const fmtDate = d => d ? d.split("-").reverse().join("-") : "—";

  const deadlineTag = (p) => {
    if (!p.deadline) return "";
    const days = Math.round((new Date(p.deadline) - new Date(today)) / 86400000);
    if (days <= 3) return `<span style="background:#fee2e2;color:#dc2626;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:600">${icon("schedule")} Còn ${days} ngày</span>`;
    if (days <= 7) return `<span style="background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:600">${icon("schedule")} Còn ${days} ngày</span>`;
    return `<span style="font-size:12px;color:#64748b">${icon("event")} ${fmtDate(p.deadline)}</span>`;
  };

  const semBanner = sem
    ? `<div style="display:flex;align-items:center;gap:10px;padding:10px 16px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;margin-bottom:16px;font-size:13px">
        ${icon("calendar_month")}<strong style="color:#1d4ed8">Kỳ active: ${sem.name}</strong>
        <span style="color:#3b82f6">·</span><span style="color:#475569">Chỉ hiển thị vị trí đã duyệt, còn hạn ứng tuyển.</span>
        <span style="margin-left:auto;background:#1d4ed8;color:#fff;padding:2px 10px;border-radius:99px;font-size:12px;font-weight:600">${available.length} vị trí</span>
       </div>`
    : `<div style="padding:12px 16px;background:#fef3c7;border-radius:10px;margin-bottom:16px;font-size:13px;color:#92400e">${icon("warning")} Không có kỳ OJT active.</div>`;

  const filterBar = `
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px;align-items:center">
      <input class="input" data-search="jobQ" placeholder="Tìm tên job, công ty, mô tả..." value="${query("jobQ")}" style="flex:1;min-width:200px">
      <select class="select" data-search="jobSort" style="min-width:175px">
        <option value="newest" ${selSort==="newest"?"selected":""}>Mới nhất</option>
        <option value="deadline" ${selSort==="deadline"?"selected":""}>Deadline gần nhất</option>
        <option value="company" ${selSort==="company"?"selected":""}>Công ty (A–Z)</option>
        <option value="mode" ${selSort==="mode"?"selected":""}>Hình thức làm việc</option>
      </select>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:${activeFilters.length?"10px":"16px"}">
      <select class="select" data-search="jobIndustry" style="min-width:130px">
        <option value="">Tất cả ngành</option>
        ${industries.map(i=>`<option value="${i}" ${selIndustry===i?"selected":""}>${i}</option>`).join("")}
      </select>
      <select class="select" data-search="jobMode" style="min-width:120px">
        <option value="">Hình thức</option>
        ${modes.map(m=>`<option value="${m}" ${selMode===m?"selected":""}>${m}</option>`).join("")}
      </select>
      <select class="select" data-search="jobLocation" style="min-width:130px">
        <option value="">Tất cả địa điểm</option>
        ${locations.map(l=>`<option value="${l}" ${selLocation===l?"selected":""}>${l}</option>`).join("")}
      </select>
      <select class="select" data-search="jobSkill" style="min-width:140px">
        <option value="">Tất cả kỹ năng</option>
        ${allSkills.map(s=>`<option value="${s}" ${selSkill===s?"selected":""}>${s}</option>`).join("")}
      </select>
      <select class="select" data-search="jobCompany" style="min-width:160px">
        <option value="">Tất cả công ty</option>
        ${companies.map(c=>`<option value="${c}" ${selCompany===c?"selected":""}>${c}</option>`).join("")}
      </select>
      ${activeFilters.length?`<button class="btn ghost" data-action="clear-job-filters">${icon("filter_alt_off")} Bỏ lọc</button>`:""}
    </div>
    ${activeFilters.length?`<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;align-items:center">
      <span style="font-size:12px;color:var(--muted)">Lọc:</span>
      ${activeFilters.map(f=>`<span style="background:#dbeafe;color:#1d4ed8;padding:2px 10px;border-radius:99px;font-size:12px;font-weight:500">${f}</span>`).join("")}
      <span style="font-size:12px;color:var(--muted)">→ <strong>${rows.length}</strong> kết quả</span>
    </div>`:""}`;

  const jobCards = rows.map(p => {
    const logo = logoMap[p.companyId];
    const [modeBg, modeClr] = modeStyle[p.mode] || ["#f1f5f9","#475569"];
    return `<section class="card" style="padding:0;overflow:hidden;display:flex;flex-direction:column">
      <div style="padding:18px 20px 14px;flex:1">
        <div style="display:flex;align-items:flex-start;gap:12px;margin-bottom:12px">
          ${logo?`<img src="${logo}" onerror="this.style.display='none'" style="width:44px;height:44px;border-radius:10px;object-fit:contain;border:1px solid #e2e8f0;flex-shrink:0">`:`<div style="width:44px;height:44px;background:#f1f5f9;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#94a3b8">${icon("business")}</div>`}
          <div style="flex:1;min-width:0">
            <h3 style="margin:0 0 3px;font-size:15px;color:var(--navy);line-height:1.3">${p.title}</h3>
            <p style="margin:0;font-size:13px;color:#475569;font-weight:500">${p.company}</p>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
          <span style="background:${modeBg};color:${modeClr};padding:2px 9px;border-radius:99px;font-size:12px;font-weight:500">${p.mode}</span>
          <span style="background:#f1f5f9;color:#475569;padding:2px 9px;border-radius:99px;font-size:12px">${icon("location_on")} ${p.location}</span>
          <span style="background:#f0fdf4;color:#166534;padding:2px 9px;border-radius:99px;font-size:12px">${p.track}</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:12px">
          ${(p.skills||[]).slice(0,4).map(s=>`<span style="background:#eff6ff;color:#1d4ed8;padding:2px 8px;border-radius:4px;font-size:11px;font-weight:500">${s}</span>`).join("")}
          ${(p.skills||[]).length>4?`<span style="background:#f1f5f9;color:#64748b;padding:2px 8px;border-radius:4px;font-size:11px">+${p.skills.length-4}</span>`:""}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="font-size:12px;color:#64748b">${icon("group")} Quota <strong>${p.quota}</strong> · ${p.applications} hồ sơ</span>
          ${deadlineTag(p)}
        </div>
      </div>
      <div style="padding:10px 16px;background:#f8fafc;border-top:1px solid #f1f5f9;display:flex;gap:8px">
        <a class="btn blue" href="#/student/jobs/${p.id}" style="flex:1;justify-content:center;font-size:13px">${icon("visibility")} Chi tiết</a>
        <button class="btn primary" data-action="apply-position" data-id="${p.id}" style="flex:1;justify-content:center;font-size:13px">${icon("send")} Ứng tuyển</button>
      </div>
    </section>`;
  }).join("");

  return `${title("Tìm kiếm vị trí OJT", "Vị trí đã duyệt trong kỳ active — ứng tuyển trước hạn chót.")}
  ${semBanner}
  ${filterBar}
  ${rows.length === 0
    ? `<section class="card" style="text-align:center;padding:48px;color:var(--muted)">${icon("search_off")}<p style="margin:8px 0;font-size:16px">Không tìm thấy vị trí phù hợp.</p>${activeFilters.length?`<button class="btn" data-action="clear-job-filters" style="margin-top:4px">Bỏ lọc để xem tất cả</button>`:""}</section>`
    : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:16px">${jobCards}</div>`
  }`;
}
function studentJobDetail(id) {
  const p = state.positions.find(x => x.id === id);
  if (!p) return `${title("Không tìm thấy vị trí","",`<a class="btn ghost" href="#/student/jobs">${icon("arrow_back")} Quay lại</a>`)}`;
  const app = currentStudentApplication();
  const hasActiveApp = app && !["Rejected","Từ chối","Từ chối offer"].includes(app.status);
  const today = new Date().toISOString().split("T")[0];
  const isExpired = p.deadline && p.deadline < today;
  const fmtDate = d => d ? d.split("-").reverse().join("-") : "—";
  const logoMap = { "fpt-software":"https://logo.clearbit.com/fptsoftware.com","enosta":"https://logo.clearbit.com/enosta.com","openweb":"https://logo.clearbit.com/openweb.com","fpt-ai-center":"https://logo.clearbit.com/fpt.vn","jw-marriott":"https://logo.clearbit.com/marriott.com","fpt-retail":"https://logo.clearbit.com/fptshop.com.vn","kms":"https://logo.clearbit.com/kms-technology.com" };
  const modeStyle = { "Onsite":["#dcfce7","#166534"],"Remote":["#eff6ff","#1d4ed8"],"Hybrid":["#fef3c7","#92400e"] };
  const [modeBg, modeClr] = modeStyle[p.mode] || ["#f1f5f9","#475569"];

  const daysLeft = p.deadline ? Math.round((new Date(p.deadline) - new Date(today)) / 86400000) : null;
  const deadlineNote = isExpired
    ? `<span style="color:#ef4444;font-weight:600">${icon("event_busy")} Đã hết hạn</span>`
    : daysLeft !== null && daysLeft <= 7
    ? `<span style="color:#f59e0b;font-weight:600">${icon("schedule")} ${fmtDate(p.deadline)} (còn ${daysLeft} ngày)</span>`
    : `<span>${fmtDate(p.deadline)}</span>`;

  const applySection = hasActiveApp
    ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:16px">
        <div style="background:#fef3c7;color:#92400e;padding:10px 16px;border-radius:10px;flex:1;font-size:13px">${icon("info")} Bạn đang có hồ sơ active — chỉ được ứng tuyển lại khi hồ sơ bị từ chối.</div>
        <a class="btn blue" href="#/student/application">${icon("assignment")} Xem hồ sơ</a>
       </div>`
    : isExpired
    ? `<div style="background:#fee2e2;color:#dc2626;padding:12px 16px;border-radius:10px;font-size:14px">${icon("event_busy")} Vị trí này đã hết hạn nộp hồ sơ từ ngày ${fmtDate(p.deadline)}.</div>`
    : `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <div>
          <h4 style="margin:0 0 3px;color:var(--navy)">Sẵn sàng ứng tuyển?</h4>
          <p style="margin:0;font-size:13px;color:var(--muted)">Hạn chót: ${fmtDate(p.deadline) || "Không giới hạn"} · CV mặc định sẽ được tự điền</p>
        </div>
        <button class="btn primary" data-action="apply-position" data-id="${id}" style="padding:10px 28px;font-size:15px">${icon("send")} Ứng tuyển ngay</button>
       </div>`;

  return `${title(p.title, `${p.company} · ${p.location}`, `<a class="btn ghost" href="#/student/jobs">${icon("arrow_back")} Danh sách</a>${!hasActiveApp&&!isExpired?`<button class="btn primary" data-action="apply-position" data-id="${id}">${icon("send")} Ứng tuyển</button>`:""}`)}
  <div style="display:grid;grid-template-columns:280px 1fr;gap:24px;align-items:start">
    <div>
      <section class="card" style="text-align:center;padding:24px 20px">
        ${logoMap[p.companyId]?`<img src="${logoMap[p.companyId]}" onerror="this.style.display='none'" style="width:72px;height:72px;object-fit:contain;border-radius:14px;border:1px solid #e2e8f0;margin-bottom:12px">`:`<div style="width:72px;height:72px;background:#f1f5f9;border-radius:14px;display:flex;align-items:center;justify-content:center;margin:0 auto 12px;color:#94a3b8">${icon("business")}</div>`}
        <h3 style="margin:0 0 4px;color:var(--navy)">${p.company}</h3>
        <span style="background:${modeBg};color:${modeClr};padding:3px 10px;border-radius:99px;font-size:12px;font-weight:500">${p.mode}</span>
      </section>
      <section class="card" style="margin-top:16px">
        <h4 style="margin:0 0 14px;color:var(--navy)">${icon("info")} Thông tin chung</h4>
        ${[["route","Track",p.track],["location_on","Địa điểm",p.location],["group","Quota",`${p.quota} intern`],["assignment","Hồ sơ đã nộp",`${p.applications}`],["schedule","Thời lượng",p.duration||"—"],["payments","Trợ cấp",p.allowance||"—"],["event","Hạn chót",deadlineNote]].map(([ico,lbl,val])=>`
          <div style="display:flex;align-items:flex-start;gap:10px;margin-bottom:11px;font-size:13px">
            <span style="color:#94a3b8;flex-shrink:0;margin-top:1px">${icon(ico)}</span>
            <div><div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:.5px;font-weight:600">${lbl}</div><div style="color:var(--navy);font-weight:500;margin-top:2px">${val}</div></div>
          </div>`).join("")}
      </section>
    </div>
    <div style="display:flex;flex-direction:column;gap:16px">
      <section class="card">
        <h3 style="margin:0 0 14px;color:var(--navy)">${icon("description")} Mô tả công việc</h3>
        <p style="line-height:1.75;color:#334155;margin:0">${p.description||"Chưa có mô tả."}</p>
      </section>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        <section class="card">
          <h4 style="margin:0 0 12px;color:var(--navy)">${icon("star")} Kỹ năng bắt buộc</h4>
          <div style="display:flex;flex-wrap:wrap;gap:7px">${(p.skills||[]).map(s=>`<span style="background:#eff6ff;color:#1d4ed8;padding:4px 12px;border-radius:99px;font-size:13px;font-weight:500">${s}</span>`).join("")||`<span style="color:var(--muted)">—</span>`}</div>
        </section>
        <section class="card">
          <h4 style="margin:0 0 12px;color:var(--navy)">${icon("star_half")} Kỹ năng ưu tiên</h4>
          <div style="display:flex;flex-wrap:wrap;gap:7px">${(p.preferredSkills||[]).map(s=>`<span style="background:#f0fdf4;color:#16a34a;padding:4px 12px;border-radius:99px;font-size:13px;font-weight:500">${s}</span>`).join("")||`<span style="color:var(--muted)">—</span>`}</div>
        </section>
      </div>
      <section class="card">${applySection}</section>
    </div>
  </div>`;
}
function studentApplication() {
  const activeSem = getActiveSemester();
  const rejectedStatuses = ["Rejected", "Từ chối offer"];

  // F09.7: active = non-rejected in current semester
  const activeApp = state.applications.find(a =>
    a.studentId === studentId && a.semesterId === activeSem?.id && !rejectedStatuses.includes(a.status)
  );

  // all apps sorted newest first
  const allApps = state.applications
    .filter(a => a.studentId === studentId)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  const steps = ["Mới nộp", "Đã xem", "Shortlist", "Phỏng vấn", "Chờ SV xác nhận", "Accepted"];

  let currentSection = "";
  if (activeApp) {
    const stepIdx = steps.indexOf(activeApp.status);
    const cvObj = state.cvs.find(c => c.id === activeApp.cvId || c.name === activeApp.cv);
    const canCancel = activeApp.status === "Mới nộp";

    let offerBanner = "";
    if (activeApp.status === "Chờ SV xác nhận") {
      offerBanner = `<div style="background:#ecfdf5;border:1px solid #10b981;border-radius:10px;padding:16px;margin-bottom:20px">
        <h4 style="color:#065f46;margin:0 0 8px;display:flex;align-items:center;gap:8px">${icon("celebration")} Chúc mừng! Bạn đã nhận được offer</h4>
        <p style="color:#064e3b;margin:0 0 14px">Doanh nghiệp <strong>${activeApp.company}</strong> đã chấp nhận hồ sơ cho vị trí <strong>${activeApp.positionTitle}</strong>. Vui lòng xác nhận để hoàn tất Placement.</p>
        <div class="actions">
          <button class="btn green" data-action="student-confirm-offer" data-id="${activeApp.id}">${icon("check_circle")} Xác nhận nhận việc</button>
          <button class="btn danger" data-action="student-decline-offer" data-id="${activeApp.id}">${icon("cancel")} Từ chối offer</button>
        </div>
      </div>`;
    }

    const typeColor = cvObj?.type === "PDF" ? ["#fee2e2","#dc2626"] : ["#dbeafe","#2563eb"];

    currentSection = `<section class="card" style="margin-bottom:24px">
      ${offerBanner}
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;margin-bottom:20px">
        <div>
          <h3 style="margin:0 0 4px;color:var(--navy)">${activeApp.positionTitle}</h3>
          <p style="margin:0;color:var(--muted);font-size:13px">${activeApp.company} · Nộp ngày ${activeApp.submittedAt}</p>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-shrink:0">
          ${badge(activeApp.status)}
          ${canCancel ? `<button class="btn ghost" data-action="cancel-application" data-id="${activeApp.id}" style="color:#ef4444;border-color:#fca5a5;font-size:12px">${icon("close")} Hủy đơn</button>` : ""}
        </div>
      </div>

      <div class="timeline" style="margin-bottom:20px">${steps.map((s,i) => `<div class="step ${i <= stepIdx && stepIdx >= 0 ? "done" : ""}">${s}</div>`).join("")}</div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:${activeApp.coverLetter ? "12px" : "14px"}">
        <div style="background:#f8fafc;border-radius:10px;padding:14px">
          <div style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px">CV đã nộp</div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span style="color:#3b82f6;font-size:18px">${icon("description")}</span>
            <span style="font-size:13px;font-weight:500;color:var(--navy)">${activeApp.cv}</span>
            ${cvObj ? `<span style="background:${typeColor[0]};color:${typeColor[1]};padding:2px 8px;border-radius:99px;font-size:11px;font-weight:600">${cvObj.type}</span>` : ""}
          </div>
        </div>
        <div style="background:#f8fafc;border-radius:10px;padding:14px">
          <div style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px">Kỳ OJT</div>
          <div style="font-size:13px;font-weight:500;color:var(--navy)">${activeSem?.name || activeApp.semesterId || "—"}</div>
        </div>
      </div>

      ${activeApp.coverLetter ? `<div style="background:#f8fafc;border-radius:10px;padding:14px;margin-bottom:14px">
        <div style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px;display:flex;align-items:center;gap:6px">${icon("edit_note")} Cover Letter</div>
        <p style="margin:0;font-size:13px;line-height:1.75;color:#334155">${activeApp.coverLetter}</p>
      </div>` : ""}

      <a class="btn ghost" href="#/student/jobs/${activeApp.positionId}">${icon("work")} Xem chi tiết vị trí</a>
    </section>`;
  } else {
    currentSection = `<section class="card empty" style="margin-bottom:24px">
      <p style="color:var(--muted);margin-bottom:16px">Bạn chưa có hồ sơ ứng tuyển active trong kỳ <strong>${activeSem?.name || "hiện tại"}</strong>.</p>
      <a class="btn primary" href="#/student/jobs">${icon("search")} Tìm vị trí OJT phù hợp</a>
    </section>`;
  }

  const histApps = allApps.filter(a => a !== activeApp);
  const histSection = histApps.length ? `
    <h3 style="margin:0 0 12px;color:var(--navy);display:flex;align-items:center;gap:8px">${icon("history")} Lịch sử ứng tuyển</h3>
    ${table(["Vị trí / Công ty", "CV", "Kỳ", "Ngày nộp", "Trạng thái"],
      histApps.map(a => {
        const sem = state.semesters.find(s => s.id === a.semesterId);
        return `<tr>
          <td><strong>${a.positionTitle}</strong><br><span style="color:var(--muted);font-size:12px">${a.company}</span></td>
          <td style="font-size:12px">${a.cv}</td>
          <td style="font-size:12px">${sem?.name || a.semesterId || "—"}</td>
          <td style="font-size:12px">${a.submittedAt}</td>
          <td>${badge(a.status)}</td>
        </tr>`;
      })
    )}` : "";

  return `${title("Đăng ký của tôi", `Kỳ active: ${activeSem?.name || "—"} · Mỗi sinh viên chỉ có 1 đơn active mỗi kỳ`)}
  ${currentSection}
  ${histSection}`;
}
function studentInterview() {
  const rows = state.interviews.filter(i => i.studentId === studentId).map(i => `<tr><td>${i.company}</td><td>${i.position}</td><td>${i.time}</td><td>${i.mode}</td><td>${badge(i.status)}</td></tr>`);
  return `${title("Lịch phỏng vấn", "Theo dõi các lịch phỏng vấn từ doanh nghiệp.")}${rows.length ? table(["Doanh nghiệp", "Vị trí", "Thời gian", "Hình thức", "Trạng thái"], rows) : `<section class="card empty">Chưa có lịch phỏng vấn.</section>`}`;
}
function studentPlacement() {
  const p = state.placements.find(x => x.studentId === studentId);
  return `${title("Placement của tôi", "Thông tin matching/placement do Phòng QHDN điều phối.")}<section class="card">${p ? `<h2>${p.company}</h2><p>Mentor: ${p.mentor}</p>${badge(p.status)}` : "<p>Chưa có placement chính thức.</p>"}</section>`;
}
function studentReports() {
  return `${title("Báo cáo OJT", "Nộp báo cáo theo mốc kỳ Summer 2026.")}${table(["Báo cáo", "Hạn nộp", "Trạng thái", "Thao tác"], state.reports.map(r => `<tr><td>${r.title}</td><td>${r.due}</td><td>${badge(r.status)}</td><td><button class="btn" data-action="mock-toast" data-message="Đã lưu báo cáo nháp.">Nộp / Cập nhật</button></td></tr>`))}`;
}

function renderEmployer() {
  const parts = route.split("/");
  const page = parts[2] || "dashboard";
  if (page === "dashboard") return employerDashboard();
  if (page === "company-profile") return employerCompanyProfile();
  if (page === "participation") return employerParticipation();
  if (page === "quota") return employerQuota();
  if (page === "create-position") return employerCreatePosition();
  if (page === "positions") return parts[3] ? (parts[4] === "edit" ? employerEditPosition(parts[3]) : employerPositionDetail(parts[3])) : employerPositions();
  if (page === "candidates") return parts[3] ? employerCandidateDetail(parts[3]) : employerCandidates();
  if (page === "interviews") return employerInterviews();
  if (page === "accepted-students") return employerAcceptedStudents();
  if (page === "evaluations") return employerEvaluations();
  return employerDashboard();
}
function employerDashboard() {
  const apps = state.applications.filter(a => a.company === "FPT Software");
  return `${title("Tổng quan Doanh nghiệp", "Dashboard FPT Software trong kỳ Summer 2026.")}
  ${kpis([{ label: "Quota đã duyệt", value: 55, note: "SE + AI" }, { label: "Vị trí đang đăng", value: state.positions.filter(p => p.company === "FPT Software" && p.status !== "Đã đóng").length, note: "Chờ/đã duyệt" }, { label: "Hồ sơ nhận được", value: apps.length, note: "Theo vị trí của doanh nghiệp" }, { label: "Đã nhận", value: apps.filter(a => a.status === "Accepted").length, note: "Sinh viên accepted" }])}
  <div class="grid cols-2" style="margin-top:16px"><section class="card"><h3>Thao tác nhanh</h3><div class="actions"><a class="btn primary" href="#/employer/create-position">Tạo vị trí OJT</a><a class="btn blue" href="#/employer/candidates">Xem hồ sơ ứng viên</a><a class="btn" href="#/employer/quota">Cập nhật quota</a><a class="btn" href="#/employer/interviews">Xem lịch phỏng vấn</a></div></section><section class="card"><h3>Phân bổ hồ sơ</h3><div class="chart-bars">${[70, 45, 35, 55, 25].map(h => `<div class="bar" style="height:${h}%"></div>`).join("")}</div></section></div>`;
}
function companyProfileRequired(c) {
  return ["name", "industry", "address", "contact", "description"].every(k => !!c[k]);
}
function companyProfileMissing(c) {
  const labels = { name: "Tên công ty", industry: "Ngành nghề", address: "Địa chỉ", contact: "Email liên hệ", description: "Mô tả công ty" };
  return Object.entries(labels).filter(([k]) => !c[k]).map(([, l]) => l);
}
function studentProfileComplete(s) {
  return !!(s.name && s.major && s.academicYear && s.email && s.phone && s.skills?.length);
}
function studentProfileMissing(s) {
  const labels = { name: "Họ và tên", major: "Chuyên ngành", academicYear: "Năm học", email: "Email", phone: "Số điện thoại" };
  const missing = Object.entries(labels).filter(([k]) => !s[k]).map(([, l]) => l);
  if (!s.skills?.length) missing.push("Kỹ năng (ít nhất 1)");
  return missing;
}
function employerCompanyProfile() {
  const c = state.companies.find(x => x.id === "fpt-software") || {};
  const tab = query("cpTab") || "edit";
  const logoUrl = c.logo || "https://logo.clearbit.com/fptsoftware.com";
  const profileChecks = [
    ["name", "Tên công ty"], ["industry", "Ngành nghề"], ["website", "Website"],
    ["description", "Mô tả công ty"], ["address", "Địa chỉ"], ["contactPerson", "Người liên hệ"],
    ["contact", "Email liên hệ"], ["logo", "Logo công ty"],
  ];
  const filled = profileChecks.filter(([k]) => c[k]).length;
  const pct = Math.round(filled / profileChecks.length * 100);
  const pctColor = pct >= 80 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";
  const industries = ["Phát triển phần mềm", "AI/Data", "Web Technology", "Retail/Business", "Hospitality", "Digital Marketing", "Tài chính", "Khác"];
  const isComplete = companyProfileRequired(c);

  const previewContent = `<div style="max-width:700px">
    <div class="card" style="border:2px dashed #cbd5e1;background:#f8fafc;margin-bottom:16px;padding:10px 16px;display:flex;align-items:center;gap:8px;font-size:13px;color:#64748b">
      ${icon("visibility")} Đây là hồ sơ hiển thị cho <strong style="color:var(--navy)">Sinh viên</strong> và <strong style="color:var(--navy)">Phòng QHDN</strong>
    </div>
    <section class="card">
      <div style="display:flex;gap:20px;align-items:flex-start">
        <div style="width:88px;height:88px;flex-shrink:0;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;background:#fff;display:flex;align-items:center;justify-content:center">
          <img src="${logoUrl}" alt="${c.name}" style="width:100%;height:100%;object-fit:contain;padding:8px"
            onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(c.name || "Co")}&background=f37021&color=fff&size=88&bold=true'">
        </div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;flex-wrap:wrap">
            <h2 style="margin:0;font-size:22px;color:var(--navy)">${c.name || "—"}</h2>
            ${badge(c.status || "Chờ duyệt")}
          </div>
          <p style="margin:0 0 4px;font-weight:600;color:#475569">${c.industry || "—"}</p>
          <p style="margin:0 0 10px;font-size:13px;color:#64748b;display:flex;align-items:center;gap:4px">${icon("location_on")} ${c.address || "—"}</p>
          <div style="display:flex;flex-wrap:wrap;gap:14px;font-size:13px;color:#475569">
            ${c.website ? `<a href="${c.website}" style="color:var(--fpt-blue);display:flex;align-items:center;gap:4px">${icon("language")} ${c.website}</a>` : ""}
            <span style="display:flex;align-items:center;gap:4px">${icon("mail")} ${c.contact || "—"}</span>
            <span style="display:flex;align-items:center;gap:4px">${icon("person")} ${c.contactPerson || "—"}</span>
          </div>
        </div>
      </div>
      ${c.description ? `<div style="margin-top:20px;padding-top:16px;border-top:1px solid #f1f5f9">
        <h4 style="margin:0 0 8px;color:var(--navy)">Giới thiệu công ty</h4>
        <p style="margin:0;color:#475569;line-height:1.7">${c.description}</p>
      </div>` : `<p class="muted" style="margin-top:16px">Chưa có mô tả công ty.</p>`}
      ${c.tracks ? `<div style="margin-top:16px;padding-top:14px;border-top:1px solid #f1f5f9">
        <h4 style="margin:0 0 10px;color:var(--navy)">Track tuyển dụng</h4>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${c.tracks.split(",").map(t => `<span class="badge">${t.trim()}</span>`).join("")}</div>
      </div>` : ""}
    </section>
  </div>`;

  const editContent = `<div style="display:grid;grid-template-columns:260px 1fr;gap:24px;align-items:start">
    <div>
      <section class="card" style="text-align:center;padding:24px 20px">
        <div style="width:100px;height:100px;margin:0 auto 14px;border-radius:14px;overflow:hidden;border:2px solid #e2e8f0;background:#f8fafc;display:flex;align-items:center;justify-content:center">
          <img id="logo-preview" src="${logoUrl}" alt="${c.name}" style="width:100%;height:100%;object-fit:contain;padding:8px"
            onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(c.name || "Co")}&background=f37021&color=fff&size=100&bold=true'">
        </div>
        <strong style="display:block;font-size:15px;color:var(--navy);margin-bottom:2px">${c.name || "FPT Software"}</strong>
        <p class="muted" style="margin:0 0 4px;font-size:13px">${c.industry || "—"}</p>
        ${c.updatedAt ? `<p class="muted" style="font-size:11px;margin-bottom:14px;display:flex;align-items:center;gap:4px;justify-content:center">${icon("history")} Cập nhật ${c.updatedAt}</p>` : `<p style="margin-bottom:14px"></p>`}
        <div style="border:2px dashed #e2e8f0;border-radius:10px;padding:14px 10px;background:#fafafa;${c.logo ? "margin-bottom:8px" : ""}">
          <label style="cursor:pointer;display:block">
            <span class="material-symbols-outlined" style="font-size:28px;color:#94a3b8">cloud_upload</span>
            <p style="margin:4px 0 6px;font-size:12px;color:#64748b">Kéo thả hoặc click để upload</p>
            <span class="btn ghost" style="font-size:12px;display:inline-flex;gap:4px;padding:4px 12px">${icon("upload")} Chọn file</span>
            <input type="file" accept="image/*" data-logo-upload hidden>
          </label>
        </div>
        ${c.logo ? `<button class="btn danger" data-action="delete-logo" style="width:100%;font-size:12px">Xóa logo</button>` : ""}
      </section>

      <section class="card" style="margin-top:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <strong style="font-size:14px">Độ hoàn thiện</strong>
          <span style="font-weight:700;color:${pctColor};font-size:14px">${pct}%</span>
        </div>
        <div style="height:6px;background:#f1f5f9;border-radius:3px;overflow:hidden;margin-bottom:12px">
          <div style="height:100%;width:${pct}%;background:${pctColor};border-radius:3px"></div>
        </div>
        ${profileChecks.map(([k, l]) => `<div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;font-size:13px">
          <span style="color:${c[k] ? "#10b981" : "#cbd5e1"}">${icon(c[k] ? "check_circle" : "radio_button_unchecked")}</span>
          <span style="color:${c[k] ? "var(--navy)" : "#94a3b8"}">${l}</span>
        </div>`).join("")}
        ${!isComplete ? `<div style="margin-top:12px;padding:10px;background:#fef2f2;border-radius:8px;font-size:12px;color:#b91c1c">${icon("warning")} Thiếu thông tin bắt buộc — không thể đăng vị trí OJT.</div>` : `<div style="margin-top:12px;padding:10px;background:#f0fdf4;border-radius:8px;font-size:12px;color:#065f46">${icon("check_circle")} Hồ sơ đủ điều kiện đăng vị trí OJT.</div>`}
      </section>
    </div>

    <form data-form="company-profile">
      <section class="card">
        <h3 style="margin:0 0 20px;display:flex;align-items:center;gap:8px">${icon("edit_note")} Thông tin công ty</h3>
        <div class="form-grid">
          <label class="field"><span>Tên công ty *</span>
            <input class="input" name="name" required placeholder="VD: FPT Software" value="${c.name || ""}">
          </label>
          <label class="field"><span>Ngành nghề *</span>
            <select class="select" name="industry" required>
              <option value="">Chọn ngành</option>
              ${industries.map(o => `<option ${c.industry === o ? "selected" : ""}>${o}</option>`).join("")}
            </select>
          </label>
          <label class="field"><span>Website</span>
            <input class="input" name="website" type="url" placeholder="https://company.com" value="${c.website || ""}">
          </label>
          <label class="field"><span>Địa chỉ *</span>
            <input class="input" name="address" required placeholder="Số, đường, quận, thành phố" value="${c.address || ""}">
          </label>
          <label class="field"><span>Người liên hệ *</span>
            <input class="input" name="contactPerson" required placeholder="Họ và tên — Chức danh" value="${c.contactPerson || ""}">
          </label>
          <label class="field"><span>Email liên hệ *</span>
            <input class="input" name="contact" type="email" required placeholder="hr@company.com" value="${c.contact || ""}">
          </label>
        </div>
        <label class="field" style="margin-top:16px"><span>Mô tả công ty *</span>
          <textarea class="input" name="description" rows="5" required
            placeholder="Giới thiệu về công ty, môi trường làm việc, lợi ích cho thực tập sinh..."
            style="height:auto">${c.description || ""}</textarea>
        </label>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;padding-top:20px;border-top:1px solid #e2e8f0">
          <p class="muted" style="font-size:13px;margin:0">${icon("info")} Thông tin sẽ được Phòng QHDN xem xét trước khi hiển thị cho sinh viên.</p>
          <div class="actions">
            <button type="button" class="btn ghost" data-action="mock-toast" data-message="Đã hủy thay đổi.">Hủy</button>
            <button type="submit" class="btn primary">${icon("save")} Lưu hồ sơ</button>
          </div>
        </div>
      </section>
    </form>
  </div>`;

  return `${title("Hồ sơ công ty", "Thông tin hiển thị cho Phòng QHDN và sinh viên.", badge(c.status || "Chờ duyệt"))}
  <div class="tabs" style="margin-bottom:20px">
    <button class="tab ${tab === "edit" ? "active" : ""}" data-tab="cpTab" data-value="edit">${icon("edit")} Chỉnh sửa (F03.2)</button>
    <button class="tab ${tab === "preview" ? "active" : ""}" data-tab="cpTab" data-value="preview">${icon("visibility")} Xem trước (F03.4)</button>
  </div>
  ${tab === "preview" ? previewContent : editContent}`;
}
function employerParticipation() {
  return `${title("Tham gia kỳ OJT", "Đăng ký tham gia kỳ active Summer 2026.")}${cards([{ title: "Summer 2026", status: "Đã tham gia", body: "<p>Doanh nghiệp đã được ghi nhận tham gia kỳ OJT hiện tại.</p>", actions: `<button class="btn" data-action="mock-toast" data-message="Đã gửi cập nhật thông tin tham gia.">Cập nhật thông tin</button>` }, { title: "Quy trình", body: "<p>1. Cập nhật hồ sơ công ty<br>2. Khai báo quota<br>3. Tạo vị trí OJT<br>4. Review hồ sơ sinh viên</p>" }])}`;
}
function employerQuota() {
  return `${title("Quản lý quota", "Theo dõi quota FPT Software theo track.")}
  ${table(["Track", "Requested", "Approved", "Filled", "Trạng thái", "Thao tác"], state.quotas.filter(q => q.company === "FPT Software").map(q => `<tr><td>${q.track}</td><td>${q.requested}</td><td>${q.approved}</td><td>${q.filled}</td><td>${badge(q.status)}</td><td><button class="btn" data-action="mock-toast" data-message="Đã gửi yêu cầu cập nhật quota.">Cập nhật quota</button></td></tr>`))}`;
}
function employerCreatePosition() {
  const c = state.companies.find(x => x.id === "fpt-software") || {};
  const isComplete = companyProfileRequired(c);
  const missing = companyProfileMissing(c);

  const profileBanner = isComplete
    ? `<div class="card" style="border-left:4px solid #10b981;margin-bottom:20px;background:#f0fdf4;padding:14px 18px">
        <div style="display:flex;align-items:center;gap:12px">
          ${icon("verified")}
          <div><strong style="color:#065f46">Hồ sơ công ty đã hoàn thiện</strong>
          <p style="margin:2px 0 0;color:#047857;font-size:13px">Bạn có thể đăng vị trí OJT cho kỳ active.</p></div>
        </div>
      </div>`
    : `<div class="card" style="border-left:4px solid #ef4444;margin-bottom:20px;background:#fef2f2;padding:14px 18px">
        <div style="display:flex;align-items:flex-start;gap:12px">
          ${icon("block")}
          <div>
            <strong style="color:#991b1b">Hồ sơ công ty chưa đủ — không thể đăng vị trí OJT</strong>
            <p style="margin:6px 0 8px;color:#b91c1c;font-size:13px">Vui lòng bổ sung các thông tin sau trước khi tạo vị trí:</p>
            <ul style="margin:0 0 12px;padding-left:20px;color:#b91c1c;font-size:13px">
              ${missing.map(m => `<li>${m}</li>`).join("")}
            </ul>
            <a class="btn danger" href="#/employer/company-profile" style="font-size:13px">${icon("edit")} Hoàn thiện hồ sơ ngay</a>
          </div>
        </div>
      </div>`;

  return `${title("Tạo vị trí OJT", "Gửi vị trí mới cho Phòng QHDN duyệt.")}
  ${profileBanner}
  <form class="card" data-form="create-position" style="${!isComplete ? "opacity:.5;pointer-events:none" : ""}">
    <div class="form-grid">
      <label class="field"><span>Tên vị trí *</span><input required name="title" class="input" value="Java Microservice Intern"></label>
      <label class="field"><span>Phòng ban</span><input name="department" class="input" value="Software Development"></label>
      <label class="field"><span>Track</span><select name="track" class="select"><option>SE</option><option>AI</option></select></label>
      <label class="field"><span>Hình thức</span><select name="mode" class="select"><option>Hybrid</option><option>Onsite</option><option>Remote</option></select></label>
      <label class="field"><span>Địa điểm</span><input name="location" class="input" value="Đà Nẵng"></label>
      <label class="field"><span>Quota *</span><input name="quota" type="number" class="input" value="4"></label>
      <label class="field"><span>Kỹ năng bắt buộc</span><input name="skills" class="input" value="Java, Spring Boot, SQL"></label>
      <label class="field"><span>Kỹ năng ưu tiên</span><input name="preferredSkills" class="input" value="Microservices, Docker"></label>
      <label class="field"><span>Trợ cấp</span><input name="allowance" class="input" value="Thỏa thuận"></label>
      <label class="field"><span>Hạn chót ứng tuyển</span><input type="date" name="deadline" class="input" value="2026-05-25"></label>
      <label class="field"><span>Thời lượng</span><input name="duration" class="input" value="3 - 4 tháng"></label>
    </div>
    <label class="field" style="margin-top:12px"><span>Mô tả công việc *</span>
      <textarea name="description" rows="4">Thực tập phát triển microservice cùng mentor dự án.</textarea>
    </label>
    <br>
    <button class="btn primary" ${!isComplete ? "disabled" : ""}>${icon("send")} Gửi Admin duyệt</button>
    ${!isComplete ? `<p class="muted" style="font-size:12px;margin-top:8px">Hoàn thiện hồ sơ công ty để mở khóa tính năng này.</p>` : ""}
  </form>`;
}
function employerPositions() {
  const sem = getActiveSemester();
  const tab = query("positionTab") || "all";
  const today = new Date().toISOString().split("T")[0];
  const allPos = state.positions.filter(p => p.company === "FPT Software" && (!sem || !p.semesterId || p.semesterId === sem.id));
  const statusMap = { pending: "Chờ duyệt", approved: "Đã duyệt", revision: "Cần chỉnh sửa", closed: "Đã đóng" };
  const filtered = tab === "all" ? allPos : allPos.filter(p => p.status === statusMap[tab]);
  const counts = { all: allPos.length, pending: allPos.filter(p => p.status === "Chờ duyệt").length, approved: allPos.filter(p => p.status === "Đã duyệt").length, revision: allPos.filter(p => p.status === "Cần chỉnh sửa").length, closed: allPos.filter(p => p.status === "Đã đóng").length };
  const tabLabels = [["all","Tất cả"],["approved","Đã duyệt"],["pending","Chờ duyệt"],["revision","Cần chỉnh sửa"],["closed","Đã đóng"]];
  const fmtDate = d => d ? d.split("-").reverse().join("-") : "—";
  const deadlineBadge = p => {
    if (!p.deadline) return "—";
    if (p.status === "Đã đóng") return `<span class="muted">${fmtDate(p.deadline)}</span>`;
    return p.deadline < today ? `<span style="color:#ef4444;font-weight:600">${fmtDate(p.deadline)} ${icon("warning")}</span>` : fmtDate(p.deadline);
  };
  const actions = p => {
    const view = `<a class="btn blue" href="#/employer/positions/${p.id}">${icon("visibility")} Chi tiết</a>`;
    const edit = `<a class="btn primary" href="#/employer/positions/${p.id}/edit">${icon("edit")} Chỉnh sửa</a>`;
    const close = `<button class="btn danger" data-action="close-position" data-id="${p.id}">Đóng</button>`;
    if (p.status === "Chờ duyệt") return view + edit + close;
    if (p.status === "Cần chỉnh sửa") return view + edit;
    if (p.status === "Đã duyệt") return view + `<a class="btn" href="#/employer/candidates">Ứng viên</a>` + close;
    return view;
  };
  return `${title("Vị trí OJT đã đăng", sem ? `Kỳ <strong>${sem.name}</strong> · ${allPos.length} vị trí` : "Không có kỳ active.", `<a class="btn primary" href="#/employer/create-position">${icon("add")} Tạo vị trí mới</a>`)}
  <div class="tabs" style="margin-bottom:16px">
    ${tabLabels.map(([k, l]) => `<button class="tab ${tab === k ? "active" : ""}" data-tab="positionTab" data-value="${k}">${l}${counts[k] > 0 ? ` <span style="background:${k==="pending"?"#f59e0b":k==="revision"?"#ef4444":"#e2e8f0"};color:${k==="pending"||k==="revision"?"#fff":"#64748b"};border-radius:10px;padding:1px 7px;font-size:12px;font-weight:700">${counts[k]}</span>` : ""}</button>`).join("")}
  </div>
  ${filtered.length ? table(
    ["Vị trí", "Track / Hình thức", "Quota", "Hồ sơ", "Deadline", "Trạng thái", "Thao tác"],
    filtered.map(p => `<tr>
      <td><a href="#/employer/positions/${p.id}" style="font-weight:600;color:var(--navy)">${p.title}</a><br>
        <span class="muted" style="font-size:12px">${p.department || p.company} · ${p.location}</span>
        ${p.status === "Cần chỉnh sửa" && p.adminNote ? `<br><span style="font-size:12px;color:#b91c1c">${icon("feedback")} ${p.adminNote}</span>` : ""}
      </td>
      <td>${p.track}<br><span class="muted">${p.mode}</span></td>
      <td>${p.quota}</td>
      <td>${p.applications}</td>
      <td style="white-space:nowrap">${deadlineBadge(p)}</td>
      <td>${badge(p.status)}</td>
      <td class="actions">${actions(p)}</td>
    </tr>`)
  ) : `<section class="card empty"><p>Không có vị trí nào ở trạng thái này.</p><a class="btn primary" href="#/employer/create-position">Tạo vị trí mới</a></section>`}`;
}
function employerPositionDetail(id) {
  const p = state.positions.find(x => x.id === id);
  if (!p) return `${title("Không tìm thấy vị trí","",`<a class="btn ghost" href="#/employer/positions">${icon("arrow_back")} Quay lại</a>`)}`;
  const canEdit = p.status === "Chờ duyệt" || p.status === "Cần chỉnh sửa";
  const fmtDate = d => d ? d.split("-").reverse().join("-") : "—";
  const today = new Date().toISOString().split("T")[0];
  const isExpired = p.deadline && p.deadline < today;
  const statusDesc = { "Chờ duyệt": "Đang chờ Phòng QHDN xem xét. Bạn có thể chỉnh sửa trước khi được duyệt.", "Đã duyệt": "Vị trí đã được duyệt và đang hiển thị cho sinh viên.", "Cần chỉnh sửa": "Admin yêu cầu bổ sung thông tin. Vui lòng chỉnh sửa và gửi lại.", "Đã đóng": "Vị trí đã đóng — không tiếp nhận hồ sơ mới." };
  const headerActions = `
    <a class="btn ghost" href="#/employer/positions">${icon("arrow_back")} Danh sách</a>
    ${canEdit ? `<a class="btn primary" href="#/employer/positions/${id}/edit">${icon("edit")} Chỉnh sửa</a>` : ""}
    ${p.status !== "Đã đóng" ? `<button class="btn danger" data-action="close-position" data-id="${id}">${icon("close")} Đóng vị trí</button>` : ""}
  `;
  return `${title(p.title, `${p.company} · ${p.department || ""}`, headerActions)}
  ${p.status === "Cần chỉnh sửa" ? `<div class="card" style="border-left:4px solid #f59e0b;background:#fffbeb;margin-bottom:20px;padding:14px 18px"><div style="display:flex;align-items:flex-start;gap:12px">${icon("feedback")}<div><strong style="color:#92400e">Phòng QHDN yêu cầu chỉnh sửa</strong><p style="margin:4px 0 0;color:#78350f">${p.adminNote || "Vui lòng kiểm tra và bổ sung thông tin còn thiếu."}</p></div></div></div>` : ""}
  <div style="display:grid;grid-template-columns:280px 1fr;gap:24px;align-items:start">
    <div>
      <section class="card">
        <h4 style="margin:0 0 16px;color:var(--navy)">${icon("info")} Thông tin chung</h4>
        ${[
          ["calendar_month","Kỳ OJT", p.semesterId || "—"],
          ["route","Track", p.track],
          ["work","Hình thức", p.mode],
          ["location_on","Địa điểm", p.location],
          ["group","Quota (số intern)", p.quota],
          ["assignment","Hồ sơ nhận được", p.applications],
          ["schedule","Thời lượng", p.duration || "—"],
          ["payments","Trợ cấp", p.allowance || "—"],
          ["event","Hạn chót ứng tuyển", `${fmtDate(p.deadline)}${isExpired ? ' <span style="color:#ef4444">(Đã hết hạn)</span>' : ""}`],
        ].map(([ico, label, val]) => `<div style="display:flex;align-items:flex-start;gap:10px;margin-bottom:12px;font-size:13px">
          <span style="color:#94a3b8;flex-shrink:0">${icon(ico)}</span>
          <div><div style="color:#94a3b8;font-size:11px;text-transform:uppercase;letter-spacing:.5px">${label}</div><div style="color:var(--navy);font-weight:500;margin-top:1px">${val}</div></div>
        </div>`).join("")}
      </section>
      <section class="card" style="margin-top:16px">
        <h4 style="margin:0 0 12px;color:var(--navy)">${icon("timeline")} Trạng thái</h4>
        ${badge(p.status)}
        <p style="margin:10px 0 0;font-size:13px;color:#475569">${statusDesc[p.status] || ""}</p>
        ${canEdit ? `<a class="btn primary" href="#/employer/positions/${id}/edit" style="margin-top:14px;display:inline-flex;gap:4px">${icon("edit")} Chỉnh sửa ngay</a>` : ""}
      </section>
    </div>
    <div>
      <section class="card">
        <h3 style="margin:0 0 16px;color:var(--navy)">${icon("description")} Mô tả công việc</h3>
        <p style="line-height:1.7;color:#334155">${p.description || "Chưa có mô tả."}</p>
      </section>
      <div class="grid cols-2" style="margin-top:16px">
        <section class="card">
          <h4 style="margin:0 0 12px;color:var(--navy)">${icon("star")} Kỹ năng bắt buộc</h4>
          <div style="display:flex;flex-wrap:wrap;gap:8px">${(p.skills || []).map(s => `<span class="badge" style="background:#eff6ff;color:#1d4ed8">${s}</span>`).join("") || "—"}</div>
        </section>
        <section class="card">
          <h4 style="margin:0 0 12px;color:var(--navy)">${icon("star_half")} Kỹ năng ưu tiên</h4>
          <div style="display:flex;flex-wrap:wrap;gap:8px">${(p.preferredSkills || []).map(s => `<span class="badge" style="background:#f0fdf4;color:#16a34a">${s}</span>`).join("") || "—"}</div>
        </section>
      </div>
      ${p.status === "Đã duyệt" || state.applications.some(a => a.positionId === id) ? `<section class="card" style="margin-top:16px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
          <h4 style="margin:0;color:var(--navy)">${icon("groups")} Hồ sơ ứng viên (${state.applications.filter(a => a.positionId === id).length})</h4>
          <a class="btn blue" href="#/employer/candidates">${icon("open_in_new")} Tất cả ứng viên</a>
        </div>
        ${(() => {
          const apps = state.applications.filter(a => a.positionId === id);
          if (!apps.length) return `<p class="muted" style="text-align:center;padding:20px 0">Chưa có hồ sơ ứng tuyển.</p>`;
          return apps.map(a => {
            const cvName = a.cv || "—";
            const cvType = cvName.toLowerCase().endsWith(".docx") ? "DOCX" : "PDF";
            const typeColor = cvType === "PDF" ? ["#fee2e2","#dc2626"] : ["#dbeafe","#1d4ed8"];
            return `<div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f1f5f9">
              <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(a.studentName)}&size=36&background=f37021&color=fff&rounded=true&bold=true" style="width:36px;height:36px;border-radius:50%;flex-shrink:0">
              <div style="flex:1;min-width:0">
                <div style="font-weight:600;color:var(--navy);font-size:14px">${a.studentName} <span style="font-size:12px;color:var(--muted);font-weight:400">${a.studentId}</span></div>
                <div style="display:flex;align-items:center;gap:6px;margin-top:3px">
                  <span style="background:${typeColor[0]};color:${typeColor[1]};padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700">${cvType}</span>
                  <span style="font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px">${cvName}</span>
                  <span style="font-size:12px;color:#cbd5e1">·</span>
                  <span style="font-size:12px;color:var(--muted)">${a.submittedAt}</span>
                </div>
              </div>
              ${badge(a.status)}
              <div class="actions" style="flex-shrink:0;gap:6px">
                <button class="btn ghost" data-action="view-candidate-cv" data-id="${a.cvId || ""}" data-name="${cvName}">${icon("description")} CV</button>
                <a class="btn blue" href="#/employer/candidates/${a.studentId}">${icon("person")} Chi tiết</a>
              </div>
            </div>`;
          }).join("");
        })()}
      </section>` : ""}
    </div>
  </div>`;
}
function employerEditPosition(id) {
  const p = state.positions.find(x => x.id === id);
  if (!p) return `${title("Không tìm thấy vị trí","",`<a class="btn ghost" href="#/employer/positions">${icon("arrow_back")} Quay lại</a>`)}`;
  if (p.status !== "Chờ duyệt" && p.status !== "Cần chỉnh sửa") {
    return `${title("Không thể chỉnh sửa", `Vị trí đang ở trạng thái ${p.status}.`, `<a class="btn ghost" href="#/employer/positions/${id}">${icon("arrow_back")} Quay lại</a>`)}
    <section class="card"><p>Chỉ có thể chỉnh sửa vị trí ở trạng thái <strong>Chờ duyệt</strong> hoặc <strong>Cần chỉnh sửa</strong>.</p></section>`;
  }
  const tracks = ["SE", "AI", "Business/Marketing", "Hospitality"];
  const modes = ["Hybrid", "Onsite", "Remote"];
  const notice = p.status === "Cần chỉnh sửa"
    ? `<div class="card" style="border-left:4px solid #f59e0b;background:#fffbeb;margin-bottom:20px;padding:14px 18px"><div style="display:flex;align-items:flex-start;gap:12px">${icon("feedback")}<div><strong style="color:#92400e">Ghi chú từ Phòng QHDN</strong><p style="margin:4px 0 0;color:#78350f">${p.adminNote || "Vui lòng cập nhật thông tin còn thiếu."}</p></div></div></div>` : "";
  return `${title(`Chỉnh sửa: ${p.title}`, `${badge(p.status)} · Thay đổi sẽ được gửi lại Admin duyệt.`, `<a class="btn ghost" href="#/employer/positions/${id}">${icon("arrow_back")} Hủy bỏ</a>`)}
  ${notice}
  <form class="card" data-form="edit-position" data-id="${id}">
    <h3 style="margin:0 0 20px;display:flex;align-items:center;gap:8px">${icon("edit_note")} Thông tin vị trí OJT</h3>
    <div class="form-grid">
      <label class="field"><span>Tên vị trí *</span>
        <input class="input" name="title" required value="${p.title}">
      </label>
      <label class="field"><span>Phòng ban</span>
        <input class="input" name="department" value="${p.department || ""}">
      </label>
      <label class="field"><span>Track *</span>
        <select class="select" name="track" required>
          ${tracks.map(t => `<option ${p.track === t ? "selected" : ""}>${t}</option>`).join("")}
        </select>
      </label>
      <label class="field"><span>Hình thức làm việc *</span>
        <select class="select" name="mode" required>
          ${modes.map(m => `<option ${p.mode === m ? "selected" : ""}>${m}</option>`).join("")}
        </select>
      </label>
      <label class="field"><span>Địa điểm *</span>
        <input class="input" name="location" required value="${p.location}">
      </label>
      <label class="field"><span>Số lượng intern (Quota) *</span>
        <input class="input" type="number" name="quota" required min="1" value="${p.quota}">
      </label>
      <label class="field"><span>Thời lượng thực tập</span>
        <input class="input" name="duration" placeholder="VD: 3 - 4 tháng" value="${p.duration || ""}">
      </label>
      <label class="field"><span>Trợ cấp (Allowance)</span>
        <input class="input" name="allowance" placeholder="VD: 2.000.000 VND/tháng" value="${p.allowance || ""}">
      </label>
      <label class="field"><span>Hạn chót ứng tuyển</span>
        <input class="input" type="date" name="deadline" value="${p.deadline || ""}">
      </label>
      <label class="field"><span>Kỹ năng bắt buộc</span>
        <input class="input" name="skills" placeholder="Java, Spring Boot, SQL" value="${(p.skills || []).join(", ")}">
      </label>
      <label class="field"><span>Kỹ năng ưu tiên</span>
        <input class="input" name="preferredSkills" placeholder="Docker, Redis, AWS" value="${(p.preferredSkills || []).join(", ")}">
      </label>
    </div>
    <label class="field" style="margin-top:16px"><span>Mô tả công việc *</span>
      <textarea class="input" name="description" rows="5" required style="height:auto">${p.description || ""}</textarea>
    </label>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;padding-top:20px;border-top:1px solid #e2e8f0">
      <p class="muted" style="font-size:13px;margin:0">${icon("send")} Sau khi lưu, vị trí sẽ được chuyển về trạng thái <strong>Chờ duyệt</strong> để Admin xem lại.</p>
      <div class="actions">
        <a class="btn ghost" href="#/employer/positions/${id}">Hủy bỏ</a>
        <button type="submit" class="btn primary">${icon("save")} Lưu và gửi lại duyệt</button>
      </div>
    </div>
  </form>`;
}
function employerCandidates() {
  const sem = getActiveSemester();
  const tab = query("empCandTab") || "all";
  const jobFilter = query("empCandJob") || "";
  const searchQ = query("empCandSearch").toLowerCase();

  // F11.9: only own company's applications in active semester
  const companyApps = state.applications.filter(a =>
    a.company === "FPT Software" && (!sem || !a.semesterId || a.semesterId === sem.id)
  );
  const companyPositions = state.positions.filter(p =>
    p.company === "FPT Software" && (!sem || p.semesterId === sem.id)
  );

  // F11.5 + F11.6: apply filters
  let filtered = companyApps;
  if (tab !== "all") filtered = filtered.filter(a => a.status === tab);
  if (jobFilter) filtered = filtered.filter(a => a.positionId === jobFilter);
  if (searchQ) filtered = filtered.filter(a =>
    `${a.studentName} ${a.studentId} ${a.positionTitle}`.toLowerCase().includes(searchQ)
  );

  const statusTabs = [
    ["all","Tất cả"], ["Mới nộp","Mới nộp"], ["Đã xem","Đã xem"],
    ["Shortlist","Shortlist"], ["Phỏng vấn","Phỏng vấn"],
    ["Accepted","Đã nhận"], ["Rejected","Từ chối"],
  ];
  const tabBar = `<div class="tab-bar" style="margin-bottom:16px">${statusTabs.map(([k, label]) => {
    const cnt = k === "all" ? companyApps.length : companyApps.filter(a => a.status === k).length;
    return `<button class="tab-btn ${tab === k ? "active" : ""}" data-action="set-emp-cand-tab" data-tab="${k}">${label} <span style="background:${tab===k?"rgba(255,255,255,.25)":"#e2e8f0"};color:${tab===k?"#fff":"#475569"};padding:1px 7px;border-radius:99px;font-size:11px;font-weight:600;margin-left:4px">${cnt}</span></button>`;
  }).join("")}</div>`;

  const rows = filtered.map(a => {
    const cvName = a.cv || "—";
    const cvType = cvName.toLowerCase().endsWith(".docx") ? "DOCX" : "PDF";
    const typeColor = cvType === "PDF" ? ["#fee2e2","#dc2626"] : ["#dbeafe","#1d4ed8"];
    return `<tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(a.studentName)}&size=36&background=f37021&color=fff&rounded=true&bold=true" style="width:36px;height:36px;border-radius:50%;flex-shrink:0">
          <div><strong style="color:var(--navy)">${a.studentName}</strong><br><span style="color:var(--muted);font-size:12px">${a.studentId}</span></div>
        </div>
      </td>
      <td style="font-size:13px;max-width:180px">${a.positionTitle}</td>
      <td>
        <div style="display:flex;align-items:center;gap:5px">
          <span style="background:${typeColor[0]};color:${typeColor[1]};padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700">${cvType}</span>
          <span style="font-size:12px;color:var(--muted);max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${cvName}</span>
        </div>
      </td>
      <td style="font-size:12px;color:var(--muted)">${a.submittedAt}</td>
      <td>${badge(a.status)}</td>
      <td class="actions" style="gap:6px">
        <button class="btn ghost" data-action="view-candidate-cv" data-id="${a.cvId||""}" data-name="${cvName}">${icon("description")} CV</button>
        <a class="btn blue" href="#/employer/candidates/${a.studentId}">${icon("person")} Chi tiết</a>
      </td>
    </tr>`;
  });

  const newCount = companyApps.filter(a => a.status === "Mới nộp").length;
  const shortCount = companyApps.filter(a => a.status === "Shortlist").length;
  const acceptCount = companyApps.filter(a => a.status === "Accepted").length;

  return `${title("Hồ sơ ứng viên", `Kỳ ${sem?.name || "—"} · F11.1/F11.5/F11.6/F11.7/F11.8`)}
  ${kpis([
    { label: "Tổng ứng viên", value: companyApps.length, note: "kỳ active" },
    { label: "Mới nộp", value: newCount, note: "chờ xem xét" },
    { label: "Shortlist", value: shortCount, note: "F11.7" },
    { label: "Đã nhận", value: acceptCount, note: "F11.8" },
  ])}
  ${tabBar}
  <div class="toolbar">
    <input class="input" data-search="empCandSearch" placeholder="Tìm tên, mã SV, vị trí..." value="${query("empCandSearch")}">
    <select class="select" data-search="empCandJob" style="width:auto;min-width:200px">
      <option value="">Tất cả vị trí</option>
      ${companyPositions.map(p => `<option value="${p.id}" ${jobFilter === p.id ? "selected" : ""}>${p.title}</option>`).join("")}
    </select>
  </div>
  ${rows.length
    ? table(["Ứng viên","Vị trí","CV","Ngày nộp","Trạng thái","Thao tác"], rows)
    : `<section class="card empty"><p>Không có hồ sơ nào phù hợp với bộ lọc.</p></section>`}`;
}
function candidateButtons(a) {
  if (!a) return "";
  const s = a.status;
  const cb = (status, label, cls = "") =>
    `<button class="btn ${cls}" data-action="candidate-status" data-id="${a.id}" data-status="${status}">${label}</button>`;
  if (s === "Mới nộp")         return cb("Đã xem","Đánh dấu đã xem") + cb("Shortlist","Shortlist","blue") + cb("Rejected","Từ chối","danger");
  if (s === "Đã xem")          return cb("Shortlist","Shortlist","blue") + cb("Rejected","Từ chối","danger");
  if (s === "Shortlist")       return `<button class="btn blue" data-action="invite-interview" data-id="${a.id}">${icon("event")} Mời phỏng vấn</button>` + cb("Rejected","Từ chối","danger");
  if (s === "Phỏng vấn")      return cb("Chờ SV xác nhận","Gửi offer","green") + cb("Rejected","Từ chối","danger");
  if (s === "Chờ SV xác nhận") return `<span style="color:var(--muted);font-size:13px;display:flex;align-items:center;gap:4px">${icon("hourglass_empty")} Chờ sinh viên xác nhận</span>`;
  if (s === "Accepted")        return `<span style="color:#16a34a;display:flex;align-items:center;gap:4px">${icon("check_circle")} Đã nhận</span>`;
  if (s === "Rejected")        return `<span style="color:#dc2626;display:flex;align-items:center;gap:4px">${icon("cancel")} Đã từ chối</span>`;
  return "";
}
function employerCandidateDetail(studentIdParam) {
  const s = state.students.find(x => x.id === studentIdParam);
  if (!s) return `${title("Không tìm thấy ứng viên","",`<a class="btn ghost" href="#/employer/candidates">${icon("arrow_back")} Quay lại</a>`)}`;

  // F11.9: only show application belonging to own company's positions
  const a = state.applications.find(x =>
    x.studentId === studentIdParam &&
    state.positions.find(p => p.id === x.positionId && p.company === "FPT Software")
  );

  const cvObj = a?.cvId ? state.cvs.find(c => c.id === a.cvId) : null;
  const cvName = a?.cv || "CV.pdf";
  const cvType = cvObj?.type || (cvName.toLowerCase().endsWith(".docx") ? "DOCX" : "PDF");
  const cvSize = cvObj?.size || "—";
  const typeColor = cvType === "PDF" ? { bg: "#fee2e2", text: "#dc2626" } : { bg: "#dbeafe", text: "#1d4ed8" };

  const positionApplied = a ? state.positions.find(p => p.id === a.positionId) : null;

  return `${title("Chi tiết ứng viên", `${s.name} · ${s.id}`, `<a class="btn ghost" href="#/employer/candidates">${icon("arrow_back")} Danh sách ứng viên</a>`)}
  <div style="display:grid;grid-template-columns:340px 1fr;gap:24px;align-items:start">

    <!-- LEFT: Student profile + CV + Cover Letter -->
    <div style="display:flex;flex-direction:column;gap:16px">

      <!-- F11.2: Student Profile -->
      <section class="card">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px;padding-bottom:18px;border-bottom:1px solid #f1f5f9">
          <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(s.name)}&size=60&background=f37021&color=fff&rounded=true&bold=true" style="width:60px;height:60px;border-radius:50%;flex-shrink:0">
          <div>
            <h3 style="margin:0 0 3px;color:var(--navy)">${s.name}</h3>
            <p style="margin:0;font-size:13px;color:var(--muted)">${s.id} · ${s.major}</p>
            <p style="margin:2px 0 0;font-size:12px;color:var(--muted)">${icon("location_on")} ${s.campus}</p>
          </div>
        </div>
        ${[
          ["email","Email", s.email],
          ["phone","Điện thoại", s.phone || "—"],
          ["school","Khoá học", s.academicYear || "—"],
          ["route","Track", s.track || "—"],
        ].map(([ico,lbl,val]) => `
          <div style="display:flex;gap:10px;margin-bottom:10px;font-size:13px">
            <span style="color:#94a3b8;width:18px;flex-shrink:0">${icon(ico)}</span>
            <div><span style="color:#94a3b8;font-size:11px;font-weight:600;text-transform:uppercase">${lbl}</span><br><span style="color:var(--navy);font-weight:500">${val}</span></div>
          </div>`).join("")}
        ${s.skills?.length ? `
          <div style="margin-top:12px;padding-top:12px;border-top:1px solid #f1f5f9">
            <div style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px">Kỹ năng</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">${s.skills.map(sk => `<span style="background:#eff6ff;color:#1d4ed8;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:500">${sk}</span>`).join("")}</div>
          </div>` : ""}
        ${s.linkedin || s.github ? `
          <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
            ${s.linkedin ? `<a href="${s.linkedin}" target="_blank" class="btn ghost" style="font-size:12px">${icon("link")} LinkedIn</a>` : ""}
            ${s.github ? `<a href="${s.github}" target="_blank" class="btn ghost" style="font-size:12px">${icon("code")} GitHub</a>` : ""}
          </div>` : ""}
      </section>

      <!-- F11.2 + F11.3: CV submitted -->
      ${a ? `<section class="card">
        <div style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:12px">CV ứng tuyển</div>
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
          <div style="width:42px;height:42px;background:${typeColor.bg};border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:${typeColor.text}">${icon("description")}</div>
          <div style="flex:1;min-width:0">
            <div style="font-weight:600;color:var(--navy);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${cvName}</div>
            <div style="display:flex;gap:6px;align-items:center;margin-top:3px">
              <span style="background:${typeColor.bg};color:${typeColor.text};padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700">${cvType}</span>
              <span style="font-size:12px;color:var(--muted)">${cvSize}</span>
            </div>
          </div>
        </div>
        <div class="actions">
          <button class="btn ghost" data-action="view-candidate-cv" data-id="${a.cvId||""}" data-name="${cvName}">${icon("visibility")} Xem</button>
          <button class="btn ghost" data-action="download-cv" data-id="${a.cvId||""}" data-name="${cvName}">${icon("download")} Tải xuống</button>
        </div>
      </section>` : ""}

      <!-- F11.2: Cover Letter -->
      ${a?.coverLetter ? `<section class="card">
        <div style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:10px">Cover Letter</div>
        <p style="margin:0;font-size:13px;font-style:italic;color:#374151;line-height:1.75;background:#f8fafc;padding:14px;border-radius:10px">"${a.coverLetter}"</p>
      </section>` : ""}
    </div>

    <!-- RIGHT: Application status + actions + AI match + BU -->
    <div style="display:flex;flex-direction:column;gap:16px">

      <!-- Application info -->
      ${a ? `<section class="card">
        <h4 style="margin:0 0 14px;color:var(--navy)">${icon("assignment")} Thông tin ứng tuyển</h4>
        ${[
          ["work","Vị trí", positionApplied?.title || a.positionTitle],
          ["business","Công ty", a.company],
          ["calendar_today","Ngày nộp", a.submittedAt],
          ["inbox","Kỳ OJT", state.semesters.find(sm => sm.id === a.semesterId)?.name || a.semesterId || "—"],
        ].map(([ico,lbl,val]) => `
          <div style="display:flex;gap:10px;margin-bottom:10px;font-size:13px">
            <span style="color:#94a3b8;width:18px">${icon(ico)}</span>
            <div><span style="color:#94a3b8;font-size:11px;font-weight:600;text-transform:uppercase">${lbl}</span><br><span style="color:var(--navy);font-weight:500">${val}</span></div>
          </div>`).join("")}
      </section>` : `<section class="card empty"><p>Ứng viên chưa nộp hồ sơ vào vị trí của công ty bạn.</p></section>`}

      <!-- F11.4: Update Application Status -->
      ${a ? `<section class="card">
        <h4 style="margin:0 0 14px;color:var(--navy)">${icon("tune")} Xử lý hồ sơ — F11.4</h4>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <div>
            <div style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;margin-bottom:4px">Trạng thái hiện tại</div>
            ${badge(a.status)}
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">${candidateButtons(a)}</div>
      </section>` : ""}

      <!-- AI Skill Match -->
      <section class="card" style="border:2px solid var(--fpt-orange);background:linear-gradient(135deg,#fffaf5,#fff)">
        <h4 style="color:var(--fpt-orange);display:flex;align-items:center;gap:8px;margin:0 0 14px">${icon("auto_awesome")} AI Skill Match</h4>
        <div style="display:flex;align-items:center;gap:20px">
          <div style="width:76px;height:76px;border-radius:50%;border:6px solid #10b981;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;color:#10b981;flex-shrink:0">92%</div>
          <p style="margin:0;font-size:13px;line-height:1.65;color:#374151"><strong>Đánh giá AI:</strong> Ứng viên đáp ứng tốt yêu cầu <em>Java, Spring Boot</em>. Từng làm leader dự án Capstone, phù hợp tiêu chí teamwork của vị trí.</p>
        </div>
      </section>

      <!-- Internal BU Assignment (FPT Software only) -->
      ${a?.company === "FPT Software" ? `<section class="card" style="border:2px solid var(--fpt-blue)">
        <h4 style="color:var(--fpt-blue);display:flex;align-items:center;gap:8px;margin:0 0 14px">${icon("account_tree")} Phân công nội bộ</h4>
        <form data-form="assign-bu" data-id="${a.id}">
          <label class="field" style="margin-bottom:12px"><span>Business Unit (BU)</span>
            <select class="select" name="bu">
              <option value="">— Chưa phân BU —</option>
              ${fsoftBUs.map(bu => `<option value="${bu}" ${a.assignedBU === bu ? "selected" : ""}>${bu}</option>`).join("")}
            </select>
          </label>
          <label class="field" style="margin-bottom:16px"><span>Loại thực tập</span>
            <div style="display:flex;gap:16px;margin-top:8px">
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="radio" name="internType" value="Thực tập Doanh Nghiệp" ${!a.internType || a.internType==="Thực tập Doanh Nghiệp" ? "checked" : ""}> Thực tập Doanh Nghiệp</label>
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="radio" name="internType" value="Thực tập Tập Trung" ${a.internType==="Thực tập Tập Trung" ? "checked" : ""}> Thực tập Tập Trung</label>
            </div>
          </label>
          ${a.assignedBU ? `<p style="margin-bottom:12px;font-size:13px">${icon("check_circle")} Đã phân: ${badge(a.assignedBU)} — ${a.internType || "Thực tập Doanh Nghiệp"}</p>` : ""}
          <button class="btn primary" type="submit">${icon("save")} Lưu phân công</button>
        </form>
      </section>` : ""}
    </div>
  </div>`;
}
function employerInterviews() {
  return `${title("Quản lý phỏng vấn", "Nhập kết quả phỏng vấn cho ứng viên.")}
  <div class="tabs"><button class="tab active">Lịch phỏng vấn</button><button class="tab">Chờ kết quả</button><button class="tab">Đã hoàn tất</button></div>
  ${table(["Ứng viên", "Vị trí", "Thời gian", "Hình thức", "Trạng thái", "Thao tác"], state.interviews.map(i => `<tr><td>${i.studentName}</td><td>${i.company} / ${i.position}</td><td>${i.time}</td><td>${i.mode}</td><td>${badge(i.result || i.status)}</td><td><button class="btn blue" data-action="interview-result" data-id="${i.id}">Nhập kết quả</button></td></tr>`))}`;
}
function employerAcceptedStudents() {
  const accepted = state.applications.filter(a => a.status === "Accepted");
  return `${title("Sinh viên đã nhận", "Danh sách sinh viên được doanh nghiệp accept.")}${accepted.length ? table(["Sinh viên", "Vị trí", "Công ty", "Trạng thái"], accepted.map(a => `<tr><td>${a.studentName}</td><td>${a.positionTitle}</td><td>${a.company}</td><td>${badge(a.status)}</td></tr>`)) : `<section class="card empty">Chưa có sinh viên accepted.</section>`}`;
}
function employerEvaluations() {
  const ev = state.evaluations[0];
  return `${title("Đánh giá sinh viên", "Form mentor đánh giá sinh viên OJT.")}
  <form class="card" data-form="evaluation"><div class="form-grid">${["technical:Kỹ năng chuyên môn", "attitude:Thái độ làm việc", "communication:Giao tiếp", "teamwork:Làm việc nhóm"].map(x => { const [k, l] = x.split(":"); return `<label class="field"><span>${l}</span><input class="input" type="number" min="1" max="5" name="${k}" value="${ev[k]}"></label>` }).join("")}<label class="field"><span>Kết quả đề xuất</span><select class="select" name="recommendation"><option ${ev.recommendation === "Đạt" ? "selected" : ""}>Đạt</option><option>Cần cải thiện</option><option>Không đạt</option></select></label></div><label class="field" style="margin-top:12px"><span>Nhận xét mentor</span><textarea name="comment" rows="4">${ev.comment}</textarea></label><br><div class="actions"><button class="btn" name="mode" value="draft">Lưu nháp</button><button class="btn primary" name="mode" value="send">Gửi đánh giá cho Phòng QHDN</button></div><p>Trạng thái: ${badge(ev.status)}</p></form>`;
}

function renderAdmin() {
  const parts = route.split("/");
  const page = parts[2] || "dashboard";
  if (page === "students" && parts[3]) return adminStudentDetail(parts[3]);
  if (page === "semesters" && parts[3]) return adminSemesterDetail(parts[3]);
  if (page === "companies" && parts[3]) return parts[4] === "edit" ? adminEditCompany(parts[3]) : adminCompanyDetail(parts[3]);
  const map = {
    dashboard: adminDashboard, semesters: adminSemesters, "import-students": adminImportStudents,
    "import-validation": adminImportValidation, students: adminStudents, "major-rules": adminMajorRules,
    companies: adminCompanies, "company-approval": adminCompanyApproval, "quota-approval": adminQuotaApproval,
    "position-approval": adminPositionApproval, "registration-period": adminRegistrationPeriod,
    "registration-monitoring": adminRegistrationMonitoring, matching: adminMatching,
    "ojt-tracking": adminOjtTracking, "reports-history": adminReportsHistory,
  };
  return (map[page] || adminDashboard)();
}
function adminDashboard() {
  return `${title("Dashboard Phòng Quan hệ Doanh nghiệp", "Điều phối toàn bộ kỳ OJT Summer 2026.")}
  ${kpis([{ label: "Sinh viên imported", value: state.app.importedStudents ? "496" : "0/496", note: "Từ file đủ điều kiện" }, { label: "Doanh nghiệp tham gia", value: state.companies.filter(c => c.status.includes("tham gia") || c.status === "Đã duyệt").length, note: "Trong kỳ active" }, { label: "Quota đã duyệt", value: state.quotas.filter(q => q.status === "Đã duyệt").reduce((s, q) => s + q.approved, 0), note: "Tổng approved" }, { label: "Hồ sơ đăng ký", value: state.applications.length, note: "Theo dõi realtime mock" }])}
  <div class="grid cols-2" style="margin-top:16px"><section class="card"><h3>Cảnh báo cần xử lý</h3><p>${badge("Chờ duyệt")} ${state.positions.filter(p => p.status === "Chờ duyệt").length} vị trí OJT</p><p>${badge("Chờ duyệt")} ${state.quotas.filter(q => q.status === "Chờ duyệt").length} quota doanh nghiệp</p><p>${badge("Cần nhắc nhở")} Sinh viên thiếu CV: DM170003</p></section><section class="card"><h3>Thao tác nhanh</h3><div class="actions"><a class="btn primary" href="#/admin/import-students">Import sinh viên</a><a class="btn blue" href="#/admin/position-approval">Duyệt vị trí</a><a class="btn" href="#/admin/matching">Matching placement</a></div></section></div>`;
}
function adminSemesters() {
  const active = state.semesters.find(s => s.status === "Active");
  return `${title("Quản lý học kỳ OJT", "Chỉ một kỳ active tại một thời điểm.", `<button class="btn primary" data-action="create-semester-modal">${icon("add")} Tạo kỳ mới</button>`)}
  ${active ? `<div class="card" style="border-left:4px solid #10b981;margin-bottom:20px">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div><h3 style="margin:0 0 4px;color:#065f46">${icon("calendar_month")} Kỳ đang active: ${active.name}</h3>
        <p style="margin:0;color:#047857">${active.startDate} → ${active.endDate} · ${active.students} sinh viên · ${active.placements} placement</p></div>
      <button class="btn danger" data-action="semester-status" data-id="${active.id}" data-status="Closed">Đóng kỳ này</button>
    </div>
  </div>` : `<div class="card" style="border-left:4px solid #f59e0b;margin-bottom:20px;color:#92400e"><p>${icon("warning")} Hiện không có kỳ OJT nào đang active.</p></div>`}
  ${table(["Học kỳ", "Thời gian", "Trạng thái", "Sinh viên", "Placement", "Thao tác"], state.semesters.map(s => {
    let btns = "";
    if (s.status === "Draft") btns = `<button class="btn green" data-action="activate-semester" data-id="${s.id}">Kích hoạt</button><button class="btn danger" data-action="delete-semester" data-id="${s.id}">Xóa</button>`;
    else if (s.status === "Active") btns = `<button class="btn danger" data-action="semester-status" data-id="${s.id}" data-status="Closed">Đóng kỳ</button><a class="btn blue" href="#/admin/semesters/${s.id}">Chi tiết</a>`;
    else btns = `<a class="btn ghost" href="#/admin/semesters/${s.id}">Xem lịch sử</a><button class="btn danger" data-action="delete-semester-data" data-id="${s.id}">Xóa dữ liệu</button>`;
    return `<tr><td><strong>${s.name}</strong></td><td>${s.startDate} → ${s.endDate}</td><td>${badge(s.status)}</td><td>${s.students}</td><td>${s.placements}</td><td class="actions">${btns}</td></tr>`;
  }))}`;
}
function adminSemesterDetail(id) {
  const sem = state.semesters.find(s => s.id === id);
  if (!sem) return `${title("Không tìm thấy học kỳ", `ID "${id}" không tồn tại.`, `<a class="btn ghost" href="#/admin/semesters">${icon("arrow_back")} Quay lại</a>`)}`;
  const semPositions = state.positions.filter(p => p.semesterId === id);
  const semApps = state.applications.filter(a => a.semesterId === id);
  const semCompanies = state.companies.filter(c => c.semesterId === id);
  const isHistorical = sem.status === "Closed";
  const isDraft = sem.status === "Draft";
  const headerActions = `<a class="btn ghost" href="#/admin/semesters">${icon("arrow_back")} Quay lại</a>${isHistorical ? `<button class="btn danger" data-action="delete-semester-data" data-id="${id}">Xóa dữ liệu kỳ này</button>` : ""}`;
  const contextBanner = isHistorical
    ? `<div class="card" style="border-left:4px solid #6366f1;margin-bottom:20px;background:#f5f3ff"><div style="display:flex;align-items:center;gap:12px">${icon("history")}<div><strong style="color:#4338ca">Dữ liệu lịch sử — Kỳ đã đóng</strong><p style="margin:4px 0 0;color:#6366f1">Chỉ Admin mới có thể xem dữ liệu này. Sinh viên và Doanh nghiệp không thể truy cập dữ liệu kỳ cũ (F02.8).</p></div></div></div>`
    : isDraft ? `<div class="card" style="border-left:4px solid #94a3b8;margin-bottom:20px;color:#64748b"><p>${icon("edit_note")} Kỳ Draft — chưa active, chưa có dữ liệu sinh viên và vị trí.</p></div>` : "";
  return `${title(`Chi tiết kỳ OJT: ${sem.name}`, `${sem.startDate} → ${sem.endDate} · ${badge(sem.status)}`, headerActions)}
  ${contextBanner}
  ${kpis([
    { label: "Sinh viên", value: sem.students, note: "Đã import vào kỳ" },
    { label: "Placement", value: sem.placements, note: "Sinh viên đã có placement" },
    { label: "Vị trí OJT", value: semPositions.length, note: "Tổng vị trí đăng ký" },
    { label: "Doanh nghiệp", value: semCompanies.length, note: "Tham gia kỳ này" },
  ])}
  <section class="card" style="margin-top:16px">
    <h3>${icon("business")} Doanh nghiệp tham gia (${semCompanies.length})</h3>
    ${semCompanies.length ? table(["Công ty", "Ngành", "Track", "Quota", "Ngày tham gia", "Trạng thái"], semCompanies.map(c => `<tr><td><strong>${c.name}</strong></td><td>${c.industry}</td><td>${c.tracks}</td><td>${c.quota}</td><td>${c.joinedAt}</td><td>${badge(c.status)}</td></tr>`)) : `<p class="muted">Không có doanh nghiệp nào trong kỳ này.</p>`}
  </section>
  <section class="card" style="margin-top:16px">
    <h3>${icon("work")} Vị trí OJT trong kỳ (${semPositions.length})</h3>
    ${semPositions.length ? table(["Vị trí", "Công ty", "Track", "Mode", "Quota", "Hồ sơ", "Trạng thái"], semPositions.map(p => `<tr><td><strong>${p.title}</strong></td><td>${p.company}</td><td>${p.track}</td><td>${p.mode}</td><td>${p.quota}</td><td>${p.applications}</td><td>${badge(p.status)}</td></tr>`)) : `<p class="muted">Chưa có vị trí nào được gắn với kỳ này.</p>`}
  </section>
  ${semApps.length ? `<section class="card" style="margin-top:16px">
    <h3>${icon("assignment")} Hồ sơ đăng ký (${semApps.length})</h3>
    ${table(["Sinh viên", "Vị trí", "Công ty", "Ngày nộp", "Trạng thái"], semApps.map(a => `<tr><td>${a.studentName}<br><span class="muted">${a.studentId}</span></td><td>${a.positionTitle}</td><td>${a.company}</td><td>${a.submittedAt}</td><td>${badge(a.status)}</td></tr>`))}
  </section>` : ""}`;
}
function adminImportStudents() {
  return `${title("Import sinh viên đủ điều kiện OJT", "Upload file mock và kiểm tra trước khi import.")}
  <section class="card"><div class="toolbar"><button class="btn" data-action="mock-toast" data-message="Đã mô phỏng tải template import.">${icon("download")}Tải template import</button><label class="btn ghost">${icon("upload_file")}Chọn file<input type="file" data-file="importFile" hidden></label><a class="btn primary" href="#/admin/import-validation">Tiếp tục kiểm tra dữ liệu</a></div><p id="import-file-name" class="muted">File mẫu: eligible_students_summer_2026.xlsx</p><p>496 dòng hợp lệ dự kiến, 12 dòng cần kiểm tra, 3 dòng trùng dữ liệu.</p></section>`;
}
function adminImportValidation() {
  const tab = query("importTab") || "Tất cả";
  const samples = [
    ["SE170001", "Nguyễn Minh Anh", "Hợp lệ"], ["AI170002", "Trần Quốc Huy", "Hợp lệ"], ["DM170003", "Phạm Gia Bảo", "Có lỗi"], ["SE170001", "Nguyễn Minh Anh", "Trùng dữ liệu"], ["HM170004", "Võ Khánh Linh", "Chưa đủ điều kiện"],
  ].filter(r => tab === "Tất cả" || r[2] === tab);
  return `${title("Kiểm tra dữ liệu import", "Xác thực dữ liệu trước khi ghi vào kỳ active.")}
  <div class="tabs">${["Tất cả", "Hợp lệ", "Có lỗi", "Trùng dữ liệu", "Chưa đủ điều kiện"].map(t => `<button class="tab ${tab === t ? "active" : ""}" data-tab="importTab" data-value="${t}">${t}</button>`).join("")}</div>
  <div class="actions" style="margin-bottom:16px"><button class="btn primary" data-action="confirm-import">Import dữ liệu hợp lệ</button><button class="btn" data-action="mock-toast" data-message="Đã mô phỏng tải báo cáo lỗi.">Tải báo cáo lỗi</button></div>
  ${table(["Mã SV", "Họ tên", "Kết quả"], samples.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${badge(r[2])}</td></tr>`))}`;
}
function adminStudents() {
  // F13.3: search by name, ID, email, major
  const q = query("adminStudentSearch").toLowerCase();
  const majorFilter = query("adminMajor");
  const campusFilter = query("adminCampus");
  const semFilter = query("adminStudentSem");

  // F13.6: filter by semester via applications
  let rows = state.students.filter(s =>
    `${s.id} ${s.name} ${s.email || ""} ${s.major}`.toLowerCase().includes(q)
  );
  if (majorFilter) rows = rows.filter(s => s.major === majorFilter);
  if (campusFilter) rows = rows.filter(s => s.campus === campusFilter);
  if (semFilter) rows = rows.filter(s =>
    state.applications.some(a => a.studentId === s.id && a.semesterId === semFilter)
  );

  const total = state.students.length;
  const hasCV = state.students.filter(s => s.cvStatus === "Đã có CV").length;
  const registered = state.students.filter(s => s.registration === "Đã đăng ký").length;
  const needsAttention = state.students.filter(s => /Cần nhắc|Cần matching/.test(s.status)).length;

  const majors = [...new Set(state.students.map(s => s.major))].sort();
  const campuses = [...new Set(state.students.map(s => s.campus))].sort();

  return `${title("Danh sách sinh viên OJT", "F13.1 / F13.3 / F13.5 / F13.6")}
  ${kpis([
    { label: "Tổng sinh viên", value: total, note: "đã import" },
    { label: "Đã có CV", value: hasCV, note: `${Math.round(hasCV/total*100)}%` },
    { label: "Đã đăng ký", value: registered, note: "có application" },
    { label: "Cần xử lý", value: needsAttention, note: "cần nhắc / matching" },
  ])}

  <div class="toolbar" style="flex-wrap:wrap;gap:8px">
    <input class="input" data-search="adminStudentSearch" placeholder="Tìm mã SV, tên, email, ngành..." value="${query("adminStudentSearch")}" style="min-width:220px">
    <select class="select" data-search="adminMajor" style="width:auto">
      <option value="">Tất cả ngành</option>
      ${majors.map(m => `<option value="${m}" ${majorFilter===m?"selected":""}>${m}</option>`).join("")}
    </select>
    <select class="select" data-search="adminCampus" style="width:auto">
      <option value="">Tất cả campus</option>
      ${campuses.map(c => `<option value="${c}" ${campusFilter===c?"selected":""}>${c}</option>`).join("")}
    </select>
    <select class="select" data-search="adminStudentSem" style="width:auto">
      <option value="">Tất cả kỳ</option>
      ${state.semesters.map(s => `<option value="${s.id}" ${semFilter===s.id?"selected":""}>${s.name}</option>`).join("")}
    </select>
    <button class="btn ghost" data-action="export-students">${icon("download")} Xuất CSV</button>
  </div>

  <div style="font-size:13px;color:var(--muted);margin-bottom:8px">Hiển thị <strong>${rows.length}</strong> / ${total} sinh viên</div>

  ${rows.length ? table(
    ["Mã SV","Họ tên","Ngành","Campus","Track","CV","Đăng ký","Trạng thái","Thao tác"],
    rows.map(s => `<tr>
      <td style="font-family:monospace;font-size:13px">${s.id}</td>
      <td><strong style="color:var(--navy)">${s.name}</strong><br><span style="font-size:11px;color:var(--muted)">${s.email||"—"}</span></td>
      <td style="font-size:13px">${s.major}</td>
      <td style="font-size:13px">${s.campus}</td>
      <td style="font-size:13px">${s.track}</td>
      <td>${badge(s.cvStatus)}</td>
      <td style="font-size:13px">${s.registration}</td>
      <td>${badge(s.status)}</td>
      <td class="actions" style="gap:5px">
        <a class="btn blue" href="#/admin/students/${s.id}" style="padding:5px 10px;font-size:12px">${icon("person")} Chi tiết</a>
        <button class="btn ghost" data-action="remind-cv" data-id="${s.id}" style="padding:5px 10px;font-size:12px">${icon("notifications")} Nhắc</button>
      </td>
    </tr>`)
  ) : `<section class="card empty"><p>Không có sinh viên nào phù hợp với bộ lọc.</p></section>`}`;
}
function selectFilter(key, options) {
  return `<select class="select" data-search="${key}">${options.map(o => `<option value="${o}" ${query(key) === o ? "selected" : ""}>${o || "Tất cả"}</option>`).join("")}</select>`;
}
function adminStudentDetail(id) {
  // F13.2: Full student profile for admin
  const s = state.students.find(x => x.id === id);
  if (!s) return `${title("Không tìm thấy sinh viên", `Mã SV "${id}" không tồn tại.`, `<a class="btn" href="#/admin/students">&larr; Quay lại</a>`)}`;
  const apps = state.applications.filter(a => a.studentId === id).sort((a,b) => b.submittedAt.localeCompare(a.submittedAt));
  const intv = state.interviews.filter(i => i.studentId === id);
  const plc = state.placements.filter(p => p.studentId === id);
  const ev = (state.evaluations || []).filter(e => e.studentId === id);

  const skillChips = (s.skills || []).map(sk => `<span style="background:#eff6ff;color:#1d4ed8;border-radius:99px;padding:3px 10px;font-size:12px;font-weight:500">${sk}</span>`).join(" ");

  // F13.4: Group applications by semester
  const semAppMap = {};
  apps.forEach(a => { if (!semAppMap[a.semesterId]) semAppMap[a.semesterId] = []; semAppMap[a.semesterId].push(a); });
  const appsBySem = Object.entries(semAppMap).map(([semId, semApps]) => {
    const sem = state.semesters.find(x => x.id === semId);
    return `<div style="margin-bottom:16px">
      <div style="font-weight:600;color:var(--navy);margin-bottom:8px;font-size:14px">${icon("calendar_month")} ${sem?.name || semId}</div>
      ${table(["Vị trí","Công ty","CV","Ngày nộp","Trạng thái"], semApps.map(a => `<tr>
        <td style="font-size:13px">${a.positionTitle}</td><td style="font-size:13px">${a.company}</td>
        <td style="font-size:12px;color:var(--muted)">${a.cv || "—"}</td>
        <td style="font-size:12px;color:var(--muted)">${a.submittedAt}</td>
        <td>${badge(a.status)}</td></tr>`))}
    </div>`;
  }).join("") || `<p class="muted">Chưa có đăng ký nào.</p>`;

  return `${title(s.name, `${s.id} — ${s.major} — ${s.campus}`,
    `<a class="btn ghost" href="#/admin/students">${icon("arrow_back")} Quay lại</a>
     <button class="btn" data-action="remind-cv" data-id="${id}">${icon("notifications")} Nhắc upload CV</button>
     <button class="btn blue" data-action="suggest-match" data-id="${id}">${icon("hub")} Gợi ý matching</button>`)}

  <div class="grid cols-3" style="margin-bottom:16px">
    <section class="card" style="grid-column:span 2">
      <h3>${icon("badge")} Thông tin cá nhân — F13.2</h3>
      <div class="grid cols-2" style="gap:8px 24px;margin-top:12px">
        <p style="margin:0"><strong>Mã SV:</strong> <span style="font-family:monospace">${s.id}</span></p>
        <p style="margin:0"><strong>Họ tên:</strong> ${s.name}</p>
        <p style="margin:0"><strong>Ngành:</strong> ${s.major}</p>
        <p style="margin:0"><strong>Campus:</strong> ${s.campus}</p>
        <p style="margin:0"><strong>Track:</strong> ${s.track}</p>
        <p style="margin:0"><strong>Khóa học:</strong> ${s.academicYear || "—"}</p>
        <p style="margin:0"><strong>Email:</strong> <a href="mailto:${s.email}">${s.email || "—"}</a></p>
        <p style="margin:0"><strong>SĐT:</strong> ${s.phone || "—"}</p>
      </div>
      ${skillChips ? `<div style="margin-top:14px"><strong style="font-size:13px">Kỹ năng:</strong><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${skillChips}</div></div>` : ""}
      ${(s.linkedin || s.github || s.portfolio) ? `<div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
        ${s.linkedin ? `<a href="${s.linkedin}" target="_blank" class="btn ghost" style="font-size:12px;padding:4px 10px">${icon("link")} LinkedIn</a>` : ""}
        ${s.github ? `<a href="${s.github}" target="_blank" class="btn ghost" style="font-size:12px;padding:4px 10px">${icon("code")} GitHub</a>` : ""}
        ${s.portfolio ? `<a href="${s.portfolio}" target="_blank" class="btn ghost" style="font-size:12px;padding:4px 10px">${icon("open_in_new")} Portfolio</a>` : ""}
      </div>` : ""}
    </section>
    <div style="display:flex;flex-direction:column;gap:12px">
      <section class="card">
        <h3>${icon("description")} Trạng thái OJT</h3>
        <p style="margin:6px 0 4px"><strong>CV:</strong> ${badge(s.cvStatus)}</p>
        <p style="margin:4px 0"><strong>Đăng ký:</strong> ${s.registration}</p>
        <p style="margin:4px 0"><strong>Trạng thái:</strong> ${badge(s.status)}</p>
        <p style="margin:4px 0"><strong>Import:</strong> ${s.imported ? badge("Đã import") : badge("Chưa import")}</p>
      </section>
      <section class="card">
        <h3>${icon("verified")} Placement</h3>
        ${plc.length ? plc.map(p => `<p style="margin:4px 0"><strong>${p.company}</strong><br><span style="font-size:12px">Mentor: ${p.mentor}</span><br>${badge(p.status)}</p>`).join("") : `<p class="muted" style="margin:4px 0">Chưa có placement.</p>`}
      </section>
    </div>
  </div>

  <section class="card" style="margin-bottom:16px">
    <h3>${icon("assignment")} Lịch sử đăng ký OJT — F13.4</h3>
    <div style="margin-top:12px">${appsBySem}</div>
  </section>

  ${intv.length ? `<section class="card" style="margin-bottom:16px">
    <h3>${icon("event")} Lịch phỏng vấn</h3>
    ${table(["Công ty","Vị trí","Thời gian","Hình thức","Trạng thái","Kết quả"], intv.map(i => `<tr>
      <td style="font-size:13px">${i.company}</td><td style="font-size:13px">${i.position}</td>
      <td style="font-size:13px">${i.time}</td><td style="font-size:13px">${i.mode}</td>
      <td>${badge(i.status)}</td><td>${i.result ? badge(i.result) : "—"}</td></tr>`))}
  </section>` : ""}

  ${ev.length ? `<section class="card">
    <h3>${icon("rate_review")} Đánh giá doanh nghiệp</h3>
    ${ev.map(e => `<div style="margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid #f1f5f9">
      <p style="margin:0 0 6px"><strong>${e.company}</strong> — ${badge(e.recommendation)}</p>
      <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:13px;margin-bottom:6px">
        <span>Kỹ thuật: <strong>${e.technical}/5</strong></span>
        <span>Thái độ: <strong>${e.attitude}/5</strong></span>
        <span>Giao tiếp: <strong>${e.communication}/5</strong></span>
        <span>Teamwork: <strong>${e.teamwork}/5</strong></span>
      </div>
      <p style="margin:0;font-size:13px;color:var(--muted)">"${e.comment}"</p>
    </div>`).join("")}
  </section>` : ""}`;
}
function adminMajorRules() {
  return `${title("Quy tắc phân ngành và gợi ý doanh nghiệp", "Rule mock dùng để đề xuất vị trí phù hợp.")}
  ${cards([{ title: "SE Track", body: "<p>Ưu tiên FPT Software, Enosta, OpenWeb. Skill: Java, React, QA.</p>" }, { title: "AI Track", body: "<p>Ưu tiên FPT Quy Nhơn AI Center. Skill: Python, ML, Data.</p>" }, { title: "Business Track", body: "<p>Ưu tiên FPT Retail. Skill: Marketing, Analytics.</p>" }, { title: "Hospitality Track", body: "<p>Ưu tiên JW Marriott. Skill: English, Guest Service.</p>" }])}`;
}

function adminCompanies() {
  const q = (query("adminCompanySearch") || "").toLowerCase();
  const tab = query("adminCompanyTab") || "all";
  const semFilter = query("adminCompanySem") || "";

  // F12.7: filter by semester
  let rows = state.companies.filter(c => `${c.name} ${c.industry} ${c.tracks}`.toLowerCase().includes(q));
  if (semFilter) rows = rows.filter(c => c.semesterId === semFilter);
  if (tab === "pending")  rows = rows.filter(c => /Chờ duyệt|Cần bổ sung/.test(c.status));
  else if (tab === "active")   rows = rows.filter(c => /Đã tham gia|Đã duyệt/.test(c.status));
  else if (tab === "inactive") rows = rows.filter(c => /Vô hiệu|Từ chối/.test(c.status));

  const cnt = (fn) => state.companies.filter(fn).length;
  const statusTabs = [
    ["all","Tất cả", cnt(() => true)],
    ["pending","Chờ duyệt", cnt(c => /Chờ duyệt|Cần bổ sung/.test(c.status))],
    ["active","Đã tham gia", cnt(c => /Đã tham gia|Đã duyệt/.test(c.status))],
    ["inactive","Vô hiệu / Từ chối", cnt(c => /Vô hiệu|Từ chối/.test(c.status))],
  ];

  const tabBar = `<div class="tab-bar" style="margin-bottom:16px">${statusTabs.map(([k,label,count]) =>
    `<button class="tab-btn ${tab===k?"active":""}" data-action="set-admin-company-tab" data-tab="${k}">${label} <span style="background:${tab===k?"rgba(255,255,255,.25)":"#e2e8f0"};color:${tab===k?"#fff":"#475569"};padding:1px 7px;border-radius:99px;font-size:11px;font-weight:600;margin-left:4px">${count}</span></button>`
  ).join("")}</div>`;

  const tableRows = rows.map(c => {
    const s = c.status;
    const btns = [
      `<a class="btn ghost" style="padding:5px 10px;font-size:12px" href="#/admin/companies/${c.id}">${icon("visibility")} Chi tiết</a>`,
      /Chờ duyệt|Cần bổ sung/.test(s)
        ? `<button class="btn green" style="padding:5px 10px;font-size:12px" data-action="approve-company-modal" data-id="${c.id}">${icon("check")} Duyệt</button>
           <button class="btn danger" style="padding:5px 10px;font-size:12px" data-action="reject-company-modal" data-id="${c.id}">${icon("close")} Từ chối</button>`
        : /Đã tham gia|Đã duyệt/.test(s)
        ? `<button class="btn danger" style="padding:5px 10px;font-size:12px" data-action="disable-company-modal" data-id="${c.id}">${icon("block")} Vô hiệu</button>`
        : s === "Vô hiệu hóa"
        ? `<button class="btn green" style="padding:5px 10px;font-size:12px" data-action="company-status" data-id="${c.id}" data-status="Đã tham gia">${icon("refresh")} Kích hoạt</button>`
        : `<button class="btn ghost" style="padding:5px 10px;font-size:12px" data-action="company-status" data-id="${c.id}" data-status="Chờ duyệt">Xem xét lại</button>`,
    ].join("");
    const sem = state.semesters.find(sm => sm.id === c.semesterId);
    return `<tr>
      <td><strong style="color:var(--navy)">${c.name}</strong><br><span style="font-size:12px;color:var(--muted)">${c.contact}</span></td>
      <td style="font-size:13px">${c.industry}</td>
      <td style="font-size:13px">${c.tracks}</td>
      <td style="font-size:12px;color:var(--muted)">${sem?.name || c.semesterId || "—"}</td>
      <td style="font-size:12px;color:var(--muted)">${c.joinedAt || "—"}</td>
      <td>${badge(c.status)}</td>
      <td class="actions" style="white-space:nowrap;gap:4px">${btns}</td>
    </tr>`;
  });

  return `${title("Doanh nghiệp đối tác", "Admin duyệt, quản lý và theo dõi doanh nghiệp tham gia OJT.")}
  ${kpis([
    { label: "Tổng doanh nghiệp", value: state.companies.length, note: "tất cả kỳ" },
    { label: "Đã tham gia", value: cnt(c => /Đã tham gia|Đã duyệt/.test(c.status)), note: "kỳ active" },
    { label: "Chờ duyệt", value: cnt(c => /Chờ duyệt/.test(c.status)), note: "cần xử lý" },
    { label: "Vô hiệu / Từ chối", value: cnt(c => /Vô hiệu|Từ chối/.test(c.status)), note: "" },
  ])}
  ${tabBar}
  <div class="toolbar">
    <input class="input" data-search="adminCompanySearch" placeholder="Tìm tên, ngành, track..." value="${q}">
    <select class="select" data-search="adminCompanySem" style="width:auto;min-width:180px">
      <option value="">Tất cả kỳ</option>
      ${state.semesters.map(s => `<option value="${s.id}" ${semFilter===s.id?"selected":""}>${s.name}</option>`).join("")}
    </select>
  </div>
  ${tableRows.length
    ? table(["Công ty","Lĩnh vực","Track","Kỳ","Ngày gửi","Trạng thái","Thao tác"], tableRows)
    : `<section class="card empty"><p>Không có doanh nghiệp nào phù hợp.</p></section>`}`;
}
function adminCompanyDetail(id) {
  const c = state.companies.find(x => x.id === id);
  if (!c) return `${title("Không tìm thấy","",`<a class="btn ghost" href="#/admin/companies">${icon("arrow_back")} Quay lại</a>`)}`;
  const positions = state.positions.filter(p => p.companyId === id);
  const candidates = state.applications.filter(a => a.company === c.name);
  const quotas = state.quotas.filter(q => q.company === c.name);
  const isPending = /Chờ duyệt|Cần bổ sung/.test(c.status);
  const isActive = /Đã tham gia|Đã duyệt/.test(c.status);

  const headerActions = `
    <a class="btn ghost" href="#/admin/companies">${icon("arrow_back")} Danh sách</a>
    <a class="btn ghost" href="#/admin/companies/${id}/edit">${icon("edit")} Chỉnh sửa</a>
    ${isPending
      ? `<button class="btn green" data-action="approve-company-modal" data-id="${id}">${icon("check_circle")} Duyệt</button>
         <button class="btn danger" data-action="reject-company-modal" data-id="${id}">${icon("cancel")} Từ chối</button>`
      : isActive
      ? `<button class="btn danger" data-action="disable-company-modal" data-id="${id}">${icon("block")} Vô hiệu hóa</button>`
      : `<button class="btn green" data-action="company-status" data-id="${id}" data-status="Đã tham gia">${icon("refresh")} Kích hoạt lại</button>`}
  `;

  return `${title(c.name, `${c.industry} · ${c.tracks} · ${badge(c.status)}`, headerActions)}

  ${isPending ? `<div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:10px;padding:14px 18px;margin-bottom:20px;display:flex;align-items:center;gap:12px">
    ${icon("pending")} <span style="color:#92400e;font-weight:500">Doanh nghiệp này đang chờ duyệt — hãy xem xét thông tin và quyết định bên dưới.</span>
  </div>` : ""}
  ${c.status === "Vô hiệu hóa" ? `<div style="background:#fee2e2;border:1px solid #fca5a5;border-radius:10px;padding:14px 18px;margin-bottom:20px;display:flex;align-items:center;gap:12px">
    ${icon("block")} <span style="color:#dc2626;font-weight:500">Doanh nghiệp đang bị vô hiệu hóa — không thể tạo vị trí mới hay nhận ứng viên.</span>
  </div>` : ""}

  <div style="display:grid;grid-template-columns:300px 1fr;gap:20px;align-items:start;margin-bottom:20px">
    <!-- F12.2: Company profile -->
    <section class="card">
      <h4 style="margin:0 0 16px;color:var(--navy)">${icon("business")} Hồ sơ công ty</h4>
      ${[
        ["domain","Lĩnh vực", c.industry],
        ["route","Track", c.tracks],
        ["email","Email liên hệ", c.contact],
        ["person","Người liên hệ", c.contactPerson || "—"],
        ["location_on","Địa chỉ", c.address || "—"],
        ["language","Website", c.website ? `<a href="${c.website}" target="_blank" style="color:var(--fpt-blue)">${c.website}</a>` : "—"],
        ["calendar_today","Ngày gửi yêu cầu", c.joinedAt || "—"],
        ["inbox","Kỳ OJT", state.semesters.find(s => s.id === c.semesterId)?.name || c.semesterId || "—"],
      ].map(([ico,lbl,val]) => `
        <div style="display:flex;gap:10px;margin-bottom:11px;font-size:13px">
          <span style="color:#94a3b8;flex-shrink:0;width:18px">${icon(ico)}</span>
          <div><div style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:.5px">${lbl}</div>
          <div style="color:var(--navy);font-weight:500;margin-top:1px">${val}</div></div>
        </div>`).join("")}
      ${c.description ? `<div style="margin-top:12px;padding-top:12px;border-top:1px solid #f1f5f9;font-size:13px;color:#475569;line-height:1.65">${c.description}</div>` : ""}
    </section>

    <div style="display:flex;flex-direction:column;gap:16px">
      <!-- Stats -->
      ${kpis([
        { label: "Vị trí OJT", value: positions.length, note: `${positions.filter(p=>p.status==="Đã duyệt").length} đã duyệt` },
        { label: "Hồ sơ nhận", value: candidates.length, note: "ứng viên" },
        { label: "Shortlist", value: candidates.filter(a=>a.status==="Shortlist").length, note: "" },
        { label: "Accepted", value: candidates.filter(a=>a.status==="Accepted").length, note: "" },
      ])}

      <!-- Quota -->
      <section class="card">
        <h4 style="margin:0 0 14px;color:var(--navy)">${icon("speed")} Quota kỳ ${state.app.activeSemester}</h4>
        ${quotas.length ? quotas.map(q => `
          <div style="margin-bottom:14px">
            <div style="display:flex;justify-content:space-between;margin-bottom:4px">
              <strong style="font-size:13px">${q.track}</strong>${badge(q.status)}
            </div>
            <div style="font-size:12px;color:var(--muted);margin-bottom:6px">Requested: ${q.requested} · Approved: ${q.approved} · Filled: ${q.filled}</div>
            <div style="background:#f1f5f9;border-radius:6px;height:8px;overflow:hidden">
              <div style="height:100%;background:var(--fpt-orange);width:${Math.round((q.filled/Math.max(q.approved,1))*100)}%"></div>
            </div>
            <div style="font-size:11px;color:var(--muted);margin-top:3px">${q.filled}/${q.approved} đã tuyển</div>
          </div>`).join("") : `<p class="muted" style="font-size:13px">Chưa có quota kỳ này.</p>`}
      </section>
    </div>
  </div>

  <!-- Positions table -->
  <section class="card" style="margin-bottom:16px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
      <h4 style="margin:0;color:var(--navy)">${icon("work_history")} Vị trí OJT (${positions.length})</h4>
      <a class="btn ghost" href="#/admin/position-approval">${icon("open_in_new")} Duyệt vị trí</a>
    </div>
    ${positions.length ? table(["Tiêu đề","Track","Hình thức","Quota","Ứng viên","Trạng thái"],
      positions.map(p => `<tr><td><strong>${p.title}</strong></td><td>${p.track}</td><td>${p.mode}</td><td>${p.quota}</td><td>${p.applications}</td><td>${badge(p.status)}</td></tr>`)
    ) : `<p class="muted" style="padding:8px">Chưa có vị trí nào.</p>`}
  </section>

  <!-- Applications -->
  <section class="card" style="margin-bottom:16px">
    <h4 style="margin:0 0 14px;color:var(--navy)">${icon("groups")} Hồ sơ ứng viên (${candidates.length})</h4>
    ${candidates.length ? table(["Sinh viên","Vị trí","CV","Ngày nộp","Trạng thái"],
      candidates.map(a => `<tr>
        <td><a href="#/admin/students/${a.studentId}" style="color:var(--fpt-blue)">${a.studentName}</a><br><span style="font-size:12px;color:var(--muted)">${a.studentId}</span></td>
        <td style="font-size:13px">${a.positionTitle}</td>
        <td style="font-size:12px;color:var(--muted)">${a.cv}</td>
        <td style="font-size:12px;color:var(--muted)">${a.submittedAt}</td>
        <td>${badge(a.status)}</td>
      </tr>`)
    ) : `<p class="muted" style="padding:8px">Chưa có hồ sơ ứng viên.</p>`}
  </section>

  <!-- F12.7: Semester history -->
  <section class="card">
    <h4 style="margin:0 0 14px;color:var(--navy)">${icon("history")} Lịch sử tham gia các kỳ</h4>
    ${table(["Kỳ học","Trạng thái","Quota","Filled","Vị trí"],[
      `<tr><td><strong>Spring 2026</strong></td><td>${badge("Đã tham gia")}</td><td>45</td><td>38</td><td>4</td></tr>`,
      `<tr><td><strong>Fall 2025</strong></td><td>${badge("Đã tham gia")}</td><td>40</td><td>35</td><td>3</td></tr>`,
      `<tr><td><strong>Summer 2025</strong></td><td>${badge("Đã tham gia")}</td><td>50</td><td>44</td><td>5</td></tr>`,
    ])}
  </section>`;
}

function adminEditCompany(id) {
  const c = state.companies.find(x => x.id === id);
  if (!c) return `${title("Không tìm thấy","",`<a class="btn ghost" href="#/admin/companies">${icon("arrow_back")} Quay lại</a>`)}`;
  const industries = ["Phát triển phần mềm","AI/Data","Web Technology","Software Product","Retail/Business","Hospitality","Digital Marketing","Khác"];
  return `${title(`Chỉnh sửa: ${c.name}`, badge(c.status), `<a class="btn ghost" href="#/admin/companies/${id}">${icon("arrow_back")} Hủy bỏ</a>`)}
  <form class="card" data-form="admin-edit-company" data-id="${id}">
    <h4 style="margin:0 0 20px;color:var(--navy)">${icon("edit_note")} Thông tin doanh nghiệp — F12.5</h4>
    <div class="form-grid">
      <label class="field"><span>Tên công ty *</span><input class="input" name="name" required value="${c.name}"></label>
      <label class="field"><span>Lĩnh vực *</span>
        <select class="select" name="industry" required>
          ${industries.map(i => `<option ${c.industry===i?"selected":""}>${i}</option>`).join("")}
        </select>
      </label>
      <label class="field"><span>Track tham gia</span><input class="input" name="tracks" value="${c.tracks||""}"></label>
      <label class="field"><span>Email liên hệ *</span><input class="input" name="contact" type="email" required value="${c.contact||""}"></label>
      <label class="field"><span>Người liên hệ</span><input class="input" name="contactPerson" value="${c.contactPerson||""}"></label>
      <label class="field"><span>Số điện thoại</span><input class="input" name="phone" value="${c.phone||""}"></label>
      <label class="field"><span>Website</span><input class="input" name="website" type="url" placeholder="https://" value="${c.website||""}"></label>
      <label class="field"><span>Địa chỉ</span><input class="input" name="address" value="${c.address||""}"></label>
      <label class="field"><span>Quota đề xuất</span><input class="input" name="quota" type="number" min="0" value="${c.quota||0}"></label>
    </div>
    <label class="field" style="margin-top:12px"><span>Mô tả công ty</span>
      <textarea class="input" name="description" rows="4" style="height:auto">${c.description||""}</textarea>
    </label>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;padding-top:20px;border-top:1px solid #e2e8f0">
      <a class="btn ghost" href="#/admin/companies/${id}">Hủy bỏ</a>
      <button type="submit" class="btn primary">${icon("save")} Lưu thay đổi</button>
    </div>
  </form>`;
}

function adminCompanyApproval() {
  // Dedicated pending companies view
  const pending = state.companies.filter(c => /Chờ duyệt|Cần bổ sung/.test(c.status));
  return `${title("Duyệt doanh nghiệp", `${pending.length} doanh nghiệp đang chờ phê duyệt`)}
  ${pending.length === 0
    ? `<section class="card empty"><p>Không có doanh nghiệp nào chờ duyệt.</p><a class="btn ghost" href="#/admin/companies">Xem tất cả</a></section>`
    : table(["Công ty","Lĩnh vực","Track","Kỳ","Ngày gửi","Thao tác"],
        pending.map(c => {
          const sem = state.semesters.find(s => s.id === c.semesterId);
          return `<tr>
            <td><strong style="color:var(--navy)">${c.name}</strong><br><span style="font-size:12px;color:var(--muted)">${c.contact}</span></td>
            <td style="font-size:13px">${c.industry}</td>
            <td style="font-size:13px">${c.tracks}</td>
            <td style="font-size:13px">${sem?.name || "—"}</td>
            <td style="font-size:12px;color:var(--muted)">${c.joinedAt||"—"}</td>
            <td class="actions" style="gap:6px">
              <a class="btn ghost" href="#/admin/companies/${c.id}">${icon("visibility")} Xem</a>
              <button class="btn green" data-action="approve-company-modal" data-id="${c.id}">${icon("check")} Duyệt</button>
              <button class="btn danger" data-action="reject-company-modal" data-id="${c.id}">${icon("close")} Từ chối</button>
            </td>
          </tr>`;
        })
      )}`;
}
function adminQuotaApproval() {
  const approvedCompanyNames = state.companies.filter(c => /Đã tham gia|Đã duyệt/.test(c.status)).map(c => c.name);
  const validQuotas = state.quotas.filter(q => approvedCompanyNames.includes(q.company));
  const tab = query("quotaTab") || "Chờ duyệt";
  const pendingCount = validQuotas.filter(q => q.status === "Chờ duyệt").length;
  const tabs = [`Chờ duyệt (${pendingCount})`, "Tất cả"];
  let rows = tab.startsWith("Chờ") ? validQuotas.filter(q => q.status === "Chờ duyệt") : validQuotas;
  return `${title("Duyệt quota", `${pendingCount} quota đang chờ phê duyệt.`)}
  <div class="tabs">${tabs.map(t => `<button class="tab ${tab === t || t.startsWith(tab.split(" ")[0]) ? "active" : ""}" data-tab="quotaTab" data-value="${t}">${t}</button>`).join("")}</div>
  ${rows.length === 0 ? `<div class="card" style="text-align:center;color:var(--muted);padding:40px">Không có quota nào đang chờ duyệt.</div>` :
      table(["Doanh nghiệp", "Track", "Requested", "Approved", "Filled", "Trạng thái", "Thao tác"], rows.map(q => {
        let btns = "";
        if (q.status === "Chờ duyệt") btns = `<button class="btn green" data-action="quota-status" data-id="${q.id}" data-status="Đã duyệt">Duyệt</button><button class="btn" data-action="adjust-quota" data-id="${q.id}">Điều chỉnh</button><button class="btn danger" data-action="quota-status" data-id="${q.id}" data-status="Từ chối">Từ chối</button>`;
        else if (q.status === "Đã duyệt") btns = `<button class="btn" data-action="adjust-quota" data-id="${q.id}">Điều chỉnh</button><button class="btn danger" data-action="quota-status" data-id="${q.id}" data-status="Từ chối">Thu hồi</button>`;
        else if (q.status === "Từ chối") btns = `<button class="btn green" data-action="quota-status" data-id="${q.id}" data-status="Chờ duyệt">Xem xét lại</button>`;
        return `<tr data-action="quota-drawer" data-id="${q.id}"><td><strong>${q.company}</strong></td><td>${q.track}</td><td>${q.requested}</td><td>${q.approved}</td><td>${q.filled}</td><td>${badge(q.status)}</td><td class="actions">${btns}</td></tr>`;
      }))}`;
}
function adminPositionApproval() {
  const activeSem = getActiveSemester();
  const defaultSem = activeSem?.id || "all";
  const selSem = query("adminPositionSem") || defaultSem;
  const tab = query("adminPositionTab") || "Chờ duyệt";

  // F05.6/F05.7: Semester-scoped rows
  const semRows = selSem === "all" ? [...state.positions] : state.positions.filter(p => p.semesterId === selSem);
  const pendingCount = semRows.filter(p => p.status === "Chờ duyệt").length;
  const approvedCount = semRows.filter(p => p.status === "Đã duyệt").length;
  const rejectedCount = semRows.filter(p => /Từ chối|Cần chỉnh sửa/.test(p.status)).length;
  const closedCount = semRows.filter(p => p.status === "Đã đóng").length;

  // F05.8: Status filter tabs (fixed keys — count shown in label only)
  const tabs = [
    { key: "Chờ duyệt", label: `Chờ duyệt (${pendingCount})` },
    { key: "Đã duyệt", label: `Đã duyệt (${approvedCount})` },
    { key: "Từ chối", label: `Từ chối / Cần sửa (${rejectedCount})` },
    { key: "Đã đóng", label: `Đã đóng (${closedCount})` },
    { key: "Tất cả", label: `Tất cả (${semRows.length})` },
  ];

  // Apply status filter
  let rows = [...semRows];
  if (tab === "Chờ duyệt") rows = rows.filter(p => p.status === "Chờ duyệt");
  else if (tab === "Đã duyệt") rows = rows.filter(p => p.status === "Đã duyệt");
  else if (tab === "Từ chối") rows = rows.filter(p => /Từ chối|Cần chỉnh sửa/.test(p.status));
  else if (tab === "Đã đóng") rows = rows.filter(p => p.status === "Đã đóng");

  // Semester dropdown
  const semOptions = [
    `<option value="all" ${selSem === "all" ? "selected" : ""}>Tất cả kỳ</option>`,
    ...state.semesters.map(s => `<option value="${s.id}" ${selSem === s.id ? "selected" : ""}>${s.name}${s.status === "Active" ? " (Đang mở)" : s.status === "Closed" ? " (Đã đóng)" : " (Draft)"}</option>`),
  ].join("");

  const selSemInfo = selSem !== "all" ? state.semesters.find(s => s.id === selSem) : null;

  return `${title("Quản lý vị trí OJT", `${pendingCount} vị trí chờ duyệt · chỉ vị trí Đã duyệt mới hiển thị cho sinh viên.`)}
  <div class="toolbar" style="margin-bottom:16px;display:flex;align-items:center;gap:12px">
    <label style="display:flex;align-items:center;gap:8px;font-weight:600;white-space:nowrap">${icon("date_range")} Kỳ OJT:
      <select class="select" data-search="adminPositionSem" style="min-width:210px">${semOptions}</select>
    </label>
    ${selSemInfo ? `<span style="padding:4px 10px;border-radius:99px;font-size:12px;font-weight:600;background:${selSemInfo.status === "Active" ? "#dcfce7" : "#f1f5f9"};color:${selSemInfo.status === "Active" ? "#166534" : "#475569"}">${selSemInfo.status === "Active" ? "Kỳ đang mở" : selSemInfo.status === "Closed" ? "Kỳ đã đóng" : "Draft"}</span>` : ""}
  </div>
  <div class="tabs" style="margin-bottom:16px">${tabs.map(t => `<button class="tab ${tab === t.key ? "active" : ""}" data-tab="adminPositionTab" data-value="${t.key}">${t.label}</button>`).join("")}</div>
  ${rows.length === 0
    ? `<div class="card" style="text-align:center;color:var(--muted);padding:40px">Không có vị trí nào trong mục này.</div>`
    : table(
        ["Vị trí", "Doanh nghiệp", "Kỳ", "Track", "Quota", "Hạn nộp", "Trạng thái", "Thao tác"],
        rows.map(p => {
          const semName = state.semesters.find(s => s.id === p.semesterId)?.name || p.semesterId || "—";
          const expired = p.deadline && new Date().toISOString().split("T")[0] > p.deadline;
          const deadlineCell = p.deadline ? `<span style="color:${expired ? "#ef4444" : "inherit"};font-weight:${expired ? "600" : "400"}">${p.deadline}</span>` : "—";
          let btns = `<button class="btn blue" data-action="position-drawer" data-id="${p.id}">${icon("visibility")} Xem</button>`;
          if (p.status === "Chờ duyệt") {
            btns += `<button class="btn green" data-action="approve-position-modal" data-id="${p.id}">Duyệt</button>`;
            btns += `<button class="btn" data-action="position-status" data-id="${p.id}" data-status="Cần chỉnh sửa">Yêu cầu sửa</button>`;
            btns += `<button class="btn danger" data-action="position-status" data-id="${p.id}" data-status="Từ chối">Từ chối</button>`;
          } else if (p.status === "Đã duyệt") {
            btns += `<button class="btn danger" data-action="admin-close-position" data-id="${p.id}">${icon("block")} Đóng</button>`;
          }
          btns += `<button class="btn ghost" data-action="remove-position" data-id="${p.id}" title="Xóa vị trí khỏi hệ thống">${icon("delete")} Xóa</button>`;
          return `<tr><td><strong>${p.title}</strong></td><td>${p.company}</td><td>${semName}</td><td>${p.track}</td><td>${p.quota}</td><td>${deadlineCell}</td><td>${badge(p.status)}</td><td class="actions">${btns}</td></tr>`;
        })
      )
  }`;
}
function adminRegistrationPeriod() {
  return `${title("Kiểm soát thời gian đăng ký", "Quản lý cổng đăng ký sinh viên/doanh nghiệp.")}
  <section class="card"><h2>Cổng đăng ký ${state.app.registrationStatus}</h2>${badge(state.app.registrationStatus === "Đã đóng" ? "Đã đóng" : "Đang xét duyệt")}<p>Đợt đăng ký vị trí OJT: 14-05-2026 đến 25-05-2026.</p><div class="actions"><button class="btn danger" data-action="close-registration-modal">Đóng cổng đăng ký</button><button class="btn" data-action="mock-toast" data-message="Đã gửi thông báo sinh viên.">Gửi thông báo sinh viên</button><button class="btn" data-action="mock-toast" data-message="Đã gửi thông báo doanh nghiệp.">Gửi thông báo doanh nghiệp</button></div></section>`;
}
function adminRegistrationMonitoring() {
  const q = query("registrationSearch").toLowerCase();
  const rows = state.students.filter(s => `${s.id} ${s.name} ${s.registration}`.toLowerCase().includes(q));
  return `${title("Theo dõi đăng ký sinh viên", "Giám sát trạng thái hồ sơ đăng ký trong kỳ.")}
  <div class="toolbar"><input class="input" data-search="registrationSearch" placeholder="Tìm sinh viên..." value="${query("registrationSearch")}"><button class="btn" data-action="mock-toast" data-message="Đã gửi nhắc nhở.">Gửi nhắc nhở</button><a class="btn blue" href="#/admin/matching">Chuyển sang matching</a></div>
  ${table(["Mã SV", "Họ tên", "Đăng ký", "Trạng thái", "Thao tác"], rows.map(s => `<tr data-action="student-drawer" data-id="${s.id}"><td>${s.id}</td><td>${s.name}</td><td>${s.registration}</td><td>${badge(s.status)}</td><td><button class="btn blue" data-action="student-drawer" data-id="${s.id}">Chi tiết</button></td></tr>`))}`;
}
function adminMatching() {
  const cols = ["Chưa đăng ký", "Đã đăng ký", "Doanh nghiệp đã xem", "Shortlist", "Phỏng vấn", "Accepted", "Rejected", "Cần Admin hỗ trợ"];
  const statusFor = (s) => s.status === "Đã xem" ? "Doanh nghiệp đã xem" : s.status === "Cần matching lại" ? "Cần Admin hỗ trợ" : s.registration === "Chưa đăng ký" ? "Chưa đăng ký" : s.status;
  return `${title("Bảng matching placement", "Kanban điều phối placement, không cần drag/drop thật.")}
  <div class="kanban">${cols.map(col => `<section class="column"><strong>${col}</strong>${state.students.filter(s => statusFor(s) === col || (col === "Đã đăng ký" && s.registration === "Đã đăng ký" && !cols.includes(s.status))).map(s => `<div class="mini-card" data-action="matching-drawer" data-id="${s.id}"><strong>${s.name}</strong><br><span>${s.id} - ${s.track}</span><div>${badge(s.status)}</div></div>`).join("")}</section>`).join("")}</div>`;
}
function adminOjtTracking() {
  const tab = query("ojtTab") || "Lịch phỏng vấn";
  const tabs = ["Lịch phỏng vấn", "Kết quả tuyển chọn", "Sinh viên đang OJT", "Báo cáo OJT", "Đánh giá doanh nghiệp"];
  const rows = tab === "Lịch phỏng vấn" ? state.interviews.map(i => `<tr><td>${i.studentName}</td><td>${i.company}</td><td>${i.time}</td><td>${badge(i.result || i.status)}</td><td><button class="btn blue" data-action="ojt-drawer" data-id="${i.studentId}">Chi tiết</button></td></tr>`) : state.applications.map(a => `<tr><td>${a.studentName}</td><td>${a.company}</td><td>${a.positionTitle}</td><td>${badge(a.status)}</td><td><button class="btn" data-action="mock-toast" data-message="Đã gửi nhắc nhở báo cáo.">Gửi nhắc nhở báo cáo</button></td></tr>`);
  return `${title("Theo dõi phỏng vấn và OJT", "Tabs/search/filter quản lý tiến độ OJT.")}
  <div class="tabs">${tabs.map(t => `<button class="tab ${tab === t ? "active" : ""}" data-tab="ojtTab" data-value="${t}">${t}</button>`).join("")}</div>
  ${table(["Sinh viên", "Doanh nghiệp", "Thông tin", "Trạng thái", "Thao tác"], rows)}`;
}
function adminReportsHistory() {
  const tab = query("reportTab") || "Báo cáo kỳ hiện tại";
  const tabs = ["Báo cáo kỳ hiện tại", "Báo cáo theo ngành", "Báo cáo doanh nghiệp", "Lịch sử kỳ OJT", "Xuất dữ liệu"];
  return `${title("Báo cáo và dữ liệu lịch sử", "Admin xem dữ liệu hiện tại và lịch sử kỳ OJT.")}
  <div class="tabs">${tabs.map(t => `<button class="tab ${tab === t ? "active" : ""}" data-tab="reportTab" data-value="${t}">${t}</button>`).join("")}</div>
  ${kpis([{ label: "Tỷ lệ đăng ký", value: "81%", note: "Summer 2026" }, { label: "Placement dự kiến", value: "321", note: "Sinh viên đã có hướng" }, { label: "Doanh nghiệp active", value: "4", note: "Đã tham gia" }])}
  <section class="card" style="margin-top:16px"><h3>${tab}</h3><div class="actions"><button class="btn" data-action="mock-toast" data-message="Đã mô phỏng export PDF.">Export PDF</button><button class="btn" data-action="mock-toast" data-message="Đã mô phỏng export Excel.">Export Excel</button><button class="btn danger" data-action="delete-history-modal">Xóa dữ liệu kỳ đã đóng</button></div></section>`;
}

function createSemesterModal() {
  const nextYear = new Date().getFullYear();
  const seasons = [
    { name: "Spring", start: "01-01", end: "30-04", label: "Spring (Jan – Apr)" },
    { name: "Summer", start: "01-05", end: "31-08", label: "Summer (May – Aug)" },
    { name: "Fall", start: "01-09", end: "31-12", label: "Fall (Sep – Dec)" },
  ];
  modal("Tạo kỳ OJT mới", `
    <form data-form="create-semester">
      <div class="form-grid">
        <label class="field"><span>Loại kỳ *</span>
          <select class="select" name="season" id="semester-season">
            ${seasons.map(s => `<option value="${s.name}" data-start="${s.start}" data-end="${s.end}">${s.label}</option>`).join("")}
          </select>
        </label>
        <label class="field"><span>Năm *</span>
          <input class="input" type="number" name="year" min="2025" max="2030" value="${nextYear}">
        </label>
        <label class="field"><span>Ngày bắt đầu</span>
          <input class="input" name="startDate" id="semester-start" value="01-01-${nextYear}" readonly style="background:#f1f5f9">
        </label>
        <label class="field"><span>Ngày kết thúc</span>
          <input class="input" name="endDate" id="semester-end" value="30-04-${nextYear}" readonly style="background:#f1f5f9">
        </label>
      </div>
      <p class="muted" style="margin-top:12px">Kỳ mới sẽ được tạo với trạng thái <strong>Draft</strong>. Bạn cần kích hoạt thủ công sau khi tạo.</p>
      <div class="actions" style="margin-top:20px"><button type="submit" class="btn primary">Tạo kỳ OJT</button></div>
    </form>
  `);
}
function interviewScheduleModal(appId) {
  const a = state.applications.find(x => x.id === appId);
  if (!a) return;
  modal("Lên lịch phỏng vấn", `
    <p style="margin-bottom:16px">Ứng viên: <strong>${a.studentName}</strong> — ${a.positionTitle}</p>
    <form data-form="schedule-interview" data-id="${appId}">
      <div class="form-grid">
        <label class="field"><span>Ngày phỏng vấn *</span>
          <input class="input" type="date" name="date" required min="2026-05-15" value="2026-05-20">
        </label>
        <label class="field"><span>Giờ bắt đầu *</span>
          <input class="input" type="time" name="time" required value="09:00">
        </label>
        <label class="field"><span>Hình thức</span>
          <select class="select" name="mode">
            <option value="Online">Online (Google Meet / Zoom)</option>
            <option value="Offline">Offline (tại văn phòng)</option>
          </select>
        </label>
        <label class="field"><span>Link / Địa điểm</span>
          <input class="input" name="location" placeholder="https://meet.google.com/... hoặc địa chỉ">
        </label>
      </div>
      <label class="field" style="margin-top:12px"><span>Ghi chú cho ứng viên</span>
        <textarea name="note" rows="2" placeholder="VD: Mang theo CV bản cứng, chuẩn bị giới thiệu bản thân 2 phút..."></textarea>
      </label>
      <div class="actions" style="margin-top:20px">
        <button type="submit" class="btn primary">Gửi lời mời phỏng vấn</button>
        <button type="button" class="btn ghost" data-close-modal>Hủy</button>
      </div>
    </form>
  `);
}

function inviteCompanyModal() {
  const uninvited = state.companies.filter(c => !/Đã tham gia|Đã duyệt|Chờ duyệt|Chờ xác nhận/.test(c.status));
  const semester = state.app.activeSemester;
  modal("Gửi lời mời tham gia kỳ OJT", `
    <p class="muted" style="margin-bottom:16px">Chọn doanh nghiệp đối tác để gửi email mời tham gia kỳ <strong>${semester}</strong>. Hệ thống sẽ tự động tạo link đăng nhập kèm thông tin xác thực.</p>
    <label class="field" style="margin-bottom:16px"><span>Doanh nghiệp</span>
      <select class="select" id="invite-company-select">
        <option value="">-- Chọn doanh nghiệp --</option>
        ${state.companies.map(c => `<option value="${c.id}" ${/Chờ xác nhận/.test(c.status) ? "disabled" : ""}>
          ${c.name} ${/Chờ xác nhận/.test(c.status) ? "(Đã mời)" : ""}
        </option>`).join("")}
      </select>
    </label>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:20px;font-size:14px">
      <div style="display:flex;justify-content:space-between;margin-bottom:8px"><strong>Preview email lời mời</strong><span class="muted">ojt@fpt.edu.vn → hr@[company].com</span></div>
      <p style="margin:0 0 8px;font-weight:600">Tiêu đề: Lời mời tham gia kỳ OJT ${semester} — FPT University</p>
      <p style="margin:0;color:#475569;line-height:1.6">Kính gửi Quý Doanh nghiệp,<br><br>
        Phòng Quan hệ Doanh nghiệp — Đại học FPT trân trọng mời quý công ty tham gia chương trình thực tập OJT kỳ <strong>${semester}</strong>.<br><br>
        🔗 Link đăng nhập: <em>ojthub.fpt.edu.vn/login</em><br>
        👤 Tài khoản: <em>hr@[company].com</em><br>
        🔑 Mật khẩu tạm: <em>OJT@2026</em><br><br>
        Sau khi đăng nhập, vui lòng xác nhận tham gia kỳ và điền thông tin quota.<br><br>
        Trân trọng,<br>Phòng QHDN — Đại học FPT</p>
    </div>`,
    `<button class="btn primary" data-action="send-invite-email">Gửi email lời mời</button>`
  );
}

function handleClick(event) {
  const close = event.target.closest("[data-close-modal]");
  if (close) return closeModal();
  const tab = event.target.closest("[data-tab]");
  if (tab) return setQuery(tab.dataset.tab, tab.dataset.value);
  const btn = event.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action, id = btn.dataset.id;
  event.stopPropagation();
  if (action === "reset-state") { resetState(); toast("Đã reset dữ liệu demo."); return; }
  if (action === "select-login-role") { sessionStorage.setItem("loginRole", btn.dataset.role); return render(); }
  if (action === "mock-toast") return toast(btn.dataset.message || "Đã thực hiện thao tác mock.");
  if (action === "ai-upload-cv") {
    const today = new Date();
    const updatedAt = `${String(today.getDate()).padStart(2,"0")}-${String(today.getMonth()+1).padStart(2,"0")}-${today.getFullYear()}`;
    return mutate(s => s.cvs.push({ id: `cv-${Date.now()}`, name: `Nguyen_Minh_Anh_AI_CV_${s.cvs.length + 1}.pdf`, type: "PDF", size: "287 KB", default: false, updatedAt, dataUrl: null }), "AI đã quét xong CV — trích xuất kỹ năng: Java, React, SQL.");
  }
  if (action === "download-cv") {
    const cv = state.cvs.find(x => x.id === id);
    if (!cv) return;
    if (cv.dataUrl) {
      const a = document.createElement("a");
      a.href = cv.dataUrl;
      a.download = cv.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast(`Đang tải: ${cv.name}`);
    } else {
      toast(`"${cv.name}" là dữ liệu demo — không có file gốc để tải xuống.`);
    }
    return;
  }
  if (action === "default-cv") return mutate(s => s.cvs.forEach(c => c.default = c.id === id), "Đã đặt CV mặc định.");
  if (action === "delete-cv") {
    if (state.cvs.length <= 1) return toast("Cần giữ ít nhất 1 CV.");
    const cv = state.cvs.find(x => x.id === id);
    return confirmModal("Xóa CV", `Xóa file <strong>${cv?.name}</strong>? Thao tác không thể hoàn tác.`, "do-delete-cv", "Xóa CV", id);
  }
  if (action === "do-delete-cv") return mutate(s => {
    const wasDefault = s.cvs.find(x => x.id === id)?.default;
    s.cvs = s.cvs.filter(c => c.id !== id);
    if (wasDefault && s.cvs.length > 0) s.cvs[0].default = true;
  }, "Đã xóa CV.");
  if (action === "clear-job-filters") {
    ["jobQ","jobIndustry","jobMode","jobLocation","jobSkill","jobCompany"].forEach(k => sessionStorage.removeItem(k));
    return render();
  }
  if (action === "set-emp-cand-tab") return setQuery("empCandTab", btn.dataset.tab);
  if (action === "apply-position") return applyPositionModal(id);
  if (action === "confirm-apply") return submitApplication(id);
  if (action === "close-position") return mutate(s => { const p = s.positions.find(x => x.id === id); if (p) p.status = "Đã đóng"; }, "Đã đóng vị trí.");
  if (action === "invite-interview") return interviewScheduleModal(id);
  // F09.9: cancel application (only when status is "Mới nộp")
  if (action === "cancel-application") {
    const a = state.applications.find(x => x.id === id);
    if (!a || a.status !== "Mới nộp") return;
    return confirmModal("Hủy đơn ứng tuyển",
      `Hủy đơn ứng tuyển vị trí <strong>${a.positionTitle}</strong> tại ${a.company}? Bạn có thể ứng tuyển vị trí khác sau khi hủy.`,
      "do-cancel-application", "Xác nhận hủy", id
    );
  }
  if (action === "do-cancel-application") return mutate(s => {
    const a = s.applications.find(x => x.id === id); if (!a) return;
    a.status = "Rejected";
    const pos = s.positions.find(x => x.id === a.positionId);
    if (pos && pos.applications > 0) pos.applications -= 1;
    const st = s.students.find(x => x.id === studentId);
    if (st) { st.status = "Cần nhắc nhở"; st.registration = "Chưa đăng ký"; }
    if (s.app.studentApplicationId === id) s.app.studentApplicationId = null;
  }, "Đã hủy đơn ứng tuyển. Bạn có thể ứng tuyển vị trí khác.");
  if (action === "student-confirm-offer") return mutate(s => {
    const a = s.applications.find(x => x.id === id); if (!a) return;
    a.status = "Accepted";
    const st = s.students.find(x => x.id === a.studentId); if (st) { st.status = "Accepted"; st.registration = "Đã xác nhận"; }
    if (!s.placements.find(p => p.studentId === a.studentId)) s.placements.push({ id: `pl-${Date.now()}`, studentId: a.studentId, studentName: a.studentName, company: a.company, mentor: "Mentor doanh nghiệp", status: "Đang xử lý" });
  }, "Đã xác nhận nhận việc! Phòng QHDN sẽ confirm placement chính thức.");
  if (action === "student-decline-offer") return mutate(s => {
    const a = s.applications.find(x => x.id === id); if (!a) return;
    a.status = "Từ chối offer"; s.app.studentApplicationId = null;
    const st = s.students.find(x => x.id === a.studentId); if (st) { st.status = "Từ chối offer"; st.registration = "Chưa đăng ký"; }
  }, "Đã từ chối offer. Bạn có thể đăng ký vị trí khác.");
  if (action === "candidate-status") return candidateStatus(id, btn.dataset.status);
  if (action === "interview-result") return interviewModal(id);
  if (action === "confirm-import") return confirmModal("Import dữ liệu hợp lệ", "Import 496 sinh viên hợp lệ vào kỳ Summer 2026?", "do-import", "Import");
  if (action === "do-import") {
    state = updateState(s => { s.app.importedStudents = true; s.students.forEach(st => st.imported = true); });
    closeModal(); toast("Đã import 496 sinh viên hợp lệ."); return go("/admin/students");
  }
  if (action === "add-skill") {
    const input = document.querySelector("#skill-input");
    const skill = input?.value?.trim();
    if (!skill) return toast("Vui lòng nhập tên kỹ năng.");
    mutate(s => {
      const st = s.students.find(x => x.id === studentId);
      if (!st) return;
      if (!Array.isArray(st.skills)) st.skills = [];
      if (!st.skills.includes(skill)) st.skills.push(skill);
    }, `Đã thêm kỹ năng: ${skill}`);
    return;
  }
  if (action === "delete-skill") {
    const skill = btn.dataset.skill;
    return mutate(s => {
      const st = s.students.find(x => x.id === studentId);
      if (st && Array.isArray(st.skills)) st.skills = st.skills.filter(sk => sk !== skill);
    }, `Đã xóa kỹ năng: ${skill}`);
  }
  if (action === "delete-logo") return mutate(s => { const c = s.companies.find(x => x.id === "fpt-software"); if (c) c.logo = ""; }, "Đã xóa logo công ty.");
  if (action === "remind-cv") return mutate(s => { const st = s.students.find(x => x.id === id); if (st) st.status = "Đã nhắc upload CV"; }, "Đã gửi nhắc upload CV.");
  if (action === "export-students") {
    // F13.5: Export filtered student list as CSV
    const q = query("adminStudentSearch").toLowerCase();
    const majorFilter = query("adminMajor");
    const campusFilter = query("adminCampus");
    const semFilter = query("adminStudentSem");
    let rows = state.students.filter(s => `${s.id} ${s.name} ${s.email || ""} ${s.major}`.toLowerCase().includes(q));
    if (majorFilter) rows = rows.filter(s => s.major === majorFilter);
    if (campusFilter) rows = rows.filter(s => s.campus === campusFilter);
    if (semFilter) rows = rows.filter(s => state.applications.some(a => a.studentId === s.id && a.semesterId === semFilter));
    const header = ["Mã SV", "Họ tên", "Email", "SĐT", "Ngành", "Campus", "Track", "Khóa học", "Trạng thái CV", "Đăng ký", "Trạng thái"];
    const csvRows = [header, ...rows.map(s => [s.id, s.name, s.email || "", s.phone || "", s.major, s.campus, s.track, s.academicYear || "", s.cvStatus, s.registration, s.status])];
    const csv = csvRows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `students_export_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    return toast(`Đã xuất ${rows.length} sinh viên ra CSV.`);
  }
  if (action === "company-status") return mutate(s => { const c = s.companies.find(x => x.id === id); if (c) c.status = btn.dataset.status; }, "Đã cập nhật trạng thái doanh nghiệp.");
  if (action === "view-candidate-cv") {
    const cvName = btn.dataset.name || "CV";
    const cv = id ? state.cvs.find(x => x.id === id) : null;
    if (cv?.dataUrl) {
      modal("Xem CV: " + cvName, `
        <div style="text-align:center;margin-bottom:16px">
          <embed src="${cv.dataUrl}" type="${cv.type === "PDF" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document"}" width="100%" height="480px" style="border-radius:8px;border:1px solid #e2e8f0">
        </div>
        <div style="text-align:center"><a class="btn primary" href="${cv.dataUrl}" download="${cv.name}">${icon("download")} Tải CV</a></div>`);
    } else {
      modal("Xem CV: " + cvName, `
        <div style="background:#f8fafc;border-radius:12px;padding:24px;margin-bottom:16px">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
            <div style="width:48px;height:48px;background:#fee2e2;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#dc2626">${icon("description")}</div>
            <div><strong>${cvName}</strong><p style="margin:2px 0 0;font-size:13px;color:var(--muted)">Dữ liệu demo — không có file gốc</p></div>
          </div>
          <div style="border-left:3px solid #e2e8f0;padding-left:16px">
            <p style="margin:0 0 8px;font-weight:600;color:var(--navy)">Nội dung CV (Demo)</p>
            <p style="margin:0 0 6px;font-size:13px"><strong>Học vấn:</strong> Đại học FPT — Kỹ thuật phần mềm (2022–2026)</p>
            <p style="margin:0 0 6px;font-size:13px"><strong>Kỹ năng:</strong> Java Spring Boot, React, SQL, Docker, Git</p>
            <p style="margin:0 0 6px;font-size:13px"><strong>Dự án nổi bật:</strong> E-commerce capstone (leader nhóm 5 người), Hệ thống quản lý thư viện</p>
            <p style="margin:0;font-size:13px"><strong>Hoạt động:</strong> CLB Lập trình FPT Đà Nẵng, Volunteer IT event 2025</p>
          </div>
        </div>`);
    }
    return;
  }
  if (action === "set-admin-company-tab") return setQuery("adminCompanyTab", btn.dataset.tab);
  if (action === "approve-company-modal") return confirmModal("Duyệt doanh nghiệp", `Duyệt cho <strong>${state.companies.find(x=>x.id===id)?.name}</strong> tham gia kỳ OJT? Doanh nghiệp sẽ có thể khai báo quota và đăng vị trí.`, "approve-company", "Xác nhận duyệt", id);
  if (action === "approve-company") return mutate(s => { const c = s.companies.find(x => x.id === id); if (c) c.status = "Đã tham gia"; }, "Đã duyệt — doanh nghiệp có thể tham gia kỳ OJT.");
  if (action === "reject-company-modal") return modal("Từ chối doanh nghiệp",
    `<p style="margin-bottom:14px">Từ chối <strong>${state.companies.find(x=>x.id===id)?.name}</strong>?</p>
     <label class="field"><span>Lý do từ chối (tùy chọn)</span>
       <textarea id="reject-reason" rows="3" class="input" placeholder="VD: Thông tin chưa đầy đủ, không phù hợp track..."></textarea>
     </label>`,
    `<button class="btn danger" data-action="do-reject-company" data-id="${id}">${icon("cancel")} Xác nhận từ chối</button>`
  );
  if (action === "do-reject-company") return mutate(s => {
    const c = s.companies.find(x => x.id === id); if (!c) return;
    c.status = "Từ chối";
    c.rejectReason = document.querySelector("#reject-reason")?.value || "";
  }, "Đã từ chối doanh nghiệp.");
  if (action === "disable-company-modal") return confirmModal("Vô hiệu hóa doanh nghiệp",
    `Vô hiệu hóa <strong>${state.companies.find(x=>x.id===id)?.name}</strong>? Doanh nghiệp sẽ không thể đăng vị trí mới hay nhận ứng viên. Có thể kích hoạt lại sau.`,
    "do-disable-company", "Vô hiệu hóa", id);
  if (action === "do-disable-company") return mutate(s => { const c = s.companies.find(x => x.id === id); if (c) c.status = "Vô hiệu hóa"; }, "Đã vô hiệu hóa doanh nghiệp.");
  if (action === "invite-company") return inviteCompanyModal();
  if (action === "send-invite-email") {
    const sel = document.querySelector("#invite-company-select");
    const cId = sel?.value;
    if (!cId) return toast("Vui lòng chọn doanh nghiệp trước khi gửi.");
    return mutate(s => { const c = s.companies.find(x => x.id === cId); if (c) c.status = "Chờ xác nhận"; }, `Đã gửi email lời mời đến ${state.companies.find(c => c.id === cId)?.name}.`);
  }
  if (action === "confirm-participation") return confirmModal("Xác nhận tham gia kỳ OJT", `Xác nhận FPT Software tham gia kỳ ${state.app.activeSemester}? Bước tiếp theo: khai báo quota và tạo vị trí OJT.`, "do-confirm-participation", "Xác nhận tham gia");
  if (action === "do-confirm-participation") return mutate(s => { const c = s.companies.find(x => x.id === "fpt-software"); if (c) c.status = "Chờ duyệt"; }, "Đã gửi yêu cầu tham gia — chờ Phòng QHDN duyệt.");
  if (action === "quota-status") return mutate(s => { const q = s.quotas.find(x => x.id === id); if (q) q.status = btn.dataset.status; }, "Đã cập nhật quota.");
  if (action === "adjust-quota") return adjustQuotaModal(id);
  if (action === "quota-drawer") return quotaDrawer(id);
  if (action === "position-drawer") return positionDrawer(id);
  if (action === "approve-position-modal") return confirmModal("Duyệt vị trí OJT", "Vị trí sau khi duyệt sẽ hiển thị cho sinh viên.", "approve-position", "Duyệt", id);
  if (action === "approve-position") return mutate(s => { const p = s.positions.find(x => x.id === id); if (p) p.status = "Đã duyệt"; }, "Đã duyệt vị trí OJT.");
  if (action === "position-status") return mutate(s => { const p = s.positions.find(x => x.id === id); if (p) p.status = btn.dataset.status; }, "Đã cập nhật trạng thái vị trí.");
  if (action === "admin-close-position") return confirmModal("Đóng vị trí OJT", "Vị trí sẽ không nhận ứng viên mới. Sinh viên đang ứng tuyển không bị ảnh hưởng.", "do-admin-close-position", "Đóng vị trí", id);
  if (action === "do-admin-close-position") return mutate(s => { const p = s.positions.find(x => x.id === id); if (p) p.status = "Đã đóng"; }, "Đã đóng vị trí OJT.");
  if (action === "remove-position") return confirmModal("Xóa vị trí OJT", "Vị trí sẽ bị xóa hoàn toàn khỏi hệ thống. Thao tác không thể hoàn tác.", "do-remove-position", "Xác nhận xóa", id);
  if (action === "do-remove-position") return mutate(s => { s.positions = s.positions.filter(x => x.id !== id); }, "Đã xóa vị trí OJT.");
  if (action === "create-semester-modal") return createSemesterModal();
  if (action === "activate-semester") {
    const hasActive = state.semesters.some(s => s.status === "Active");
    if (hasActive) return modal("Không thể kích hoạt", `<p>Đang có kỳ OJT active. Vui lòng đóng kỳ hiện tại trước khi kích hoạt kỳ mới.</p>`);
    return mutate(s => { const sem = s.semesters.find(x => x.id === id); if (sem) { sem.status = "Active"; s.app.activeSemester = sem.name; } }, "Đã kích hoạt kỳ OJT.");
  }
  if (action === "semester-status") return mutate(s => { const sem = s.semesters.find(x => x.id === id); if (sem) sem.status = btn.dataset.status; }, "Đã cập nhật trạng thái kỳ.");
  if (action === "delete-semester") return confirmModal("Xóa kỳ OJT (Draft)", "Xác nhận xóa kỳ Draft này? Thao tác không thể hoàn tác.", "do-delete-semester", "Xóa", id);
  if (action === "do-delete-semester") return mutate(s => { s.semesters = s.semesters.filter(x => x.id !== id); }, "Đã xóa kỳ OJT.");
  if (action === "delete-semester-data") {
    const semName = state.semesters.find(x => x.id === id)?.name || id;
    return confirmModal("Xóa dữ liệu kỳ lịch sử", `Xóa toàn bộ dữ liệu của kỳ <strong>${semName}</strong> (vị trí, hồ sơ, công ty)? Thao tác này không thể hoàn tác.`, "do-delete-semester-data", "Xóa dữ liệu", id);
  }
  if (action === "do-delete-semester-data") return mutate(s => {
    s.positions = s.positions.filter(p => p.semesterId !== id);
    s.applications = s.applications.filter(a => a.semesterId !== id);
    s.companies = s.companies.filter(c => c.semesterId !== id);
    s.semesters = s.semesters.filter(x => x.id !== id);
  }, "Đã xóa dữ liệu lịch sử kỳ OJT.");
  if (action === "close-registration-modal") return confirmModal("Đóng cổng đăng ký", "Sinh viên sẽ không thể tạo đăng ký mới sau khi đóng cổng.", "close-registration", "Đóng cổng");
  if (action === "close-registration") return mutate(s => s.app.registrationStatus = "Đã đóng", "Cổng đăng ký đã đóng.");
  if (action === "student-drawer" || action === "matching-drawer" || action === "ojt-drawer") return studentDrawer(id);
  if (action === "suggest-match") return suggestMatchModal(id);
  if (action === "save-match") return mutate(s => s.app.suggestedMatch = { studentId: id, positionId: document.querySelector("[name=suggestedPosition]")?.value }, "Đã lưu đề xuất matching.");
  if (action === "delete-history-modal") return confirmModal("Xóa dữ liệu kỳ đã đóng", "Đây chỉ là mô phỏng, dữ liệu thật sẽ không bị xóa.", "delete-history", "Xác nhận");
  if (action === "delete-history") return mutate(() => { }, "Đã mô phỏng xóa dữ liệu lịch sử.");
}
function mutate(mutator, message, after) {
  state = updateState(mutator); closeModal(); render(); toast(message); if (after) after();
}
function confirmModal(titleText, body, action, label, id = "") {
  modal(titleText, `<p>${body}</p>`, `<button class="btn primary" data-action="${action}" data-id="${id}">${label}</button>`);
}
function applyPositionModal(id) {
  // F06.6: profile completeness gate
  const st = state.students.find(x => x.id === studentId);
  const missingFields = studentProfileMissing(st);
  if (missingFields.length) {
    return modal("Hồ sơ chưa hoàn thiện",
      `<p style="margin-bottom:12px">Bạn cần hoàn thiện hồ sơ trước khi ứng tuyển. Còn thiếu:</p>
       <ul style="margin:0 0 16px;padding-left:20px">${missingFields.map(m => `<li style="margin-bottom:4px"><strong>${m}</strong></li>`).join("")}</ul>
       <p style="font-size:13px;color:var(--muted)">Hồ sơ đầy đủ giúp nhà tuyển dụng đánh giá bạn tốt hơn.</p>`,
      `<a class="btn primary" href="#/student/profile">Hoàn thiện hồ sơ ngay</a>`
    );
  }
  const p = state.positions.find(x => x.id === id);
  if (!p) return;

  // F09.3: position must be approved
  if (p.status !== "Đã duyệt") {
    return modal("Vị trí chưa được duyệt", `<p>Vị trí <strong>${p.title}</strong> chưa được Admin phê duyệt. Vui lòng chọn vị trí khác.</p>`);
  }

  // F09.2: position must belong to active semester
  const activeSem = getActiveSemester();
  if (activeSem && p.semesterId && p.semesterId !== activeSem.id) {
    return modal("Kỳ OJT không phù hợp", `<p>Vị trí này thuộc kỳ <strong>${p.semesterId}</strong>, không phải kỳ đang active (<strong>${activeSem.name}</strong>).</p>`);
  }

  // F09.7: check all active apps in current semester (not just stored ID)
  const activeApps = state.applications.filter(a =>
    a.studentId === studentId && a.semesterId === activeSem?.id &&
    !["Rejected", "Từ chối offer"].includes(a.status)
  );
  if (activeApps.length > 0) {
    const existing = activeApps[0];
    return modal("Không thể đăng ký thêm",
      `<p>Bạn đang có hồ sơ active tại <strong>${existing.company}</strong> — <em>${existing.positionTitle}</em>.</p>
       <p style="margin-top:8px;font-size:13px;color:var(--muted)">Chỉ được ứng tuyển vị trí mới khi hồ sơ hiện tại bị từ chối.</p>`,
      `<a class="btn blue" href="#/student/application">${icon("assignment")} Xem hồ sơ của tôi</a>`
    );
  }

  // F09.4: deadline check
  if (p.deadline) {
    const today = new Date().toISOString().split("T")[0];
    if (today > p.deadline) {
      const fmt = p.deadline.split("-").reverse().join("-");
      return modal("Đã hết hạn ứng tuyển", `<p>Vị trí <strong>${p.title}</strong> đã đóng nhận hồ sơ từ ngày <strong>${fmt}</strong>.</p>`, `<a class="btn primary" href="#/student/jobs">Tìm vị trí khác</a>`);
    }
  }

  // F09.5: must have at least one CV
  if (!state.cvs || state.cvs.length === 0) {
    return modal("Chưa có CV",
      `<p>Bạn cần tải lên ít nhất một CV trước khi ứng tuyển.</p>
       <p style="font-size:13px;color:var(--muted)">Chỉ chấp nhận PDF hoặc DOCX, tối đa 5 MB.</p>`,
      `<a class="btn primary" href="#/student/cvs">${icon("upload_file")} Tải CV lên ngay</a>`
    );
  }

  // F09.1 & F09.6: apply form
  const defaultCv = state.cvs.find(c => c.default) || state.cvs[0];
  const cvOptions = state.cvs.map(cv =>
    `<option value="${cv.id}" ${cv.id === defaultCv?.id ? "selected" : ""}>${cv.name} (${cv.type})</option>`
  ).join("");
  modal("Ứng tuyển vị trí OJT", `
    <form data-form="submit-application" data-id="${id}">
      <div style="background:#f8fafc;border-radius:10px;padding:12px 14px;margin-bottom:16px">
        <p style="margin:0;font-weight:600;color:var(--navy)">${p.title}</p>
        <p style="margin:4px 0 0;font-size:13px;color:var(--muted)">${p.company} · ${p.location} · ${p.mode}</p>
      </div>
      <label class="field" style="margin-bottom:16px;">
        <span>CV ứng tuyển <span style="color:#ef4444">*</span></span>
        <select name="cvId" class="select" required>${cvOptions}</select>
      </label>
      <label class="field">
        <span>Cover Letter <span style="color:var(--muted);font-weight:400">(Tùy chọn)</span></span>
        <textarea name="coverLetter" rows="5" placeholder="Giới thiệu bản thân, lý do phù hợp với vị trí này, hoặc điểm nổi bật bạn muốn nhà tuyển dụng biết..."></textarea>
      </label>
      <div style="margin-top:20px" class="actions"><button type="submit" class="btn primary">${icon("send")} Nộp hồ sơ</button></div>
    </form>
  `);
}
function submitApplication(id, cvId, coverLetter) {
  const p = state.positions.find(x => x.id === id);
  if (!p) return;
  const today = new Date();
  const dateStr = `${String(today.getDate()).padStart(2,"0")}-${String(today.getMonth()+1).padStart(2,"0")}-${today.getFullYear()}`;
  mutate(s => {
    const newId = `app-${Date.now()}`;
    const cvObj = s.cvs.find(c => c.id === cvId) || s.cvs.find(c => c.default) || s.cvs[0];
    s.applications.push({
      id: newId, studentId, studentName: "Nguyễn Minh Anh",
      positionId: p.id, positionTitle: p.title, company: p.company,
      cv: cvObj?.name || "CV.pdf", cvId: cvObj?.id || null,
      coverLetter: coverLetter || "", status: "Mới nộp",
      submittedAt: dateStr, semesterId: getActiveSemester()?.id
    });
    s.app.studentApplicationId = newId;
    const st = s.students.find(x => x.id === studentId);
    if (st) { st.registration = "Đã đăng ký"; st.status = "Mới nộp"; }
    const pos = s.positions.find(x => x.id === id);
    if (pos) pos.applications = (pos.applications || 0) + 1;
  }, "Đã nộp hồ sơ ứng tuyển thành công!", () => go("/student/application"));
}
function candidateStatus(appId, status) {
  mutate(s => {
    const a = s.applications.find(x => x.id === appId); if (!a) return;
    a.status = status;
    const st = s.students.find(x => x.id === a.studentId); if (st) { st.status = status; st.registration = status === "Rejected" ? "Bị từ chối" : "Đã đăng ký"; }
    if (status === "Accepted" && !s.placements.find(p => p.studentId === a.studentId))
      s.placements.push({ id: `pl-${Date.now()}`, studentId: a.studentId, studentName: a.studentName, company: a.company, mentor: "Mentor doanh nghiệp", status: "Đang xử lý" });
  }, status === "Chờ SV xác nhận" ? `Đã gửi offer đến ${state.applications.find(x => x.id === appId)?.studentName} — chờ sinh viên xác nhận.` : `Đã cập nhật hồ sơ: ${status}.`);
}
function interviewModal(id) {
  const i = state.interviews.find(x => x.id === id);
  modal("Nhập kết quả phỏng vấn", `<form data-form="interview-result" data-id="${id}"><div class="form-grid"><label class="field"><span>Điểm kỹ thuật</span><input class="input" name="technical" type="number" value="4"></label><label class="field"><span>Giao tiếp</span><input class="input" name="communication" type="number" value="4"></label><label class="field"><span>Thái độ</span><input class="input" name="attitude" type="number" value="5"></label><label class="field"><span>Kết quả</span><select class="select" name="result"><option>Pass</option><option>Fail</option><option>Cần phỏng vấn lại</option></select></label></div><label class="field" style="margin-top:12px"><span>Nhận xét</span><textarea name="comment">${i?.studentName} phù hợp với vị trí.</textarea></label><br><button class="btn primary">Lưu kết quả</button></form>`);
}
function adjustQuotaModal(id) {
  const q = state.quotas.find(x => x.id === id);
  modal("Điều chỉnh quota", `<form data-form="adjust-quota" data-id="${id}"><label class="field"><span>Approved quota</span><input class="input" name="approved" type="number" value="${q.approved}"></label><br><button class="btn primary">Lưu điều chỉnh</button></form>`);
}
function quotaDrawer(id) {
  const q = state.quotas.find(x => x.id === id);
  drawer("Chi tiết quota", `<p><strong>${q.company}</strong> / ${q.track}</p><p>Requested: ${q.requested}<br>Approved: ${q.approved}<br>Filled: ${q.filled}</p>${badge(q.status)}<div class="actions" style="margin-top:16px"><button class="btn green" data-action="quota-status" data-id="${id}" data-status="Đã duyệt">Duyệt quota</button><button class="btn" data-action="adjust-quota" data-id="${id}">Điều chỉnh quota</button><button class="btn danger" data-action="quota-status" data-id="${id}" data-status="Từ chối">Từ chối</button></div>`);
}
function positionDrawer(id) {
  const p = state.positions.find(x => x.id === id);
  drawer("Chi tiết vị trí OJT", `<h2>${p.title}</h2><p>${p.company} - ${p.track} - ${p.location}</p><p>${p.description}</p>${badge(p.status)}<div class="actions" style="margin-top:16px"><button class="btn green" data-action="approve-position-modal" data-id="${id}">Duyệt</button><button class="btn" data-action="position-status" data-id="${id}" data-status="Cần chỉnh sửa">Yêu cầu chỉnh sửa</button><button class="btn danger" data-action="position-status" data-id="${id}" data-status="Từ chối">Từ chối</button></div>`);
}
function studentDrawer(id) {
  const s = state.students.find(x => x.id === id);
  const a = state.applications.find(x => x.studentId === id);
  drawer("Chi tiết sinh viên", `<h2>${s.name}</h2><p>${s.id} - ${s.major} - ${s.campus}</p><p>Track: ${s.track}<br>CV: ${s.cvStatus}<br>Đăng ký: ${s.registration}</p>${badge(s.status)}${a ? `<p><strong>Application:</strong> ${a.positionTitle} / ${a.company}</p>` : ""}<div class="actions"><button class="btn blue" data-action="suggest-match" data-id="${id}">Gợi ý vị trí khác</button></div>`);
}
function suggestMatchModal(id) {
  const s = state.students.find(x => x.id === id);
  modal("Gợi ý matching", `<p>Chọn vị trí khác cho ${s.name}.</p><select class="select" name="suggestedPosition">${approvedPositions().map(p => `<option value="${p.id}">${p.title} - ${p.company}</option>`).join("")}</select>`, `<button class="btn primary" data-action="save-match" data-id="${id}">Lưu đề xuất</button>`);
}

function handleSubmit(event) {
  const form = event.target.closest("form");
  if (!form) return;
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  if (event.submitter?.name) data[event.submitter.name] = event.submitter.value;
  if (form.dataset.form === "assign-bu") {
    if (!data.bu) return toast("Vui lòng chọn BU trước khi lưu.");
    mutate(s => { const a = s.applications.find(x => x.id === form.dataset.id); if (a) { a.assignedBU = data.bu; a.internType = data.internType; } }, `Đã phân vào ${data.bu} — ${data.internType}.`);
    return;
  }
  if (form.dataset.form === "student-profile") {
    mutate(s => {
      const st = s.students.find(x => x.id === studentId);
      if (!st) return;
      if (data.name) st.name = data.name;
      if (data.major) st.major = data.major;
      st.academicYear = data.academicYear || st.academicYear || "";
      if (data.email) st.email = data.email;
      if (data.phone) st.phone = data.phone;
      st.linkedin = data.linkedin || "";
      st.github = data.github || "";
      st.portfolio = data.portfolio || "";
    }, "Đã lưu hồ sơ thành công.");
    return;
  }
  if (form.dataset.form === "company-profile") {
    const now = new Date();
    const updatedAt = `${String(now.getDate()).padStart(2,"0")}-${String(now.getMonth()+1).padStart(2,"0")}-${now.getFullYear()} ${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
    mutate(s => {
      const c = s.companies.find(x => x.id === "fpt-software");
      if (!c) return;
      if (data.name) c.name = data.name;
      if (data.industry) c.industry = data.industry;
      c.website = data.website || c.website || "";
      c.description = data.description || c.description || "";
      c.address = data.address || c.address || "";
      c.contactPerson = data.contactPerson || c.contactPerson || "";
      if (data.contact) c.contact = data.contact;
      c.updatedAt = updatedAt;
    }, "Đã lưu hồ sơ công ty thành công.");
    return;
  }
  if (form.dataset.form === "create-semester") {
    const seasons = { Spring: ["01-01", "30-04"], Summer: ["01-05", "31-08"], Fall: ["01-09", "31-12"] };
    const name = `${data.season} ${data.year}`;
    const id = `${data.season.toLowerCase()}-${data.year}`;
    if (state.semesters.find(s => s.id === id)) return toast(`Kỳ ${name} đã tồn tại.`);
    const [start, end] = seasons[data.season];
    mutate(s => s.semesters.push({ id, name, startDate: `${start}-${data.year}`, endDate: `${end}-${data.year}`, status: "Draft", students: 0, placements: 0 }), `Đã tạo kỳ ${name} (Draft).`);
    return;
  }
  if (form.dataset.form === "register-company") {
    const companyId = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    state = updateState(s => s.companies.push({ id: companyId, name: data.name, industry: data.industry, tracks: "", status: "Chờ duyệt", quota: 0, contact: data.contact, website: data.website || "", address: data.address || "", contactPerson: data.contactPerson || "", description: data.description || "" }));
    toast("Đăng ký thành công! Tài khoản đang chờ Phòng QHDN duyệt.");
    return go("/employer/dashboard");
  }
  if (form.dataset.form === "schedule-interview") {
    const a = state.applications.find(x => x.id === form.dataset.id);
    if (!a) return;
    const dateStr = data.date.split("-").reverse().join("-");
    const timeStr = `${dateStr} ${data.time}`;
    const conflict = state.interviews.find(i =>
      i.studentId === a.studentId &&
      i.time === timeStr &&
      i.status !== "Đã hủy"
    );
    if (conflict) {
      closeModal();
      modal("Trùng lịch phỏng vấn",
        `<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:16px;margin-bottom:8px">
          ${icon("warning")} <strong>${a.studentName}</strong> đã có lịch phỏng vấn với
          <strong>${conflict.company}</strong> lúc <strong>${conflict.time}</strong>.
        </div>
        <p>Vui lòng chọn khung giờ khác để tránh xung đột lịch.</p>`
      );
      return;
    }
    mutate(s => {
      s.interviews.push({
        id: `int-${Date.now()}`,
        studentId: a.studentId,
        studentName: a.studentName,
        company: "FPT Software",
        position: a.positionTitle,
        time: timeStr,
        mode: data.mode,
        location: data.location || "",
        note: data.note || "",
        status: "Đã lên lịch",
        result: "",
      });
      const app = s.applications.find(x => x.id === a.id);
      if (app) app.status = "Phỏng vấn";
    }, `Đã gửi lời mời phỏng vấn đến ${a.studentName} — ${timeStr}.`);
    return;
  }
  if (form.dataset.form === "submit-application") {
    submitApplication(form.dataset.id, data.cvId, data.coverLetter);
  }
  if (form.dataset.form === "create-position") {
    const newId = `pos-${Date.now()}`;
    const semId = getActiveSemester()?.id || "";
    state = updateState(s => s.positions.push({
      id: newId,
      title: data.title, company: "FPT Software", companyId: "fpt-software",
      department: data.department || "", track: data.track, mode: data.mode,
      location: data.location, quota: Number(data.quota), applications: 0,
      status: "Chờ duyệt", semesterId: semId,
      duration: data.duration || "", allowance: data.allowance || "",
      deadline: data.deadline || "",
      description: data.description || "",
      skills: (data.skills || "").split(",").map(x => x.trim()).filter(Boolean),
      preferredSkills: (data.preferredSkills || "").split(",").map(x => x.trim()).filter(Boolean),
    }));
    toast("Vị trí đã được gửi cho Phòng QHDN duyệt (Chờ duyệt).");
    return go("/employer/positions");
  }
  if (form.dataset.form === "admin-edit-company") {
    mutate(s => {
      const c = s.companies.find(x => x.id === form.dataset.id);
      if (!c) return;
      c.name = data.name || c.name;
      c.industry = data.industry || c.industry;
      c.tracks = data.tracks || c.tracks;
      c.contact = data.contact || c.contact;
      c.contactPerson = data.contactPerson || c.contactPerson;
      c.website = data.website || c.website;
      c.address = data.address || c.address;
      c.quota = Number(data.quota) || c.quota;
      c.description = data.description || c.description;
    }, "Đã cập nhật thông tin doanh nghiệp.", () => go(`/admin/companies/${form.dataset.id}`));
    return;
  }
  if (form.dataset.form === "edit-position") {
    mutate(s => {
      const p = s.positions.find(x => x.id === form.dataset.id);
      if (!p) return;
      p.title = data.title || p.title;
      p.department = data.department || p.department || "";
      p.track = data.track || p.track;
      p.mode = data.mode || p.mode;
      p.location = data.location || p.location;
      p.quota = Number(data.quota) || p.quota;
      p.duration = data.duration || p.duration || "";
      p.allowance = data.allowance || p.allowance || "";
      p.deadline = data.deadline || p.deadline || "";
      p.description = data.description || p.description;
      p.skills = (data.skills || "").split(",").map(x => x.trim()).filter(Boolean);
      p.preferredSkills = (data.preferredSkills || "").split(",").map(x => x.trim()).filter(Boolean);
      p.status = "Chờ duyệt";
      delete p.adminNote;
    }, "Đã cập nhật và gửi lại cho Admin duyệt.");
    return go(`/employer/positions/${form.dataset.id}`);
  }
  if (form.dataset.form === "evaluation") {
    const sid = form.dataset.id;
    const newStatus = data.mode === "send" ? "Đã gửi" : "Nháp";
    mutate(s => {
      let ev = s.evaluations.find(e => e.studentId === sid);
      if (ev) { Object.assign(ev, data); ev.status = newStatus; }
      else s.evaluations.push({ id: `ev-${Date.now()}`, studentId: sid, ...data, status: newStatus });
    }, data.mode === "send" ? "Đã gửi đánh giá cho Phòng QHDN." : "Đã lưu nháp đánh giá.");
    if (data.mode === "send") go("/employer/evaluations");
  }
  if (form.dataset.form === "interview-result") {
    mutate(s => { const i = s.interviews.find(x => x.id === form.dataset.id); if (i) { i.result = data.result; i.status = "Đã có kết quả"; } }, "Đã lưu kết quả phỏng vấn.");
  }
  if (form.dataset.form === "adjust-quota") {
    mutate(s => { const q = s.quotas.find(x => x.id === form.dataset.id); if (q) { q.approved = Number(data.approved); q.status = "Đã duyệt"; } }, "Đã điều chỉnh và duyệt quota.");
  }
}
function handleInput(event) {
  const search = event.target.closest("[data-search]");
  if (search) return setQuery(search.dataset.search, search.value);
  const file = event.target.closest("[data-file]");
  if (file) {
    const name = file.files?.[0]?.name || "eligible_students_summer_2026.xlsx";
    const el = document.querySelector("#import-file-name");
    if (el) el.textContent = `Đã chọn file: ${name}`;
  }
  const cvUpload = event.target.closest("[data-cv-upload]");
  if (cvUpload && cvUpload.files?.[0]) {
    const file = cvUpload.files[0];
    // F07.2: Validate format
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (ext !== ".pdf" && ext !== ".docx") return toast("Chỉ chấp nhận file PDF hoặc DOCX.");
    if (file.size > 5 * 1024 * 1024) return toast("File vượt quá dung lượng tối đa 5 MB.");
    const type = ext === ".docx" ? "DOCX" : "PDF";
    const sizeKB = Math.round(file.size / 1024);
    const sizeStr = sizeKB >= 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
    const today = new Date();
    const updatedAt = `${String(today.getDate()).padStart(2,"0")}-${String(today.getMonth()+1).padStart(2,"0")}-${today.getFullYear()}`;
    const reader = new FileReader();
    reader.onload = (e) => {
      state = updateState(s => {
        const isFirst = s.cvs.length === 0;
        s.cvs.push({ id: `cv-${Date.now()}`, name: file.name, type, size: sizeStr, default: isFirst, updatedAt, dataUrl: e.target.result });
        if (isFirst) s.cvs[0].default = true;
      });
      render();
      toast(`Đã tải lên: ${file.name}`);
    };
    reader.readAsDataURL(file);
    return;
  }
  const logoUpload = event.target.closest("[data-logo-upload]");
  if (logoUpload && logoUpload.files?.[0]) {
    const file = logoUpload.files[0];
    if (file.size > 2 * 1024 * 1024) return toast("File logo vượt quá 2MB.");
    const reader = new FileReader();
    reader.onload = (e) => {
      state = updateState(s => { const c = s.companies.find(x => x.id === "fpt-software"); if (c) c.logo = e.target.result; });
      const preview = document.querySelector("#logo-preview");
      if (preview) preview.src = e.target.result;
      toast("Đã cập nhật logo công ty.");
    };
    reader.readAsDataURL(file);
    return;
  }
  if (event.target.id === "semester-season" || event.target.name === "year") {
    const seasonEl = document.querySelector("#semester-season");
    const yearEl = document.querySelector("[name='year']");
    const startEl = document.querySelector("#semester-start");
    const endEl = document.querySelector("#semester-end");
    if (seasonEl && yearEl && startEl && endEl) {
      const opt = seasonEl.options[seasonEl.selectedIndex];
      startEl.value = `${opt.dataset.start}-${yearEl.value}`;
      endEl.value = `${opt.dataset.end}-${yearEl.value}`;
    }
  }
}
