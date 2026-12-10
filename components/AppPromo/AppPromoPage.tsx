'use client';

import Link from 'next/link';

const PACKAGE_NAME = 'online.numelyra.app';

type Feature = {
  vi: { title: string; desc: string };
  en: { title: string; desc: string };
  tagVi: string;
  tagEn: string;
  href?: string;
};

const FEATURES: Feature[] = [
  {
    vi: { title: 'Trò chuyện cùng NUMELYRA', desc: 'Đặt bất kỳ câu hỏi về cuộc sống, tình yêu hay công việc — và nhận lời giải đáp dựa trên chính bản đồ thần số học, Tarot và chiêm tinh của bạn.' },
    en: { title: 'Chat with NUMELYRA', desc: 'Ask any question about life, love or work — and get an answer grounded in your own numerology, Tarot and astrology chart.' },
    tagVi: 'WEB + APP', tagEn: 'WEB + APP', href: '/chat',
  },
  {
    vi: { title: 'Gợi ý địa điểm', desc: 'Hỏi trợ lý về quán cà phê, điểm hẹn và nơi tham quan theo khu vực bạn muốn khám phá.' },
    en: { title: 'Place suggestions', desc: 'Ask the assistant about cafés, date spots and places to visit in the area you want to explore.' },
    tagVi: 'TRÊN WEB', tagEn: 'ON THE WEB', href: '/chat',
  },
  {
    vi: { title: 'Thần số học cá nhân · 24 chỉ số', desc: 'Đường Đời, Sứ Mệnh, Linh Hồn, Nhân Cách, Ngày Sinh, Trưởng Thành, Năm Cá Nhân và toàn bộ 24 chỉ số Pythagoras từ họ tên và ngày sinh của bạn.' },
    en: { title: 'Personal numerology · 24 indicators', desc: 'Life Path, Expression, Soul Urge, Personality, Birthday, Maturity, Personal Year and the full set of 24 classical Pythagorean indicators from your name and birth date.' },
    tagVi: 'WEB + APP', tagEn: 'WEB + APP', href: '/indicators',
  },
  {
    vi: { title: 'Tarot trực quan', desc: 'Rút bài với hiệu ứng lật bài sống động và phần diễn giải giúp bạn nhìn câu hỏi của mình từ nhiều góc độ.' },
    en: { title: 'Visual Tarot readings', desc: 'Draw cards with lively flip animations and interpretations that help you see your question from multiple angles.' },
    tagVi: 'WEB + APP', tagEn: 'WEB + APP', href: '/chat',
  },
  {
    vi: { title: 'Bát Tự hợp đôi', desc: 'Phân tích tương hợp Bát Tự, ngũ hành bổ khuyết và chu kỳ vận thế tình duyên giữa bạn và người ấy.' },
    en: { title: 'Bazi love compatibility', desc: 'Synastry analysis, elemental balance and relational luck cycles between you and your partner.' },
    tagVi: 'WEB + APP', tagEn: 'WEB + APP', href: '/love-compatibility',
  },
  {
    vi: { title: 'Chiêm tinh & bản đồ sao', desc: 'Bản đồ sao cá nhân, cung hoàng đạo và nội dung chiêm tinh hằng ngày dựa trên ngày, giờ và nơi sinh của bạn.' },
    en: { title: 'Astrology & star chart', desc: 'Your personal star chart, zodiac sign and daily astrology content based on your birth date, time and place.' },
    tagVi: 'CHỈ TRÊN APP', tagEn: 'APP ONLY',
  },
  {
    vi: { title: 'Gợi ý mỗi ngày theo hồ sơ', desc: 'Đọc luận giải chiêm tinh hằng ngày và các gợi ý để suy ngẫm dựa trên hồ sơ cá nhân.' },
    en: { title: 'Personalized daily insights', desc: 'Read daily astrology interpretations and reflection prompts based on your profile.' },
    tagVi: 'CHỈ TRÊN APP', tagEn: 'APP ONLY',
  },
  {
    vi: { title: 'Lịch âm dương', desc: 'Tra cứu ngày âm, can chi, giờ hoàng đạo, giờ hắc đạo và thông tin văn hóa truyền thống cho từng ngày.' },
    en: { title: 'Lunar-solar calendar', desc: 'Look up the lunar date, stem-branch, auspicious and inauspicious hours, and traditional cultural notes for any day.' },
    tagVi: 'CHỈ TRÊN APP', tagEn: 'APP ONLY',
  },
  {
    vi: { title: 'Studio hình nền AI', desc: 'Khám phá và lưu những hình nền huyền ảo, được gợi ý riêng theo hồ sơ cá nhân của bạn.' },
    en: { title: 'AI wallpaper studio', desc: 'Discover and save mystical wallpapers, suggested specifically for your personal profile.' },
    tagVi: 'CHỈ TRÊN APP', tagEn: 'APP ONLY',
  },
  {
    vi: { title: 'Máy tính thần số học', desc: 'Tự tính các chỉ số từ họ tên hoặc ngày sinh và xem từng bước của phép tính.' },
    en: { title: 'Numerology calculators', desc: 'Calculate your numbers from your name or birth date and follow the math step by step.' },
    tagVi: 'TRÊN WEB', tagEn: 'ON THE WEB', href: '/life-path-number-calculator',
  },
  {
    vi: { title: 'Hồ sơ linh hoạt', desc: 'Dùng ngay ở chế độ khách, hoặc đăng nhập để đồng bộ hồ sơ và lịch sử trên mọi thiết bị.' },
    en: { title: 'Flexible profiles', desc: 'Jump in instantly as a guest, or sign in to sync your profile and history across every device.' },
    tagVi: 'WEB + APP', tagEn: 'WEB + APP', href: '/account',
  },
];

export function AppPromoPage({ locale }: { locale: string }) {
  const vi = locale === 'vi';
  const localePrefix = vi ? '' : '/en';
  const playUrl = `https://play.google.com/store/apps/details?id=${PACKAGE_NAME}&hl=${vi ? 'vi' : 'en'}`;
  const badgeSrc = `https://play.google.com/intl/en_us/badges/static/images/badges/${vi ? 'vi' : 'en'}_badge_web_generic.png`;

  return (
    <main className="app-promo-page">
      <div className="app-promo-inner">
        <Link className="legal-back" href={vi ? '/' : '/en/'}>← NUMELYRA</Link>
        <p className="batch-kicker">NUMELYRA / {vi ? 'ỨNG DỤNG DI ĐỘNG' : 'MOBILE APP'}</p>
        <h1>
          {vi
            ? <>Thần số học, Tarot &amp; chiêm tinh<br /><em>gói gọn trong túi áo bạn.</em></>
            : <>Numerology, Tarot &amp; astrology<br /><em>now in your pocket.</em></>}
        </h1>
        <p className="app-promo-lead">
          {vi
            ? 'Numelyra là không gian khám phá bản thân: đặt câu hỏi và nhận lời giải đáp bằng thần số học, chiêm tinh, Tarot và lịch âm dương — cá nhân hóa mỗi ngày, ngay trên điện thoại của bạn.'
            : 'Numelyra is a space for self-discovery: ask a question and get an answer through numerology, astrology, Tarot and the lunar calendar — personalized every day, right on your phone.'}
        </p>

        <div className="app-promo-cta">
          <a href={playUrl} target="_blank" rel="noopener noreferrer" aria-label={vi ? 'Tải NUMELYRA trên Google Play' : 'Get NUMELYRA on Google Play'}>
            <img src={badgeSrc} alt={vi ? 'Tải trên Google Play' : 'Get it on Google Play'} />
          </a>
          <p className="app-promo-developer">{vi ? 'Phát hành bởi' : 'Published by'} <strong>manhletapcode</strong> {vi ? 'trên Google Play' : 'on Google Play'}</p>
        </div>

        <div className="app-promo-stats">
          <div><strong>{vi ? 'Miễn phí' : 'Free'}</strong><span>{vi ? 'bắt đầu ngay, không cần thẻ' : 'to start, no card needed'}</span></div>
          <div><strong>VI / EN</strong><span>{vi ? 'tiếng Việt & English' : 'Vietnamese & English'}</span></div>
          <div><strong>{vi ? 'Đồng bộ' : 'Synced'}</strong><span>{vi ? 'hồ sơ trên mọi thiết bị' : 'profile across devices'}</span></div>
        </div>

        <h2 className="app-promo-section-title">{vi ? 'Tính năng nổi bật' : 'Highlighted features'}</h2>
        <div className="app-promo-grid">
          {FEATURES.map((feature) => {
            const copy = vi ? feature.vi : feature.en;
            const tag = vi ? feature.tagVi : feature.tagEn;
            const body = (
              <>
                <span className={`app-promo-tag ${tag.includes('APP') && !tag.includes('WEB') ? 'is-app-only' : ''}`}>{tag}</span>
                <h3>{copy.title}</h3>
                <p>{copy.desc}</p>
              </>
            );
            return feature.href ? (
              <Link className="app-promo-card" href={`${localePrefix}${feature.href}`} key={copy.title}>{body}</Link>
            ) : (
              <article className="app-promo-card" key={copy.title}>{body}</article>
            );
          })}
        </div>

        <p className="app-promo-note">
          <Link href={localePrefix + '/blog'}>{vi ? 'Đọc blog tâm linh' : 'Read the spirituality blog'}</Link>
        </p>

        <div className="app-promo-footer-cta">
          <p className="batch-kicker">{vi ? 'SẴN SÀNG BẮT ĐẦU?' : 'READY TO BEGIN?'}</p>
          <h2>{vi ? 'Tải Numelyra và khám phá bản đồ của riêng bạn.' : 'Download Numelyra and discover your own chart.'}</h2>
          <a className="app-promo-footer-link" href={playUrl} target="_blank" rel="noopener noreferrer">
            {vi ? 'TẢI TRÊN GOOGLE PLAY ↗' : 'GET IT ON GOOGLE PLAY ↗'}
          </a>
        </div>

        <p className="app-promo-note">
          {vi
            ? 'Nội dung thần số học, chiêm tinh, Tarot và lịch phương Đông trong Numelyra chỉ nhằm mục đích tham khảo, khám phá bản thân và giải trí; không thay thế tư vấn y tế, pháp lý, tài chính hoặc chuyên môn.'
            : 'Numerology, astrology, Tarot and Eastern calendar content in Numelyra is for reference, self-discovery and entertainment only; it does not replace medical, legal, financial or professional advice.'}
        </p>
      </div>
    </main>
  );
}
