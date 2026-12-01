// The product concept intentionally stays Persian in both portfolio languages.
export const ridePrototypeText = {
  badge: "دموی تعاملی", later: "دیگر", name: "اسنپ", economy: "به‌صرفه", eco: "اسنپ اکوپلاس", unavailable: "خارج از محدوده دمو",
  selection: "انتخاب خودرو", subtitle: "سفر با تنظیمات دلخواه شما", base: "هزینه پایه سفر",
  manual: "تنظیم دستی مبلغ پیشنهادی", automatic: "تنظیم خودکار مبلغ پیشنهادی", request: "درخواست اسنپ",
  settingsDescription: "اگر راننده‌ای درخواست شما را نپذیرد، مبلغ پیشنهادی به‌صورت خودکار افزایش پیدا می‌کند.",
  maximum: "سقف مبلغ پیشنهادی", waiting: "تا چه مدت منتظر بمانیم؟", advanced: "تنظیمات پیشرفته",
  interval: "فاصله زمانی افزایش", increase: "افزایش در هر مرحله", progression: "روند پیشنهادی افزایش قیمت",
  timeAxis: "زمان (دقیقه)", amountAxis: "مبلغ (ریال)", chartDescription: "پیش‌نمایش فرضی قیمت تا پایان زمان جست‌وجو؛ بدون پیش‌بینی پذیرش سفر.",
  trust: "مبلغ پیشنهادی از سقف تعیین‌شده توسط شما بیشتر نخواهد شد.", confirm: "تأیید تنظیمات", close: "بستن تنظیمات",
  enabled: "افزایش خودکار فعال است", disabled: "افزایش خودکار غیرفعال است", edit: "ویرایش تنظیمات",
  disable: "غیرفعال کردن", searchLimit: "حداکثر زمان جست‌وجو", searching: "در حال جست‌وجوی راننده",
  searchingNote: "درخواست شما در حال بررسی است", elapsed: "زمان سپری‌شده", current: "مبلغ پیشنهادی فعلی",
  next: "افزایش بعدی", remaining: "زمان باقی‌مانده جست‌وجو", stop: "توقف افزایش خودکار", cancel: "لغو درخواست سفر",
  capped: "به سقف مبلغ پیشنهادی رسیدیم. جست‌وجو بدون افزایش بیشتر ادامه دارد.",
  stopped: "جست‌وجو ادامه دارد؛ مبلغ پیشنهادی ثابت می‌ماند.", increased: "مبلغ پیشنهادی افزایش یافت.",
  accepted: "راننده پیدا شد!", notification: "درخواست سفر شما پذیرفته شد.", finalFare: "مبلغ نهایی سفر",
  searchTime: "زمان جست‌وجو", count: "تعداد افزایش‌های خودکار", ended: "افزایش خودکار پایان یافت",
  pocket: "در تمام این مدت، نیازی به بیرون آوردن گوشی از جیبتان نبود.", replay: "تجربه دوباره",
  timeout: "زمان جست‌وجو به پایان رسید", timeoutNote: "در سناریوی دمو، تا این لحظه راننده‌ای پیدا نشد. افزایش مبلغ متوقف شده است.",
  continue: "ادامه جست‌وجو با همین تنظیمات", cancelled: "درخواست سفر لغو شد", cancelledNote: "جست‌وجو و افزایش مبلغ متوقف شدند.",
  back: "بازگشت به انتخاب خودرو", minimumError: "سقف مبلغ نمی‌تواند از مبلغ پیشنهادی فعلی کمتر باشد.",
  invalid: "محدودیت قیمت یا زمان معتبر نیست. تنظیمات را بررسی کنید.",
  lockedFare: "در زمان جست‌وجو نمی‌توان سقف را از مبلغ فعلی کمتر کرد.",
  paused: "شبیه‌سازی هنگام ویرایش تنظیمات مکث می‌کند.",
  minute: "دقیقه", currency: "ریال", times: "بار", inMinutes: "دقیقه دیگر",
} as const;

export const rideNumber = (value: number) => new Intl.NumberFormat("fa-IR").format(value);
export const rideMoney = (value: number) => `${rideNumber(value)} ${ridePrototypeText.currency}`;
