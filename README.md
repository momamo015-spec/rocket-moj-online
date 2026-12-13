# Rocket موج Online على Render

هذا المشروع يحتوي على سيرفر Node.js + WebSocket جاهز للنشر على Render، ويستقبل حالة لاعبي الغرفة والأهداف.

للنشر: ارفع هذا المجلد إلى GitHub، ثم اختر New Web Service في Render. Render سيقرأ `render.yaml` ويشغل `npm start` تلقائيًا.

رابط الاختبار بعد النشر: `/health`، والصفحة الرئيسية تختبر اتصال WebSocket.
