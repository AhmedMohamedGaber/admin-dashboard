import json

d = {
  "4 of 10": "4 من 10",
  "A card on file belongs to the payment provider. This demo shows the stored method and never collects a card number.":
    "البطاقة المحفوظة تخص مزوّد الدفع. هذا العرض يوضح الطريقة المحفوظة ولا يجمع رقم بطاقة أبداً.",
  "Admins and owners": "المديرون والمالكون",
  "Back to Overview": "رجوع إلى النظرة العامة",
  "Board, files, inbox, chat and calendar": "اللوحة والملفات والبريد والمحادثات والتقويم",
  "Calendar week view, compact density": "عرض الأسبوع في التقويم، كثافة مضغوطة",
  "Call": "مكالمة",
  "Change password": "تغيير كلمة المرور",
  "Change settings": "تعديل الإعدادات",
  "Checked and stored in this browser, with no server involved": "يُتحقق منه ويُحفظ في هذا المتصفح، دون أي خادم",
  "Collected": "المحصّل",
  "Coming up": "قادم",
  "Create": "إنشاء",
  "Currency": "العملة",
  "Current": "الحالية",
  "Delete file": "حذف الملف",
  "Delete order": "حذف الطلب",
  "Delete product": "حذف المنتج",
  "Dismiss": "إغلاق",
  "Download": "تنزيل",
  "Email invoice": "أرسل الفاتورة بالبريد",
  "Event": "حدث",
  "Full, back to the card": "بالكامل، رجوع إلى البطاقة",
  "Handled by the payment provider, never by this page": "يتولاها مزوّد الدفع، لا هذه الصفحة",
  "How you hear about it": "كيف تسمع عنه",
  "How your name appears to the team": "كيف يظهر اسمك للفريق",
  "Invites pending": "دعوات معلّقة",
  "Invoice print layout": "تخطيط طباعة الفاتورة",
  "Keep it": "أبقه",
  "Last 24 hours": "آخر 24 ساعة",
  "Launch": "إطلاق",
  "Lifetime paid": "إجمالي المدفوع",
  "Low stock": "مخزون منخفض",
  "March 2026": "مارس 2026",
  "Move to draft": "نقل إلى المسودة",
  "New role": "دور جديد",
  "No devices are signed in. Sign in again to get back to the workspace.":
    "لا توجد أجهزة مسجّلة. سجّل الدخول مرة أخرى للعودة إلى مساحة العمل.",
  "One set of switches, read by this page and by the notification centre":
    "مجموعة مفاتيح واحدة، تقرأها هذه الصفحة ومركز الإشعارات",
  "Open latest order": "فتح أحدث طلب",
  "Read from the shared catalogue and the billing slice, not typed in here":
    "مقروءة من الكتالوج المشترك وقسم الفوترة، لا مكتوبة هنا",
  "Recommended": "موصى بها",
  "Repeat it": "أعد كتابتها",
  "Reset": "إعادة تعيين",
  "Reset to the demo password": "العودة إلى كلمة مرور العرض",
  "Review": "مراجعة",
  "Revoke": "إلغاء",
  "Revoking a device here removes it from this list and nowhere else":
    "إلغاء جهاز هنا يزيله من هذه القائمة فقط",
  "Saved orders could not be read from this browser. You can reset them to the sample set.":
    "تعذّرت قراءة الطلبات المحفوظة من هذا المتصفح. يمكنك إعادتها إلى المجموعة التجريبية.",
  "Seats used": "المقاعد المستخدمة",
  "Select a file to see its size, when it changed and where it lives. Folders open when you click them.":
    "اختر ملفاً لترى حجمه وتاريخ تغييره ومكانه. المجلدات تُفتح بالضغط عليها.",
  "Sent to the account address": "يُرسل إلى بريد الحساب",
  "Signed in": "مسجّل الدخول",
  "Tag for follow-up": "وسم للمتابعة",
  "Thank you for your business. Questions about this invoice go to admin@gaberx.app.":
    "شكراً لتعاملك معنا. أي سؤال عن هذه الفاتورة يُرسل إلى admin@gaberx.app.",
  "The four kinds the centre groups": "الأنواع الأربعة التي يجمعها المركز",
  "This demo signs you in as one role at a time so the permission model can be tried. A role only reaches the pages and actions its permissions allow on the Permissions page.":
    "هذا العرض يسجّلك بدور واحد في كل مرة لتجربة نموذج الصلاحيات. الدور لا يصل إلا إلى الصفحات والإجراءات التي تسمح بها صلاحياته في صفحة الصلاحيات.",
  "This one": "هذا",
  "This template deliberately has no card number field and stores no card details: a real card form belongs in the provider's own checkout, which is where the token above comes from.":
    "هذا القالب بلا حقل لرقم البطاقة ولا يخزّن أي تفاصيل بطاقة: نموذج البطاقة الحقيقي مكانه صفحة الدفع الخاصة بالمزوّد، ومنها يأتي الرمز أعلاه.",
  "Time": "الوقت",
  "To, for example sam@acme.com": "إلى، مثلاً sam@acme.com",
  "Try again": "أعد المحاولة",
  "Upload is not wired. Everything here lives in this browser, so a file would have nowhere to go until the demo is given real storage.":
    "الرفع غير موصول. كل شيء هنا يعيش في هذا المتصفح، فالملف لن يجد مكاناً قبل أن يُمنح العرض تخزيناً حقيقياً.",
  "Use the demo password again": "استخدم كلمة مرور العرض مرة أخرى",
  "Used for reports, invoices and every date in the app": "تُستخدم في التقارير والفواتير وكل تاريخ في التطبيق",
  "Workspace name": "اسم مساحة العمل",
  "← Back to list": "← رجوع إلى القائمة",
  "Clara Moreau’s card ends in 4 days.": "بطاقة Clara Moreau تنتهي بعد 4 أيام.",
  "Growth is 24 a seat monthly, or 240 a seat for the year. I can send the comparison.":
    "باقة Growth بـ 24 للمقعد شهرياً، أو 240 للمقعد سنوياً. أستطيع إرسال المقارنة.",
  "Payout completed": "اكتمل التحويل",
  "This receipt is generated in the browser from the seeded data.": "يُولَّد هذا الإيصال في المتصفح من البيانات التجريبية.",
  "On this plan": "على هذه الخطة",
  "No notes yet.": "لا توجد ملاحظات بعد.",
  "Settings sections": "أقسام الإعدادات",
  "Customers, orders, products and invoices": "العملاء والطلبات والمنتجات والفواتير",
}
json.dump(d, open('/tmp/ar14.json', 'w'), ensure_ascii=False)
print(len(d))
