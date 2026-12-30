(function () {
    const REPO = 'sahhosseini69-commits/Mirori';

    function isAndroidApp() {
        return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    }

    function parseBuildNumber(tag) {
        if (!tag) return 0;
        const parts = String(tag).replace(/^v/i, '').split('.');
        return parseInt(parts[parts.length - 1], 10) || 0;
    }

    function injectStyles() {
        if (document.getElementById('mirori-updater-style')) return;
        const style = document.createElement('style');
        style.id = 'mirori-updater-style';
        style.textContent = `
            #mirori-update-bar {
                position: fixed;
                bottom: 16px;
                left: 14px;
                right: 14px;
                z-index: 999999;
                background: rgba(24, 34, 45, 0.96);
                backdrop-filter: blur(14px);
                -webkit-backdrop-filter: blur(14px);
                color: #fff;
                border-radius: 16px;
                padding: 12px 14px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.38);
                border: 1px solid rgba(255, 255, 255, 0.1);
                font-family: inherit;
                direction: rtl;
                transform: translateY(130%);
                transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
            }
            #mirori-update-bar.visible { transform: translateY(0); }
            .mu-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
            .mu-info { flex: 1; min-width: 0; }
            .mu-title { font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 2px; }
            .mu-sub { font-size: 12px; color: rgba(255, 255, 255, 0.72); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .mu-btn {
                background: #2aabee;
                color: #fff;
                border: none;
                border-radius: 10px;
                padding: 8px 14px;
                font-size: 13px;
                font-weight: 700;
                cursor: pointer;
                white-space: nowrap;
                transition: opacity 0.2s, transform 0.15s;
            }
            .mu-btn:active { transform: scale(0.96); }
            .mu-btn.ready { background: #34c759; }
            .mu-close {
                background: transparent;
                border: none;
                color: rgba(255, 255, 255, 0.55);
                font-size: 18px;
                padding: 2px 6px;
                cursor: pointer;
            }
            .mu-progress-wrap {
                margin-top: 10px;
                height: 5px;
                background: rgba(255, 255, 255, 0.14);
                border-radius: 99px;
                overflow: hidden;
                display: none;
            }
            .mu-progress-fill {
                height: 100%;
                width: 0%;
                background: linear-gradient(90deg, #2aabee, #4cd964);
                border-radius: 99px;
                transition: width 0.2s ease;
            }
        `;
        document.head.appendChild(style);
    }

    function showUpdateBar(release, apkUrl) {
        injectStyles();
        const existing = document.getElementById('mirori-update-bar');
        if (existing) existing.remove();

        const bar = document.createElement('div');
        bar.id = 'mirori-update-bar';
        bar.innerHTML = `
            <div class="mu-row">
                <button class="mu-close" id="mu-close" aria-label="بستن">×</button>
                <div class="mu-info">
                    <div class="mu-title">آپدیت جدید میروری (${release.tag_name})</div>
                    <div class="mu-sub" id="mu-sub">${release.body ? release.body.split('\n')[0] : 'نسخه جدید آماده دانلود است'}</div>
                </div>
                <button class="mu-btn" id="mu-action">دانلود</button>
            </div>
            <div class="mu-progress-wrap" id="mu-progress-wrap">
                <div class="mu-progress-fill" id="mu-progress-fill"></div>
            </div>
        `;
        document.body.appendChild(bar);
        requestAnimationFrame(() => bar.classList.add('visible'));

        const actionBtn = document.getElementById('mu-action');
        const subText = document.getElementById('mu-sub');
        const progWrap = document.getElementById('mu-progress-wrap');
        const progFill = document.getElementById('mu-progress-fill');
        const closeBtn = document.getElementById('mu-close');

        let state = 'idle'; // idle | downloading | ready
        const Updater = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.MiroriUpdater;

        closeBtn.onclick = () => {
            bar.classList.remove('visible');
            setTimeout(() => bar.remove(), 350);
        };

        actionBtn.onclick = async () => {
            if (!Updater) {
                window.open(apkUrl, '_blank');
                return;
            }

            if (state === 'idle') {
                state = 'downloading';
                actionBtn.disabled = true;
                actionBtn.style.opacity = '0.7';
                actionBtn.textContent = '۰٪';
                progWrap.style.display = 'block';
                subText.textContent = 'در حال دانلود نسخه جدید...';

                const listener = await Updater.addListener('downloadProgress', (info) => {
                    progFill.style.width = info.percent + '%';
                    actionBtn.textContent = info.percent + '٪';
                    subText.textContent = `در حال دانلود... (${info.downloadedMB} / ${info.totalMB} مگابایت)`;
                });

                try {
                    await Updater.downloadApk({ url: apkUrl });
                    state = 'ready';
                    progFill.style.width = '100%';
                    actionBtn.disabled = false;
                    actionBtn.style.opacity = '1';
                    actionBtn.classList.add('ready');
                    actionBtn.textContent = 'نصب آپدیت';
                    subText.textContent = 'دانلود کامل شد! برای نصب روی دکمه بزنید';
                } catch (err) {
                    state = 'idle';
                    actionBtn.disabled = false;
                    actionBtn.style.opacity = '1';
                    actionBtn.textContent = 'تلاش مجدد';
                    subText.textContent = 'خطا در دانلود. اینترنت را بررسی کنید';
                } finally {
                    if (listener && listener.remove) listener.remove();
                }
            } else if (state === 'ready') {
                try {
                    const res = await Updater.installApk();
                    if (res && res.needsPermission) {
                        subText.textContent = 'مجوز نصب را فعال کنید و دوباره روی «نصب آپدیت» بزنید';
                    }
                } catch (err) {
                    subText.textContent = 'خطا در باز کردن نصب‌کننده اندروید';
                }
            }
        };
    }

    async function checkForUpdate() {
        if (!isAndroidApp()) return;
        try {
            const localRes = await fetch('./version.json', { cache: 'no-store' });
            if (!localRes.ok) return;
            const localData = await localRes.json();
            const currentBuild = Number(localData.build) || parseBuildNumber(localData.version);

            const ghRes = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { cache: 'no-store' });
            if (!ghRes.ok) return;
            const release = await ghRes.json();

            const latestBuild = parseBuildNumber(release.tag_name);
            const apkAsset = (release.assets || []).find((a) => a.name && a.name.endsWith('.apk'));

            if (latestBuild > currentBuild && apkAsset && apkAsset.browser_download_url) {
                showUpdateBar(release, apkAsset.browser_download_url);
            }
        } catch (e) {
            // Silent fail if offline
        }
    }

    window.addEventListener('load', () => setTimeout(checkForUpdate, 2500));
})();