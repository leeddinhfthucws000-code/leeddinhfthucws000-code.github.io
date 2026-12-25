/* ================================================================== */
/*  ZABORAN — CYBERSECURITY PORTFOLIO                                 */
/*  File: script.js                                                   */
/*  Toàn bộ chú thích trong file này viết bằng Tiếng Việt để dễ hiểu  */
/*  cách hoạt động và dễ chỉnh sửa về sau.                            */
/*                                                                    */
/*  LƯU Ý: File được load bằng <script src="script.js" defer> nên     */
/*  DOM đã sẵn sàng khi script chạy, không cần bọc DOMContentLoaded.  */
/* ================================================================== */


/* ================================================================== */
/*  1. HỆ THỐNG CHUYỂN ĐỔI SECTION (SPA NAVIGATION)                    */
/* ================================================================== */

/**
 * Chuyển hiển thị sang section có id = targetId:
 *   - Ẩn tất cả section khác, chỉ gắn class "active" cho section đích
 *   - Cập nhật trạng thái gạch chân "active" trên Navbar
 *   - Cuộn mượt về đầu trang
 *
 * @param {string} targetId - "home" | "projects" | "roadmap" | "contact"
 */
function switchSection(targetId) {
    var navTarget = targetId.indexOf('project-') === 0 ? 'projects' : targetId;

    document.querySelectorAll('.page-section').forEach(function (section) {
        section.classList.toggle('active', section.id === targetId);
    });

    document.querySelectorAll('.nav-link[data-target]').forEach(function (link) {
        link.classList.toggle('active', link.dataset.target === navTarget);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Gắn sự kiện click cho các phần tử điều hướng:
 *   - Link trên Navbar / logo thương hiệu / nút Back to Home ([data-target])
 *   - 3 thẻ preview ở cuối trang Home ([data-goto])
 *   - Logo nổi cố định ở góc dưới bên phải (#floating-logo)
 */
function initNavigation() {
    document.querySelectorAll('[data-target]').forEach(function (element) {
        element.addEventListener('click', function (event) {
            event.preventDefault();
            switchSection(element.dataset.target);
        });
    });

    document.querySelectorAll('.preview-card[data-goto]').forEach(function (card) {
        card.addEventListener('click', function () {
            switchSection(card.dataset.goto);
        });
    });

    document.querySelectorAll('.project-card-clickable[data-project-target]').forEach(function (card) {
        card.addEventListener('click', function () {
            switchSection(card.dataset.projectTarget);
        });
        card.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                switchSection(card.dataset.projectTarget);
            }
        });
    });

    var floatingLogo = document.getElementById('floating-logo');
    if (floatingLogo) {
        floatingLogo.addEventListener('click', function (event) {
            event.preventDefault();
            switchSection('home');
        });
    }
}


/* ================================================================== */
/*  2. HIỆU ỨNG NỀN MẠCH ĐIỆN TỬ PCB & ĐÈN LED CHẠY DÂY (#circuit-bg) */
/*                                                                    */
/*  Khôi phục đúng phong cách bản đầu tiên:                           */
/*    - Các đường dây mạch vuông góc 90 độ trên lưới (không phải sao) */
/*    - Nút giao (node) ở các khúc cua của dây mạch                   */
/*    - Các xung đèn LED trắng phát sáng + đuôi mờ chạy dọc theo dây  */
/* ================================================================== */
function initCircuitBackground() {
    var canvas = document.getElementById('circuit-bg');
    if (!canvas) return;

    var ctx = canvas.getContext('2d');
    var width = 0;
    var height = 0;
    var traces = [];
    var pulses = [];

    var CONFIG = {
        gridSize: 80,                                // Kích thước mỗi ô lưới mạch (px)
        traceCount: 16,                              // Số lượng đường mạch trên desktop
        pulseCount: 12,                              // Số xung LED chạy đồng thời
        pulseSpeed: 0.75,                            // Tốc độ chạy của xung LED (px/frame)
        traceColor: 'rgba(42, 45, 52, 0.65)',        // Màu dây mạch xám tối
        nodeColor: 'rgba(82, 86, 96, 0.8)',          // Màu chấm nút giao trên dây
        pulseColor: 'rgba(255, 255, 255, 0.55)',     // Tâm xung LED trắng sáng
        pulseGlow: 'rgba(255, 255, 255, 0.14)',      // Quầng sáng LED quanh xung
        trailColor: 'rgba(228, 228, 231, 0.14)'      // Vệt sáng kéo dài phía sau xung
    };

    /**
     * Cập nhật kích thước canvas khớp cửa sổ hiện tại và dựng lại mạng dây mạch.
     */
    function resizeCanvas() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        buildTraces();
        buildPulses();
    }

    /**
     * Tạo các đường dây mạch đi theo hướng ngang/dọc vuông góc 90 độ trên lưới.
     */
    function buildTraces() {
        traces = [];
        var cols = Math.max(1, Math.ceil(width / CONFIG.gridSize));
        var rows = Math.max(1, Math.ceil(height / CONFIG.gridSize));
        var count = width < 640 ? Math.floor(CONFIG.traceCount * 0.65) : CONFIG.traceCount;

        for (var i = 0; i < count; i++) {
            var x = Math.floor(Math.random() * cols) * CONFIG.gridSize;
            var y = Math.floor(Math.random() * rows) * CONFIG.gridSize;
            var segments = 3 + Math.floor(Math.random() * 4);
            var points = [{ x: x, y: y }];

            // Đi xen kẽ hướng ngang / dọc để tạo các góc cua vuông 90 độ chuẩn PCB
            var horizontal = Math.random() > 0.5;
            for (var s = 0; s < segments; s++) {
                var step = (1 + Math.floor(Math.random() * 3)) * CONFIG.gridSize;
                var dir = Math.random() > 0.5 ? 1 : -1;

                if (horizontal) {
                    x += step * dir;
                } else {
                    y += step * dir;
                }

                x = Math.max(0, Math.min(width, x));
                y = Math.max(0, Math.min(height, y));

                var last = points[points.length - 1];
                if (x !== last.x || y !== last.y) {
                    points.push({ x: x, y: y });
                }
                horizontal = !horizontal;
            }

            if (points.length >= 2) {
                traces.push(points);
            }
        }
    }

    /**
     * Khởi tạo các xung LED gắn lên các đường mạch vừa tạo.
     */
    function buildPulses() {
        pulses = [];
        if (traces.length === 0) return;

        var count = width < 640 ? Math.floor(CONFIG.pulseCount * 0.65) : CONFIG.pulseCount;
        for (var i = 0; i < count; i++) {
            pulses.push({
                traceIndex: Math.floor(Math.random() * traces.length),
                segmentIndex: 0,
                progress: 0,
                speed: CONFIG.pulseSpeed * (0.75 + Math.random() * 0.55),
                delay: Math.random() * 140
            });
        }
    }

    /**
     * Tính tọa độ hiện tại của một xung LED trên đoạn dây nó đang đi qua.
     */
    function getPulsePosition(pulse) {
        var trace = traces[pulse.traceIndex];
        if (!trace || pulse.segmentIndex >= trace.length - 1) return null;

        var start = trace[pulse.segmentIndex];
        var end = trace[pulse.segmentIndex + 1];

        return {
            x: start.x + (end.x - start.x) * pulse.progress,
            y: start.y + (end.y - start.y) * pulse.progress,
            start: start,
            end: end
        };
    }

    /**
     * Vẽ lớp dây mạch tĩnh + các điểm nút giao.
     */
    function drawTraces() {
        ctx.strokeStyle = CONFIG.traceColor;
        ctx.lineWidth = 1.25;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        traces.forEach(function (points) {
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (var i = 1; i < points.length; i++) {
                ctx.lineTo(points[i].x, points[i].y);
            }
            ctx.stroke();

            ctx.fillStyle = CONFIG.nodeColor;
            points.forEach(function (p) {
                ctx.beginPath();
                ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
                ctx.fill();
            });
        });
    }

    /**
     * Cập nhật vị trí và vẽ các xung LED phát sáng chạy dọc theo dây mạch.
     */
    function updateAndDrawPulses() {
        pulses.forEach(function (pulse) {
            if (pulse.delay > 0) {
                pulse.delay -= 1;
                return;
            }

            var pos = getPulsePosition(pulse);
            if (!pos) {
                pulse.traceIndex = Math.floor(Math.random() * traces.length);
                pulse.segmentIndex = 0;
                pulse.progress = 0;
                pulse.delay = Math.random() * 90;
                return;
            }

            // Vệt sáng kéo dài phía sau xung LED
            var trailStart = Math.max(0, pulse.progress - 0.18);
            var tx = pos.start.x + (pos.end.x - pos.start.x) * trailStart;
            var ty = pos.start.y + (pos.end.y - pos.start.y) * trailStart;

            ctx.strokeStyle = CONFIG.trailColor;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();

            // Quầng sáng LED mờ
            ctx.fillStyle = CONFIG.pulseGlow;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
            ctx.fill();

            // Tâm điểm LED trắng sáng
            ctx.fillStyle = CONFIG.pulseColor;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 2.2, 0, Math.PI * 2);
            ctx.fill();

            // Tiến lên dọc theo đoạn dây hiện tại
            var segLength = Math.hypot(pos.end.x - pos.start.x, pos.end.y - pos.start.y);
            var stepProgress = segLength > 0 ? (pulse.speed / segLength) : 1;
            pulse.progress += stepProgress;

            if (pulse.progress >= 1) {
                pulse.progress = 0;
                pulse.segmentIndex += 1;
            }
        });
    }

    function render() {
        ctx.clearRect(0, 0, width, height);
        drawTraces();
        updateAndDrawPulses();
        requestAnimationFrame(render);
    }

    resizeCanvas();
    render();

    var resizeTimer = null;
    window.addEventListener('resize', function () {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resizeCanvas, 180);
    });
}


/* ================================================================== */
/*  3. HIỆU ỨNG GÕ CHỮ ĐỘNG (#typing-role)                             */
/* ================================================================== */
function initTypingEffect() {
    var el = document.getElementById('typing-role');
    if (!el) return;

    var ROLES = [
        'Blue Team Defender',
        'SOC Analyst Aspirant',
        'DFIR & Memory Forensics',
        'KMA Information Security Student'
    ];

    var TYPE_SPEED = 80;
    var DELETE_SPEED = 45;
    var HOLD_TIME = 1800;
    var PAUSE_BEFORE_NEXT = 400;

    var roleIndex = 0;
    var charIndex = 0;
    var isDeleting = false;

    function tick() {
        var currentRole = ROLES[roleIndex];
        var delay;

        if (isDeleting) {
            charIndex--;
            delay = DELETE_SPEED;
        } else {
            charIndex++;
            delay = TYPE_SPEED;
        }

        el.textContent = currentRole.substring(0, charIndex);

        if (!isDeleting && charIndex === currentRole.length) {
            isDeleting = true;
            delay = HOLD_TIME;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % ROLES.length;
            delay = PAUSE_BEFORE_NEXT;
        }

        setTimeout(tick, delay);
    }

    tick();
}


/* ================================================================== */
/*  4. BẤM ĐỂ MỞ / ĐÓNG LINK GITHUB TRONG ROADMAP & DEVELOPMENT        */
/*  Khi người dùng thêm các khối .roadmap-item vào code HTML, bấm vào  */
/*  .roadmap-trigger sẽ tự động xổ ra hoặc thu gọn phần link GitHub.   */
/* ================================================================== */
function initRoadmapLinks() {
    document.querySelectorAll('.roadmap-trigger').forEach(function (trigger) {
        trigger.addEventListener('click', function () {
            var item = trigger.closest('.roadmap-item');
            if (!item) return;

            var isOpen = item.classList.toggle('open');
            trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    });
}


/* ================================================================== */
/*  5. COPY EMAIL (#copy-email-btn & #copy-email-mini) + TOAST         */
/* ================================================================== */

var EMAIL_ADDRESS = 'leeddinhfthucws000@gmail.com';
var toastHideTimer = null;

function showToast(message) {
    var toast = document.getElementById('toast');
    var toastMessage = document.getElementById('toast-message');
    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastHideTimer);
    toastHideTimer = setTimeout(function () {
        toast.classList.remove('show');
    }, 2500);
}

function fallbackCopyText(text) {
    var tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.focus();
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
}

function initCopyEmail() {
    var buttons = document.querySelectorAll('#copy-email-btn, #copy-email-mini');

    buttons.forEach(function (button) {
        button.addEventListener('click', function (event) {
            event.stopPropagation();

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(EMAIL_ADDRESS)
                    .then(function () {
                        showToast('Email copied to clipboard!');
                    })
                    .catch(function () {
                        fallbackCopyText(EMAIL_ADDRESS);
                        showToast('Email copied to clipboard!');
                    });
            } else {
                fallbackCopyText(EMAIL_ADDRESS);
                showToast('Email copied to clipboard!');
            }
        });
    });
}


/* ================================================================== */
/*  6. CẬP NHẬT NĂM HIỆN TẠI Ở FOOTER (#current-year)                  */
/* ================================================================== */
function initCurrentYear() {
    var yearEl = document.getElementById('current-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
}


/* ================================================================== */
/*  7. PHÍM TẮT CHUYỂN SECTION (1 / 2 / 3 / 4 / 5)                     */
/* ================================================================== */
function initKeyboardShortcuts() {
    var SHORTCUT_MAP = {
        '1': 'home',
        '2': 'projects',
        '3': 'achievements',
        '4': 'roadmap',
        '5': 'contact'
    };

    document.addEventListener('keydown', function (event) {
        var activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

        var targetSection = SHORTCUT_MAP[event.key];
        if (targetSection) {
            switchSection(targetSection);
        }
    });
}


/* ================================================================== */
/*  7B. BỘ LỌC DANH MỤC THÀNH TỰU & LIGHTBOX XEM CHỨNG CHỈ             */
/* ================================================================== */
function initAchievementFilters() {
    var filterButtons = document.querySelectorAll('.filter-pill[data-filter]');
    var groups = document.querySelectorAll('.achievement-group[data-category]');
    if (!filterButtons.length || !groups.length) return;

    filterButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var selected = btn.dataset.filter;

            filterButtons.forEach(function (b) {
                b.classList.toggle('active', b === btn);
            });

            groups.forEach(function (group) {
                var match = selected === 'all' || group.dataset.category === selected;
                group.hidden = !match;
            });
        });
    });
}

function initCertLightbox() {
    var lightbox = document.getElementById('cert-lightbox');
    var titleEl = document.getElementById('lightbox-title');
    var bodyEl = document.getElementById('lightbox-body');
    var verifyLink = document.getElementById('lightbox-verify');
    var newTabLink = document.getElementById('lightbox-newtab');
    var viewButtons = document.querySelectorAll('.cert-view-btn');
    if (!lightbox || !titleEl || !bodyEl || !viewButtons.length) return;

    function closeLightbox() {
        lightbox.hidden = true;
        bodyEl.innerHTML = '';
        document.body.style.overflow = '';
    }

    function renderFallbackCard(data) {
        if (newTabLink) newTabLink.hidden = true;
        bodyEl.innerHTML = '';

        var card = document.createElement('div');
        card.className = 'lightbox-fallback-card';

        var badge = document.createElement('span');
        badge.className = 'lightbox-fallback-badge';
        badge.textContent = 'Verified Achievement';

        var h4 = document.createElement('h4');
        h4.textContent = data.title;

        var issuer = document.createElement('p');
        issuer.className = 'lightbox-fallback-issuer';
        issuer.textContent = data.issuer;

        var holder = document.createElement('p');
        holder.className = 'lightbox-fallback-holder';
        holder.textContent = 'Issued to: ' + data.holder;

        var desc = document.createElement('p');
        desc.className = 'lightbox-fallback-desc';
        desc.textContent = data.desc;

        var hint = document.createElement('p');
        hint.className = 'lightbox-fallback-hint';
        hint.textContent = 'Save exported certificate image to "' + data.src + '" to display the full scan here.';

        card.appendChild(badge);
        card.appendChild(h4);
        card.appendChild(issuer);
        card.appendChild(holder);
        card.appendChild(desc);
        card.appendChild(hint);
        bodyEl.appendChild(card);
    }

    function openLightbox(btn) {
        var data = {
            title: btn.dataset.certTitle || 'Certificate Preview',
            issuer: btn.dataset.certIssuer || '',
            holder: btn.dataset.certHolder || 'Le Dinh Thuc (ZaborAn)',
            src: btn.dataset.certSrc || '',
            pdf: btn.dataset.certPdf || '',
            verify: btn.dataset.certVerify || '',
            desc: btn.dataset.certDesc || ''
        };

        if (verifyLink) {
            if (data.verify) {
                verifyLink.href = data.verify;
                verifyLink.hidden = false;
            } else {
                verifyLink.hidden = true;
            }
        }

        titleEl.textContent = data.title;
        bodyEl.innerHTML = '';

        var openTarget = data.pdf || data.src;
        if (!data.src) {
            renderFallbackCard(data);
        } else if (data.src.toLowerCase().endsWith('.pdf')) {
            if (newTabLink) {
                newTabLink.href = openTarget;
                newTabLink.hidden = false;
            }
            var frame = document.createElement('iframe');
            frame.className = 'lightbox-pdf';
            frame.src = data.src;
            frame.title = data.title;
            bodyEl.appendChild(frame);
        } else {
            if (newTabLink) {
                newTabLink.href = openTarget;
                newTabLink.hidden = false;
            }
            var img = document.createElement('img');
            img.className = 'lightbox-img';
            img.alt = data.title;
            img.onerror = function () {
                renderFallbackCard(data);
            };
            img.src = data.src;
            bodyEl.appendChild(img);
        }

        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
    }

    viewButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            openLightbox(btn);
        });
    });

    lightbox.querySelectorAll('[data-lightbox-close]').forEach(function (el) {
        el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !lightbox.hidden) {
            closeLightbox();
        }
    });
}


/* ================================================================== */
/*  8. FORM QUICK MESSAGE (#quick-message-form)                        */
/*  Gửi ngầm qua fetch() để người xem KHÔNG bị chuyển sang trang lỗi   */
/*  521 khi server trung gian (FormSubmit) gặp sự cố.                  */
/*                                                                    */
/*  TÙY CHỌN NÂNG CẤP (KHÔNG BẮT BUỘC):                                */
/*  Nếu muốn gửi ngầm 100% qua Web3Forms (ổn định hơn FormSubmit),     */
/*  vào https://web3forms.com nhập email để lấy mã Access Key miễn phí */
/*  rồi dán vào biến WEB3FORMS_ACCESS_KEY bên dưới.                    */
/*  Nếu để trống (''), web sẽ thử gửi ngầm qua FormSubmit AJAX trước,  */
/*  và nếu server bảo trì / lỗi 521 thì tự bật 2 nút gửi nhanh 1-click */
/*  qua Gmail Web hoặc ứng dụng Mail đã điền sẵn toàn bộ nội dung.     */
/* ================================================================== */
var WEB3FORMS_ACCESS_KEY = '';

function initQuickMessageForm() {
    var form = document.getElementById('quick-message-form');
    if (!form) return;

    var emailField = document.getElementById('msg-email');
    var subjectField = document.getElementById('msg-subject');
    var bodyField = document.getElementById('msg-body');
    var submitBtn = document.getElementById('send-msg-btn');
    var fallbackBox = document.getElementById('mail-fallback-box');
    var gmailLink = document.getElementById('fallback-gmail-link');
    var mailtoLink = document.getElementById('fallback-mailto-link');

    /**
     * Tạo sẵn đường dẫn mở trực tiếp khung soạn thư Gmail Web & Mail App
     * với đầy đủ người nhận, tiêu đề và nội dung người dùng vừa gõ.
     */
    function updateFallbackLinks() {
        var sender = emailField ? emailField.value.trim() : '';
        var subject = subjectField ? subjectField.value.trim() : '';
        var body = bodyField ? bodyField.value.trim() : '';

        var formattedSubject = '[Portfolio] ' + (subject || 'New Message');
        var formattedBody = (sender ? 'Sender Email: ' + sender + '\n\n' : '') + body;

        var encodedTo = encodeURIComponent(EMAIL_ADDRESS);
        var encodedSubject = encodeURIComponent(formattedSubject);
        var encodedBody = encodeURIComponent(formattedBody);

        if (gmailLink) {
            gmailLink.href =
                'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodedTo +
                '&su=' + encodedSubject +
                '&body=' + encodedBody;
        }

        if (mailtoLink) {
            mailtoLink.href =
                'mailto:' + EMAIL_ADDRESS +
                '?subject=' + encodedSubject +
                '&body=' + encodedBody;
        }
    }

    // Luôn đồng bộ nội dung vào 2 nút dự phòng khi người dùng sửa lại chữ
    [emailField, subjectField, bodyField].forEach(function (field) {
        if (!field) return;
        field.addEventListener('input', function () {
            if (fallbackBox && !fallbackBox.hidden) {
                updateFallbackLinks();
            }
        });
    });

    [gmailLink, mailtoLink].forEach(function (link) {
        if (!link) return;
        link.addEventListener('click', function () {
            updateFallbackLinks();
            showToast('Opening pre-filled email composer...');
        });
    });

    form.addEventListener('submit', function (event) {
        event.preventDefault();

        var sender = emailField ? emailField.value.trim() : '';
        var subject = subjectField ? subjectField.value.trim() : '';
        var body = bodyField ? bodyField.value.trim() : '';

        if (!sender || !subject || !body) {
            showToast('Please fill in all fields before sending.');
            return;
        }

        updateFallbackLinks();

        // Nếu đang mở trực tiếp từ ổ đĩa (file://), chuyển luôn sang khung chọn Gmail / Mail App
        if (window.location.protocol === 'file:' && !WEB3FORMS_ACCESS_KEY.trim()) {
            if (fallbackBox) fallbackBox.hidden = false;
            showToast('Local preview: choose Gmail or Mail App below.');
            return;
        }

        var originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Sending...</span>';
        }

        // Giới hạn chờ tối đa 4 giây để không bị treo nếu server trung gian sập
        var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timeoutId = controller
            ? setTimeout(function () { controller.abort(); }, 4000)
            : null;

        var endpoint = '';
        var payload = {};

        if (WEB3FORMS_ACCESS_KEY.trim()) {
            endpoint = 'https://api.web3forms.com/submit';
            payload = {
                access_key: WEB3FORMS_ACCESS_KEY.trim(),
                email: sender,
                subject: '[Portfolio] ' + subject,
                message: body,
                from_name: sender
            };
        } else {
            endpoint = 'https://formsubmit.co/ajax/' + EMAIL_ADDRESS;
            payload = {
                email: sender,
                _subject: '[Portfolio] ' + subject,
                message: body,
                _template: 'table',
                _captcha: 'false'
            };
        }

        fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload),
            signal: controller ? controller.signal : undefined
        })
            .then(function (response) {
                return response.json().then(function (data) {
                    return { ok: response.ok, data: data };
                });
            })
            .then(function (result) {
                var isSuccess =
                    result.ok &&
                    result.data &&
                    (result.data.success === true || result.data.success === 'true');

                if (isSuccess) {
                    if (fallbackBox) fallbackBox.hidden = true;
                    form.reset();
                    showToast('Message sent successfully!');
                } else {
                    if (fallbackBox) fallbackBox.hidden = false;
                    showToast('Direct relay unavailable — send via Gmail or Mail App below.');
                }
            })
            .catch(function () {
                if (fallbackBox) fallbackBox.hidden = false;
                showToast('Direct relay unavailable — send via Gmail or Mail App below.');
            })
            .finally(function () {
                if (timeoutId) clearTimeout(timeoutId);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnHTML;
                }
            });
    });
}


/* ================================================================== */
/*  KHỞI CHẠY TOÀN BỘ TÍNH NĂNG                                        */
/* ================================================================== */
initNavigation();
initCircuitBackground();
initTypingEffect();
initRoadmapLinks();
initCopyEmail();
initCurrentYear();
initKeyboardShortcuts();
initAchievementFilters();
initCertLightbox();
initQuickMessageForm();
