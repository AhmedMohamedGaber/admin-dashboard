import json

d = {
  "The invoice for December just came through and it matches the number in the dashboard to the cent. Nothing to fix on our side.":
    "وصلت فاتورة ديسمبر للتو وهي تطابق الرقم في لوحة التحكم تماماً. لا شيء يحتاج تصحيحاً من جانبنا.",
  "We are four seats over the Starter limit and I would rather move now than after the renewal. What does Growth cost for eleven seats?":
    "تجاوزنا حد باقة Starter بأربعة مقاعد، وأفضّل الانتقال الآن بدلاً من بعد التجديد. كم تكلفة باقة Growth لأحد عشر مقعداً؟",
  "Thanks for turning that around so quickly.": "شكراً على سرعة الإنجاز.",
  "When I export the customer table the CSV is missing the plan and country columns, even though both are visible on screen.":
    "عندما أصدّر جدول العملاء ينقص ملف CSV عمودا الخطة والدولة، مع أنهما ظاهران على الشاشة.",
  "Reproduce: filter to Growth, export, open in Numbers.": "لإعادة التجربة: صفِّ على Growth، صدّر، وافتح في Numbers.",
  "They stay for another year and asked about SSO on the Business plan.":
    "سيبقون سنة أخرى وسألوا عن تسجيل الدخول الموحّد في خطة Business.",
  "I said we would come back with a date.": "قلت إننا سنعود إليهم بموعد.",
  "Please send the next one to the office address, not the old flat.":
    "أرسل الطلب القادم إلى عنوان المكتب لا إلى الشقة القديمة.",
  "You shipped the avatar fix the same day we reported it. Appreciated.":
    "أصدرتم إصلاح الصورة في اليوم نفسه الذي أبلغنا فيه. مقدَّر.",
  "Hi team,": "مرحباً بالفريق،",
  "Hello,": "مرحباً،",
}
json.dump(d, open('/tmp/ar15.json', 'w'), ensure_ascii=False)
print(len(d))
