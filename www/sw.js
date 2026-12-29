const APP_VERSION = 128;
const CACHE_NAME = 'mirori-v128';
const APP_SHELL_ASSETS = [
    './',
    './index.html',
    './style.css',
    './script.js',
    './manifest.json',
    './icon.png',
    './icon-192.png',
    './icon-maskable.png'
];

// لیست یکپارچه تغییرات نسخه‌ها (همه آپدیت‌های جدید یکجا در یک پیام به کاربر نمایش داده می‌شوند)
const MIRORI_RELEASES = [
    {
        v: 108,
        fa: 'همسان‌سازی سرعت و نرمی باز و بسته شدن «ساخت استوری» و «پروفایل من» با تنظیمات',
        en: 'Matched Story Creator and My Profile sheet animations with Settings'
    },
    {
        v: 109,
        fa: 'مرتب‌سازی آیکون اصلی برنامه و ظاهر مینیمال صفحه ورود',
        en: 'Streamlined app icon placement and minimal sign-in header'
    },
    {
        v: 110,
        fa: 'رفع کامل گیر کردن دکمه «آپدیت الان» و نمایش یکجای تمام آپدیت‌ها در یک پیام',
        en: 'Fixed Update Now button stall and bundled all updates into a single prompt'
    },
    {
        v: 111,
        fa: 'افزودن انیمیشن پودر شدن هنگام حذف پیام‌ها به سبک تلگرام',
        en: 'Added Telegram-style particle evaporation animation when deleting messages'
    },
    {
        v: 112,
        fa: 'بهینه‌سازی انیمیشن حذف پیام به سبک iOS (ذوب شدن نرم حباب و جابه‌جایی بدون پرش پیام‌ها)',
        en: 'Refined message deletion with silky iOS-style dissolve and zero-jump reflow'
    },
    {
        v: 113,
        fa: 'بازطراحی کامل انیمیشن حذف پیام با جابه‌جایی ابریشمی GPU (FLIP) و ذوب موجی به سبک تلگرام iOS',
        en: 'Rebuilt message deletion with silky GPU FLIP reflow and Telegram iOS wave-dissolve'
    },
    {
        v: 114,
        fa: 'رفع نوار مزاحم پایین عکس‌ها، رفع باگ ظاهر شدن پیام‌های روزهای گذشته وسط چت و افزایش نرمی حذف و جابه‌جایی پیام‌ها',
        en: 'Fixed photo footer bar, prevented older messages from appearing mid-chat, and boosted delete/reflow smoothness'
    },
    {
        v: 115,
        fa: 'ارتقای نرمی محو شدن پیام‌ها روی GPU (۶۰/۱۲۰ فریم) و افزودن انیمیشن اختصاصی شیشه مایع برای آیکون میروری در ورود و شروع برنامه',
        en: 'Upgraded GPU-pure message dissolve smoothness (60/120fps) and added Liquid Glass entrance animation for Mirori launch icon'
    },
    {
        v: 116,
        fa: 'محوشدگی ابریشمی پیام‌ها با بهینه‌سازی سبد رنگ کانواس + نمایش انیمیشن اختصاصی آیکون اصلی میروری با امواج نوری در شروع و ورود به برنامه',
        en: 'Silky GPU message dissolve with color-batched particles + signature Mirori app icon launch animation with aurora ripples'
    },
    {
        v: 117,
        fa: 'رفع کامل باگ رفرش شدن سایر پیام‌ها هنگام حذف پیام + هماهنگ‌سازی یکپارچه انیمیشن آیکون شروع با اسپلش بومی اندروید',
        en: 'Fixed other messages re-animating/refreshing on message delete + seamless launch icon handoff from Android splash screen'
    },
    {
        v: 118,
        fa: 'نمایش فوری و بدون مکث صفحه انیمیشن ورود خودکار از اولین فریم باز شدن برنامه (بدون چشمک یا ریست انیمیشن)',
        en: 'Instant zero-delay animated launch screen from frame 1 without flicker or animation reset'
    },
    {
        v: 119,
        fa: 'یکپارچه‌سازی بخش استوری تصویری و ویدیویی در یک تب واحد «عکس / ویدیو» با تشخیص خودکار نوع فایل',
        en: 'Merged Photo Story and Video Story into a unified Photo / Video tab with automatic media detection'
    },
    {
        v: 120,
        fa: 'دوربین هوشمند استوری (ضربه: عکس / نگه داشتن: ویدیو) + مکث و پیش‌نمایش ویس قبل ارسال + پیش‌نویس خودکار چت‌ها + پنل ایموجی دسته‌بندی‌شده با ایموجی‌های اخیر',
        en: 'Smart Story Camera (tap photo / hold video) + Voice pause & pre-send preview + Auto-Drafts in chat list + Categorized Emoji Picker with Recents'
    },
    {
        v: 121,
        fa: 'شاتر هوشمند سفید/قرمز دوربین استوری + حذف پک کیوت و ارتقای استیکرهای متحرک + بخش گیف اختصاصی (آپلود فایل و لینک) + گزینه «افزودن به گیف‌ها» در سه‌نقطه پیام‌های گیف',
        en: 'White-to-Red Smart Story Shutter + Upgraded Animated Stickers (removed Cute pack) + Custom GIFs section (upload or URL) + Add to GIFs in message menu'
    },
    {
        v: 122,
        fa: 'حذف علامت ضربدر روی گیف‌ها + رفع کامل پرش رنگ تم OLED و لگ هنگام خروج از صفحه انیمیشن ورود برنامه',
        en: 'Removed delete X badge on GIF thumbnails + Fixed OLED theme flash and stutter during launch screen dismissal'
    },
    {
        v: 123,
        fa: 'رفع کامل پرش و حس رفرش شدن صفحه اصلی در لحظه خروج از انیمیشن ورود برنامه',
        en: 'Fixed main screen flash/re-animate glitch right after launch animation ends'
    },
    {
        v: 124,
        fa: 'رفع مشکل چپ‌به‌راست شدن متن هنگام تایپ و نمایش پیام‌ها (تثبیت جهت راست‌به‌چپ RTL)',
        en: 'Fixed left-to-right text direction bug in message composer and bubbles (enforced RTL)'
    },
    {
        v: 125,
        fa: 'تغییر آیکون پیوست چت به گیره تلگرامی + منوی پیوست جدید برای ارسال تصویر، موزیک (پخش‌کننده داخل چت)، فایل (با دانلود مستقیم) و موقعیت مکانی GPS با نقشه زنده',
        en: 'Telegram-style paperclip attachment menu with Photo, Music player, File sharing, and live GPS Location cards'
    },
    {
        v: 126,
        fa: 'شیت پیوست کامل تلگرامی (باز شدن مستقیم روی گالری عکس + نوار تب‌های پایین) + نقشه موقعیت مکانی HD رِتینا با حالت نقشه/ماهواره‌ای + کادر کامل لیست موزیک‌ها با پخش پیش‌نمایش + بخش ارسال مخاطبین چت‌شده',
        en: 'Full Telegram-style Attachment Sheet opening directly on Gallery + HD Retina Location Map (Map/Satellite) + Full Music Drawer with preview + Share Messaged Contacts'
    },
    {
        v: 127,
        fa: 'رفع کامل باگ کار نکردن تب‌های پایین شیت پیوست + حذف عکس‌های چت و جایگزینی با کادر زنده دوربین تلگرامی (باز شدن تمام‌صفحه با یک کلیک، ضربه روی دایره سفید برای عکس و نگه داشتن برای فیلم) + گالری عکس و ویدیو دستگاه',
        en: 'Fixed bottom attachment tabs not responding + Replaced chat photos with live Telegram-style Camera tile (tap to fullscreen, tap white circle for photo, hold for video) + Device Photo/Video gallery'
    },
    {
        v: 128,
        fa: 'اتصال مستقیم نیتیو به گالری عکس/ویدیو و لیست موزیک‌های گوشی اندروید (MediaStore) + کادر بلند ۲ردیفه دوربین زنده و مینی‌پلیر بالای موزیک‌ها به سبک تلگرام',
        en: 'Native Android MediaStore integration for full device Photo/Video Gallery & Music Library + tall 2-row live camera tile and Telegram-style music mini-player'
    }
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => Promise.all(
                APP_SHELL_ASSETS.map((url) =>
                    fetch(new Request(url, { cache: 'reload' }))
                        .then((res) => {
                            if (res && res.ok) return cache.put(url, res);
                        })
                        .catch(() => {})
                )
            ))
            .catch(() => {})
    );
    // عمداً skipWaiting() خودکار صدا زده نمی‌شود تا پنجره «آپدیت جدید آماده است» داخل اپ نمایش داده شود
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('message', (event) => {
    const data = event.data;
    if (!data) return;

    if (data.type === 'SKIP_WAITING') {
        self.skipWaiting();
        return;
    }

    if (data.type === 'GET_UPDATE_INFO') {
        const payload = {
            type: 'UPDATE_INFO',
            version: APP_VERSION,
            cacheName: CACHE_NAME,
            releases: MIRORI_RELEASES
        };
        if (event.ports && event.ports[0]) {
            event.ports[0].postMessage(payload);
        } else if (event.source && typeof event.source.postMessage === 'function') {
            event.source.postMessage(payload);
        }
    }
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    // Network-first با دور زدن کش HTTP مرورگر برای فایل‌های اصلی
    if (req.mode === 'navigate' || /\.(html|js|css|json)$/i.test(url.pathname)) {
        const netReq = req.mode === 'navigate'
            ? new Request(url.origin + url.pathname, { cache: 'no-store' })
            : new Request(req, { cache: 'no-store' });

        event.respondWith(
            fetch(netReq)
                .catch(() => fetch(req))
                .then((res) => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        const cacheKey = req.mode === 'navigate' ? './index.html' : req;
                        caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy)).catch(() => {});
                    }
                    return res;
                })
                .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
        );
        return;
    }

    // Cache-first برای آیکون‌ها و دارایی‌های ثابت
    event.respondWith(
        caches.match(req).then((cached) => {
            if (cached) return cached;
            return fetch(req).then((res) => {
                if (res && res.ok) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
                }
                return res;
            });
        })
    );
});

// پشتیبانی از نوتیفیکیشن پوش (FCM) در پس‌زمینه
self.addEventListener('push', (event) => {
    let data = {};
    try {
        data = event.data ? event.data.json() : {};
    } catch (_) {
        data = { notification: { title: 'Mirori', body: event.data ? event.data.text() : '' } };
    }

    const notif = data.notification || data.data || data;
    const title = notif.title || 'Mirori';
    const body = notif.body || 'پیام جدید دریافت شد';
    const tag = notif.tag || 'mirori-msg';

    event.waitUntil(
        self.registration.showNotification(title, {
            body,
            icon: './icon-192.png',
            badge: './icon-192.png',
            tag,
            renotify: true,
            data: { url: './' }
        })
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const targetUrl = (event.notification.data && event.notification.data.url) || './';
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if ('focus' in client) {
                    return client.focus();
                }
            }
            if (self.clients.openWindow) {
                return self.clients.openWindow(targetUrl);
            }
        })
    );
});
