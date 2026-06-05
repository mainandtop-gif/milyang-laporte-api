import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  // CORS 설정 (Cloudflare에 있는 프론트엔드에서 Vercel로 요청을 보낼 수 있게 허용)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*'); // 보안을 위해 '*' 대신 'https://사용자도메인.com'으로 변경하는 것이 좋습니다.
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  // 브라우저의 사전 요청(Preflight) 처리
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // POST 요청만 허용
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { from_name, phone, unit_type, region, message } = req.body;

  // 이메일 발송 설정 (Gmail 예시)
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER, // 발송할 구글 이메일
      pass: process.env.EMAIL_PASS, // 구글 앱 비밀번호
    },
  });

  // 받을 메일 폼 설정
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.RECEIVER_EMAIL, // 알림을 받을 이메일 주소 (담당자 메일)
    subject: `[밀양 라포르테] 새로운 관심고객 등록: ${from_name}님`,
    html: `
      <h2>새로운 관심고객이 등록되었습니다.</h2>
      <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse;">
        <tr><th style="background:#f5f6f8">이름</th><td>${from_name}</td></tr>
        <tr><th style="background:#f5f6f8">연락처</th><td>${phone}</td></tr>
        <tr><th style="background:#f5f6f8">관심타입</th><td>${unit_type}</td></tr>
        <tr><th style="background:#f5f6f8">거주지역</th><td>${region}</td></tr>
        <tr><th style="background:#f5f6f8">문의사항</th><td>${message}</td></tr>
      </table>
    `,
  };

  try {
    // 메일 전송
    await transporter.sendMail(mailOptions);
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Email send error:', error);
    res.status(500).json({ success: false, error: '이메일 전송에 실패했습니다.' });
  }
}