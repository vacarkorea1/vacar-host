// 사전등록 신청을 이메일로 보내는 Vercel 서버리스 함수.
// DB에는 저장하지 않는다(바카르 개발 지침 1-1).
// 필요한 환경변수(Vercel 프로젝트 설정에서 대표님이 직접 입력):
//   RESEND_API_KEY  : Resend(이메일 발송 서비스) API 키
//   MAIL_TO         : 신청서를 받을 이메일 주소(쉼표로 여러 개 가능)
//   MAIL_FROM       : 보내는 주소(Resend에서 인증한 도메인 주소, 예: 바카르 <apply@vacar.co.kr>)

const FIELDS = [
  ['name', '이름'], ['phone', '휴대폰 번호'], ['email', '이메일'], ['region', '지역'], ['sigungu', '시·군·구'],
  ['housing', '거주 형태'], ['type', '등록 유형'], ['model', '모델·연식'], ['ops', '희망 운영 방식'], ['owner', '명의 유형'],
  ['calc', '계산기 결과'], ['memo', '문의 사항'], ['marketing', '마케팅 수신 동의'], ['page', '신청 페이지'],
];

const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const d = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

  // 스팸 방지용 숨은 칸이 채워져 있으면 조용히 성공 처리
  if (d.website) return res.status(200).json({ ok: true });

  const phoneOk = /^01[0-9]-?\d{3,4}-?\d{4}$/.test(String(d.phone || '').trim());
  if (!String(d.name || '').trim() || !phoneOk || !d.region || !d.type || !d.privacy) {
    return res.status(400).json({ ok: false, error: 'invalid' });
  }

  const now = new Date(Date.now() + 9 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 16);
  const product = String(d.page || '').includes('/car') ? '승용차' : '캠핑카';
  const rows = FIELDS.map(([k, label]) => {
    let v = d[k];
    if (k === 'marketing') v = d[k] ? '동의' : '미동의';
    return `<tr><th align="left" style="padding:6px 12px;background:#F5F5F7">${label}</th><td style="padding:6px 12px">${esc(v) || '-'}</td></tr>`;
  }).join('');
  const kind = d.alert ? '지역 오픈 알림' : '사전등록';
  const html = `<h2 style="color:#161718">[${product}] 호스트 ${kind} 신청</h2><p>신청 시각: ${now} (KST)</p><table border="1" cellspacing="0" style="border-collapse:collapse;border-color:#E6E7EB">${rows}</table>`;

  if (!process.env.RESEND_API_KEY || !process.env.MAIL_TO) {
    console.log('[apply] 메일 설정 없음 — 신청 내용:', JSON.stringify({ ...d, privacy: true }));
    return res.status(500).json({ ok: false, error: 'mail-not-configured' });
  }

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || '바카르 사전등록 <onboarding@resend.dev>',
      to: process.env.MAIL_TO.split(',').map((s) => s.trim()),
      reply_to: d.email || undefined,
      subject: `[${product} ${kind}] ${d.name} / ${d.region}${d.sigungu ? ' ' + d.sigungu : ''} / ${d.type}`,
      html,
    }),
  });

  if (!r.ok) {
    console.error('[apply] 메일 발송 실패', r.status, await r.text());
    return res.status(502).json({ ok: false, error: 'mail-failed' });
  }
  return res.status(200).json({ ok: true });
};
