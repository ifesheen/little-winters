# کار تازه اضافه کردن

- هر **عکس یا ویدیو** که اینجا بگذاری، بعد از تازه‌کردن صفحه یک گوی برفی جدید می‌شود. اسم فایل، اسم گوی است.
- اگر یک **پوشه** بسازی، همهٔ فایل‌هایش داخل یک گوی قرار می‌گیرند.
- دلخواه: داخل پوشه یک فایل `info.json` بگذار:

```json
{ "title": "My new card", "line": "A short sentence about it.", "ritual": "warm" }
```

آیین‌ها: shake, warm, hush, wind, flip, knock, wipe
(`riddle`، `link` و `linkTitle` هم اختیاری‌اند.)

قبل از انتشار آنلاین: `python3 -B serve.py --build`
