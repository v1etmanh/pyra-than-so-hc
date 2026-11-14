"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { FormEvent, type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import PyraHeader from "./PyraHeader";
import { useProfiles } from "@/hooks/useProfiles";
import { getPersonalityIdentityKey, getStoredPersonalityAssessment, usePersonalityProfile } from "@/hooks/usePersonalityProfile";
import { useProcessNumerology } from "@/hooks/useProcessNumerology";
import { useAuth } from "@/hooks/useAuth";
import { useAnalytics } from "@/hooks/useAnalytics";
import { getNumerologyImagePath } from "@/utils/numerology-images";
import ReactMarkdown from "react-markdown";
import { BillingPanel } from '@/components/Billing/BillingPanel';
import { useBilling } from "@/hooks/useBilling";
import { AssessmentPromptModal } from "@/components/Numerology/AssessmentPromptModal";

const SITE = "/sites/chani-com-6d20749d";

function ChaniImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return <Image src={src} alt={alt} width={760} height={760} unoptimized className={className} />;
}

function SiteImage({ base, src, alt, className }: { base: string; src: string; alt: string; className?: string }) {
  return <ChaniImage src={`${base}/${src}`} alt={alt} className={className} />;
}

export function InnerHeader() {
  return <PyraHeader />;
}

export function StoreButtons() {
  return <div className="app-store-buttons batch-store-buttons">
    <a href="https://apps.apple.com/us/app/chani-your-astrology-guide/id1532791252">APP STORE</a>
    <a href="https://play.google.com/store/apps/details?id=com.chani_nicholas_inc.chani">GOOGLE PLAY</a>
  </div>;
}

export function InnerFooter() {
  const locale = useLocale();
  const isVietnamese = locale === "vi";
  const localize = (path: string) => isVietnamese ? path : `/en${path}`;
  return <footer className="chani-footer batch-footer">
    <div className="footer-columns"><div><strong>{isVietnamese ? "CÔNG TY" : "COMPANY"}</strong><a href={localize("/about/about-chani")}>{isVietnamese ? "Về NUMELYRA" : "About NUMELYRA"}</a><a href={localize("/about/careers")}>{isVietnamese ? "Tuyển dụng" : "Careers"}</a><a href={localize("/about/press")}>{isVietnamese ? "Báo chí" : "Press"}</a></div><div><strong>{isVietnamese ? "HỖ TRỢ" : "SUPPORT"}</strong><a href={localize("/privacy")}>{isVietnamese ? "Chính sách riêng tư" : "Privacy Policy"}</a><a href={localize("/terms")}>{isVietnamese ? "Điều khoản sử dụng" : "Terms of Service"}</a><a href={localize("/data-deletion")}>{isVietnamese ? "Xóa dữ liệu" : "Data Deletion"}</a><a href="mailto:mqnyle231@gmail.com">{isVietnamese ? "Liên hệ hỗ trợ" : "Contact Support"}</a></div><div><strong>{isVietnamese ? "KẾT NỐI" : "CONNECT"}</strong><a href="https://www.instagram.com/elhnam72/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="mailto:mqnyle231@gmail.com">Email: mqnyle231@gmail.com</a></div></div>
    <div className="newsletter"><strong>{isVietnamese ? "ĐĂNG KÝ NHẬN BẢN TIN" : "SUBSCRIBE TO OUR NEWSLETTER"}</strong><div><input placeholder="yourname@email.com" /><button>{isVietnamese ? "ĐĂNG KÝ" : "SIGN UP"}</button></div></div>
    <p className="copyright">© NUMELYRA 2026</p>
  </footer>;
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="chani-site batch-site"><InnerHeader />{children}<InnerFooter /></main>;
}

const astroBase = `${SITE}/astro-101-88fc9eb0/assets`;

const astroResources: Array<[string, string, string]> = [
  ["The signs", "signs.webp", "The twelve signs of the zodiac each have a unique language, style, and way of moving through the world."],
  ["The houses", "houses.webp", "The houses show where the stories in your birth chart unfold — from home and family to work and community."],
  ["Planets & points", "planets-points.avif", "The planets and points describe the characters, instincts, and inner forces at work in your chart."],
  ["Key terms", "key-terms.webp", "A glossary of the most useful astrology words, translated into language you can actually use."],
  ["Altars", "altars.webp", "Create a personal ritual space to connect with the themes moving through your life and chart."],
  ["Other fun topics", "fun-topics.webp", "Explore synastry, retrogrades, lunar nodes, and more ways to deepen your practice."]
];

export function Astro101Page() {
  return <Shell><section className="batch-simple-hero batch-astro-hero"><p className="batch-kicker">THE CHANI ASTRO HUB</p><h1>Astro 101</h1><p>New to astrology? Start here. Astro 101 breaks down the basics so you can build a relationship with the sky at your own pace.</p></section><section className="batch-section batch-astro-resources"><p className="batch-kicker batch-center">THE BASICS</p><h2 className="batch-section-title">Learn the language of the stars</h2><div className="batch-resource-grid">{astroResources.map(([title, image, text]) => <a href="/astro-hub/astro-101" className="batch-resource-card" key={title}><SiteImage base={astroBase} src={image} alt="" /><h3>{title}</h3><p>{text}</p><span>READ MORE ↗</span></a>)}</div><p className="batch-note">If you’re not sure where to begin, try this one.</p></section><section className="batch-study-cta"><div><p className="batch-kicker">READY TO FURTHER YOUR STUDIES?</p><h2>Check out our astro resources</h2><p>Keep learning with the CHANI app, our astrology planner, and books for every stage of your practice.</p><StoreButtons /></div><div className="batch-study-art"><SiteImage base={astroBase} src="planner-bubble.webp" alt="Astrology planner illustration" /><SiteImage base={astroBase} src="astro-planner.webp" alt="Astrology planner" /></div></section></Shell>;
}

const personalDayInsights: Record<number, { title: string; theme: string; color: string; hours: string; affirmation: string; advice: string }> = {
  1: {
    title: "Ngày của Khởi đầu & Hành động Quyết đoán",
    theme: "Năng lượng lãnh đạo, độc lập và bắt đầu kế hoạch mới.",
    color: "Đỏ tươi, Vàng hoàng kim",
    hours: "07:00 - 09:00 & 13:00 - 15:00",
    affirmation: "Tôi tự tin bước những bước đầu tiên và làm chủ vận mệnh của mình.",
    advice: "Hãy bắt tay vào dự án mới, đưa ra quyết định độc lập và đừng chần chừ."
  },
  2: {
    title: "Ngày của Hợp tác, Lắng nghe & Trực giác",
    theme: "Năng lượng kết nối tình cảm, ngoại giao và lắng nghe linh cảm.",
    color: "Trắng ngọc trai, Cam nhạt",
    hours: "09:00 - 11:00 & 19:00 - 21:00",
    affirmation: "Tôi kết nối trong hòa hợp và tin tưởng vào trực giác mách bảo.",
    advice: "Dành thời gian chăm sóc các mối quan hệ, lắng nghe nhiều hơn nói và giữ bình tĩnh."
  },
  3: {
    title: "Ngày của Sáng tạo, Giao tiếp & Niềm vui",
    theme: "Năng lượng bùng nổ ý tưởng, truyền cảm hứng và giao tiếp xã hội.",
    color: "Vàng chanh, Hổ phách",
    hours: "10:00 - 12:00 & 16:00 - 18:00",
    affirmation: "Tôi tự do thể hiện bản thân và lan tỏa năng lượng tích cực.",
    advice: "Viết lách, gặp gỡ bạn bè, chia sẻ ý tưởng và tận hưởng những khoảnh khắc vui vẻ."
  },
  4: {
    title: "Ngày của Kỷ luật, Tổ chức & Đặt nền móng",
    theme: "Năng lượng thực tế, cẩn trọng và sắp xếp công việc gọn gàng.",
    color: "Xanh lá cây đậm, Nâu đất",
    hours: "08:00 - 10:00 & 14:00 - 16:00",
    affirmation: "Tôi kiên trì xây dựng nền móng vững chắc cho tương lai.",
    advice: "Giải quyết các công việc tồn đọng, lập kế hoạch chi tiêu và giữ không gian sống ngăn nắp."
  },
  5: {
    title: "Ngày của Tự do, Thay đổi & Cơ hội bất ngờ",
    theme: "Năng lượng phiêu lưu, thích nghi linh hoạt và đón nhận luồng gió mới.",
    color: "Xanh da trời, Xanh ngọc bích",
    hours: "11:00 - 13:00 & 17:00 - 19:00",
    affirmation: "Tôi cởi mở đón nhận sự thay đổi và khám phá những chân trời mới.",
    advice: "Thử một trải nghiệm mới, đi dạo ngoài trời hoặc thay đổi góc làm việc của bạn."
  },
  6: {
    title: "Ngày của Gia đình, Yêu thương & Chữa lành",
    theme: "Năng lượng phụng sự, chăm sóc người thân và tạo không gian ấm áp.",
    color: "Hồng pastel, Xanh lam nhạt",
    hours: "07:30 - 09:30 & 18:30 - 20:30",
    affirmation: "Trái tim tôi tràn ngập lòng nhân ái và tình yêu thương vô điều kiện.",
    advice: "Nấu một bữa ăn ngon cho gia đình, gọi điện cho người thân và trang hoàng tổ ấm."
  },
  7: {
    title: "Ngày của Chiêm nghiệm, Tĩnh lặng & Học hỏi",
    theme: "Năng lượng soi rọi nội tâm, đọc sách và kết nối với bản thể cao hơn.",
    color: "Tím hoa cà, Trắng bạc",
    hours: "06:00 - 08:00 & 21:00 - 23:00",
    affirmation: "Trong tĩnh lặng, mọi câu trả lời chân thật nhất sẽ tự hiển lộ.",
    advice: "Dành thời gian một mình, thiền định hoặc đọc một cuốn sách sâu sắc về tâm hồn."
  },
  8: {
    title: "Ngày của Thành tựu, Tài chính & Quyền năng",
    theme: "Năng lượng hiện thực hóa mục tiêu, quản lý dòng tiền và nâng tầm vị thế.",
    color: "Đỏ ruby, Đen tuyền, Vàng ánh kim",
    hours: "09:30 - 11:30 & 15:00 - 17:00",
    affirmation: "Tôi xứng đáng nhận được sự thịnh vượng và thành công từ vũ trụ.",
    advice: "Đàm phán công việc quan trọng, chốt hợp đồng và nhìn nhận mọi thứ dưới góc độ tổng thể."
  },
  9: {
    title: "Ngày của Hoàn tất, Buông bỏ & Bao dung",
    theme: "Năng lượng khép lại chu kỳ cũ, tha thứ và chuẩn bị cho vòng quay mới.",
    color: "Vàng đồng, Tím than, Xanh rêu",
    hours: "08:30 - 10:30 & 16:30 - 18:30",
    affirmation: "Tôi nhẹ nhàng buông bỏ những điều không còn phục vụ cho sự phát triển của mình.",
    advice: "Dọn dẹp đồ đạc cũ, hoàn tất dự án dở dang và làm một việc thiện nguyện nhỏ."
  }
};

function AccountDetailsForm() {
  const { user } = useAuth();
  const isVietnamese = useLocale() === "vi";
  const { profiles, saveProfile, isSyncing } = useProfiles();
  const [saved, setSaved] = useState(false);
  const profile = profiles[0];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const activeName = name || profile?.name || "";
  const activeBirthDate = birthDate || profile?.birthDate || "";
  const activeEmail = email || user?.email || "";

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeName || !activeBirthDate) return;
    await saveProfile(activeName, activeBirthDate);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form className="account-details-form" onSubmit={save}>
      <div className="account-form-heading">
        <p className="batch-kicker">{isVietnamese ? "THÔNG TIN CÁ NHÂN" : "PERSONAL DETAILS"} {isSyncing && (isVietnamese ? "· ĐANG ĐỒNG BỘ…" : "· SYNCING…")}</p>
        <h2>{isVietnamese ? "Cập nhật thông tin bản đồ" : "Update your map details"}</h2>
      </div>
      <label>
        Họ và tên
        <input
          value={activeName}
          onChange={(event) => setName(event.target.value)}
          placeholder="Họ và tên của bạn"
          required
        />
      </label>
      <label>
        Email tài khoản
        <input
          type="email"
          value={activeEmail}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          disabled={Boolean(user?.email)}
        />
      </label>
      <label>
        Ngày tháng năm sinh (Dương lịch)
        <input
          type="date"
          value={activeBirthDate}
          onChange={(event) => setBirthDate(event.target.value)}
          required
        />
      </label>
      <button type="submit">
        {saved ? "ĐÃ LƯU THAY ĐỔI ✓" : "LƯU CẬP NHẬT"}
      </button>
      {saved && (
        <p className="account-form-message">
          {user ? "Hồ sơ của bạn đã được cập nhật và đồng bộ lên đám mây." : "Hồ sơ cá nhân đã được lưu trên thiết bị của bạn."}
        </p>
      )}
    </form>
  );
}

export function ChartPage() {
  const locale = useLocale();
  const isVietnamese = locale === "vi";
  const localize = (path: string) => isVietnamese ? path : `/en${path}`;
  const { user, profile: authProfile, signOut, deleteAccount, openAuthModal } = useAuth();
  const { trackEvent } = useAnalytics();
  const { profiles, saveProfile, deleteProfile, isSyncing } = useProfiles();
  const { profile: personality } = usePersonalityProfile();

  // Deduplicate profiles
  const uniqueProfiles = useMemo(() => {
    const seen = new Set<string>();
    return profiles.filter((p) => {
      const key = `${p.name.trim().toLowerCase()}_${p.birthDate}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [profiles]);

  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [newProfileName, setNewProfileName] = useState("");
  const [newProfileBirth, setNewProfileBirth] = useState("");
  const [newProfileSaved, setNewProfileSaved] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const activeProfile = useMemo(() => {
    if (activeProfileId) {
      const found = uniqueProfiles.find((p) => p.id === activeProfileId);
      if (found) return found;
    }
    return uniqueProfiles[0] || { name: authProfile?.full_name || "Bản đồ của bạn", birthDate: "1995-01-01" };
  }, [uniqueProfiles, activeProfileId, authProfile]);

  const indicators = useProcessNumerology(activeProfile.name, activeProfile.birthDate);

  const lifePath = indicators.find((i) => i.key === "walksOfLife")?.value || indicators[0]?.value || "7";
  const destiny = indicators.find((i) => i.key === "mission")?.value || "4";
  const soul = indicators.find((i) => i.key === "soul")?.value || "3";
  const personalityNum = indicators.find((i) => i.key === "personality")?.value || "1";
  const personalYear = indicators.find((i) => i.key === "year")?.value || "8";
  const personalMonth = indicators.find((i) => i.key === "month")?.value || "2";
  const rawPersonalDay = indicators.find((i) => i.key === "day")?.value;
  const personalDayNum = Number(rawPersonalDay) || 7;
  const todayInsight = personalDayInsights[personalDayNum] || personalDayInsights[7];

  const displayName = authProfile?.full_name || activeProfile.name || (user?.email ? user.email.split("@")[0] : "BẠN");

  const handleAddNewProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim() || !newProfileBirth) return;
    saveProfile(newProfileName.trim(), newProfileBirth);
    setNewProfileName("");
    setNewProfileBirth("");
    setNewProfileSaved(true);
    setTimeout(() => setNewProfileSaved(false), 3000);
  };

  const handleDeleteAccount = async () => {
    if (!user || !window.confirm(isVietnamese ? "Xóa tài khoản và toàn bộ hồ sơ đã đồng bộ? Hành động này không thể hoàn tác." : "Delete your account and all synced profiles? This cannot be undone.")) return;
    setIsDeletingAccount(true);
    const result = await deleteAccount();
    setIsDeletingAccount(false);
    if (result.error) {
      window.alert(result.error.message);
      return;
    }
    trackEvent('account_delete');
    window.location.assign(localize("/"));
  };

  const today = new Date();
  const dateFormatted = `Thứ ${today.getDay() === 0 ? "Chủ Nhật" : today.getDay() + 1}, Ngày ${today.getDate()} Tháng ${today.getMonth() + 1}, ${today.getFullYear()}`;

  return (
    <Shell>
      {/* 1. HERO SECTION */}
      <section className="account-hero">
        <div className="account-hero-copy">
          <p className="batch-kicker">NUMELYRA / {isVietnamese ? "BẢN ĐỒ NHÂN SỐ HỌC" : "SACRED NUMEROLOGY DASHBOARD"}</p>
          <h1>
            {isVietnamese ? "Bản đồ của bạn," : "Your map,"}<br />
            <em>{isVietnamese ? "được nâng niu." : "held close."}</em>
          </h1>
          <p>
            {user
              ? `Chào mừng ${displayName}. Toàn bộ bản đồ năng lượng, hồ sơ ngày sinh và dữ liệu của bạn đã được kết nối với tài khoản ${user.email}.`
              : (isVietnamese ? "Không gian cá nhân lưu giữ các con số, phản chiếu năng lượng và nghi thức giúp bạn bước qua mỗi ngày với sự rõ ràng hơn." : "Your personal space holds the numbers, energy, and rituals that help you move through each day with more clarity.")}
          </p>

          <div className="account-profile-card">
            <span className="account-avatar">{displayName.slice(0, 1).toUpperCase()}</span>
            <div>
              <strong>{displayName}</strong>
              <span>
                {user
                  ? `${user.email} · ✦ ${isVietnamese ? "ĐÃ ĐỒNG BỘ ĐÁM MÂY" : "CLOUD SYNCED"}`
                  : activeProfile?.birthDate
                  ? `${activeProfile.birthDate} · ${isVietnamese ? "BẢN ĐỒ TRÊN THIẾT BỊ" : "LOCAL MAP"}`
                  : (isVietnamese ? "Chưa đăng nhập · Dữ liệu tạm thời" : "Not signed in · Temporary data")}
              </span>
            </div>
            {user ? (
              <a href="#settings">{isVietnamese ? "CÀI ĐẶT" : "SETTINGS"}</a>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("signin")}
                style={{
                  background: "none",
                  border: "none",
                  color: "#886a92",
                  cursor: "pointer",
                  fontSize: "11px",
                  fontFamily: '"Courier New", monospace',
                  textDecoration: "underline",
                }}
              >
                {isVietnamese ? "ĐĂNG NHẬP" : "SIGN IN"}
              </button>
            )}
          </div>

          {/* Profile Switcher Tabs */}
          {uniqueProfiles.length > 1 && (
            <div style={{ marginTop: "24px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "11px", fontFamily: '"Courier New", monospace', color: "#777", width: "100%", marginBottom: "4px" }}>
                {isVietnamese ? "ĐANG XEM BẢN ĐỒ CỦA:" : "VIEWING MAP FOR:"}
              </span>
              {uniqueProfiles.map((p) => {
                const isActive = p.id === activeProfile?.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveProfileId(p.id)}
                    style={{
                      padding: "6px 14px",
                      borderRadius: "20px",
                      background: isActive ? "#2a2a2b" : "rgba(255,255,255,0.6)",
                      color: isActive ? "#fff" : "#2a2a2b",
                      border: "1px solid rgba(42,42,43,0.15)",
                      cursor: "pointer",
                      fontSize: "11px",
                      fontFamily: '"Courier New", monospace',
                      transition: "all 0.2s",
                    }}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="account-hero-art">
          <span className="account-art-star account-art-star-one">✦</span>
          <span className="account-art-star account-art-star-two">✧</span>
          <span className="account-orbit account-orbit-one" />
          <span className="account-orbit account-orbit-two" />
          <strong>{String(lifePath).slice(0, 2)}</strong>
          <p>
            {isVietnamese ? "SỐ ĐƯỜNG ĐỜI" : "LIFE PATH NUMBER"}<br />
            {activeProfile.name.toUpperCase()}
          </p>
        </div>
      </section>

      {/* Cloud Sync Banner for Guests */}
      {!user && (
        <section
          style={{
            padding: "24px 13vw",
            background: "#ebd99e",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "20px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <strong style={{ fontFamily: "var(--chani-serif)", fontSize: "18px", color: "#2a2a2b" }}>
              ✦ {isVietnamese ? "Đồng bộ hành trình của bạn lên Đám mây" : "Sync your journey to the cloud"}
            </strong>
            <p style={{ margin: "4px 0 0", fontSize: "12px", fontFamily: 'var(--chani-mono)', color: "#444" }}>
              {isVietnamese ? "Đăng nhập hoặc tạo tài khoản miễn phí để không bao giờ mất hồ sơ và kết quả tra cứu." : "Sign in or create a free account so you never lose your profiles and readings."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAuthModal("signin")}
            style={{
              padding: "10px 20px",
              background: "#2a2a2b",
              color: "#fff",
              border: "none",
              cursor: "pointer",
              fontSize: "11px",
              fontFamily: 'var(--chani-mono)',
              letterSpacing: "0.06em",
            }}
          >
            {isVietnamese ? "ĐĂNG NHẬP NGAY ↗" : "SIGN IN NOW ↗"}
          </button>
        </section>
      )}

      {/* 2. DAILY COSMIC TRANSIT & PERSONAL DAY FORECAST */}
      <section style={{ padding: "80px 13vw", background: "#f5f0e6", borderTop: "1px solid rgba(42,42,43,.12)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "20px", marginBottom: "36px" }}>
          <div>
            <p className="batch-kicker">{isVietnamese ? "NHỊP NĂNG LƯỢNG HÔM NAY" : "DAILY COSMIC TRANSIT"} · {dateFormatted.toUpperCase()}</p>
            <h2 style={{ fontFamily: "var(--chani-serif)", fontSize: "clamp(36px, 4vw, 54px)", color: "#2a2a2b", margin: 0, textTransform: "uppercase" }}>
               {isVietnamese ? "Năng lượng hôm nay của bạn" : "Your energy today"}
            </h2>
          </div>
          <Link
             href={localize("/chat")}
            style={{
              padding: "12px 24px",
              background: "#2a2a2b",
              color: "#fff",
              textDecoration: "none",
              fontSize: "11px",
              fontFamily: 'var(--chani-mono)',
              letterSpacing: "0.05em",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
             {isVietnamese ? "HỎI NUMELYRA AI VỀ HÔM NAY ↗" : "ASK NUMELYRA AI ABOUT TODAY ↗"}
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "24px" }}>
          {/* Main Today Card */}
          <div
            style={{
              padding: "36px 32px",
              background: "rgba(255,255,255,0.85)",
              border: "1px solid rgba(189,164,118,0.35)",
              boxShadow: "10px 10px 0 rgba(189,164,118,0.18)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "18px" }}>
              <span
                style={{
                  display: "grid",
                  placeItems: "center",
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  background: "#bda476",
                  color: "#fff",
                  fontFamily: "var(--chani-serif)",
                  fontSize: "22px",
                }}
              >
                {personalDayNum}
              </span>
              <div>
                <span style={{ fontSize: "10px", fontFamily: 'var(--chani-mono)', color: "#888", display: "block" }}>
                   {isVietnamese ? "NGÀY CÁ NHÂN" : "PERSONAL DAY"} {personalDayNum}
                </span>
                <strong style={{ fontFamily: "var(--chani-serif)", fontSize: "18px", color: "#2a2a2b" }}>
                  {todayInsight.title}
                </strong>
              </div>
            </div>

            <p style={{ fontFamily: 'var(--chani-mono)', fontSize: "13px", lineHeight: "1.6", color: "#555", marginBottom: "20px" }}>
              {todayInsight.theme}
            </p>

            <div style={{ padding: "16px", background: "#fcfaf7", borderLeft: "3px solid #bda476", marginBottom: "20px" }}>
              <span style={{ fontSize: "10px", fontFamily: 'var(--chani-mono)', color: "#999", display: "block", marginBottom: "4px" }}>
                 ✦ {isVietnamese ? "KHẲNG ĐỊNH TÍCH CỰC" : "POSITIVE AFFIRMATION"}
              </span>
              <p style={{ fontFamily: "var(--chani-serif)", fontStyle: "italic", fontSize: "14px", color: "#2a2a2b", margin: 0 }}>
                "{todayInsight.affirmation}"
              </p>
            </div>

            <p style={{ fontFamily: 'var(--chani-mono)', fontSize: "12px", color: "#666", margin: 0 }}>
               <strong>{isVietnamese ? "Lời khuyên:" : "Advice:"}</strong> {todayInsight.advice}
            </p>
          </div>

          {/* Quick Energy Metrics Card */}
          <div
            style={{
              padding: "36px 32px",
              background: "#ebe4d5",
              border: "1px solid rgba(42,42,43,0.15)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <p className="batch-kicker">{isVietnamese ? "HÀI HÒA VŨ TRỤ" : "COSMIC HARMONY"}</p>
              <h3 style={{ fontFamily: "var(--chani-serif)", fontSize: "24px", color: "#2a2a2b", margin: "0 0 20px" }}>
                 {isVietnamese ? "Chỉ dẫn rung động hôm nay" : "Today's vibrational guidance"}
              </h3>

              <div style={{ display: "grid", gap: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(42,42,43,0.1)", paddingBottom: "10px" }}>
                   <span style={{ fontFamily: 'var(--chani-mono)', fontSize: "12px", color: "#666" }}>{isVietnamese ? "Màu sắc thu hút năng lượng:" : "Magnetic color:"}</span>
                  <strong style={{ fontFamily: "var(--chani-serif)", fontSize: "13px", color: "#2a2a2b" }}>{todayInsight.color}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(42,42,43,0.1)", paddingBottom: "10px" }}>
                   <span style={{ fontFamily: 'var(--chani-mono)', fontSize: "12px", color: "#666" }}>{isVietnamese ? "Khung giờ vàng hội tụ:" : "Golden hours:"}</span>
                  <strong style={{ fontFamily: "var(--chani-serif)", fontSize: "13px", color: "#2a2a2b" }}>{todayInsight.hours}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(42,42,43,0.1)", paddingBottom: "10px" }}>
                   <span style={{ fontFamily: 'var(--chani-mono)', fontSize: "12px", color: "#666" }}>{isVietnamese ? "Tháng cá nhân hiện tại:" : "Current personal month:"}</span>
                   <strong style={{ fontFamily: "var(--chani-serif)", fontSize: "13px", color: "#2a2a2b" }}>{isVietnamese ? "Tháng" : "Month"} {personalMonth}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: "10px" }}>
                   <span style={{ fontFamily: 'var(--chani-mono)', fontSize: "12px", color: "#666" }}>{isVietnamese ? "Năm cá nhân 2026:" : "Personal year 2026:"}</span>
                   <strong style={{ fontFamily: "var(--chani-serif)", fontSize: "13px", color: "#8a6d3b" }}>{isVietnamese ? `Năm ${personalYear} (Chu kỳ 9 năm)` : `Year ${personalYear} (9-year cycle)`}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE 4 PILLARS BLUEPRINT */}
      <section style={{ padding: "90px 13vw", background: "#fcfbf9" }}>
        <div style={{ textAlign: "center", maxWidth: "700px", margin: "0 auto 60px" }}>
          <p className="batch-kicker">{isVietnamese ? "BẢN THIẾT KẾ NĂNG LƯỢNG" : "YOUR SACRED BLUEPRINT"}</p>
          <h2 style={{ fontFamily: "var(--chani-serif)", fontSize: "clamp(42px, 5vw, 68px)", color: "#2a2a2b", margin: "0 0 16px", textTransform: "uppercase" }}>
            4 Trụ Cột Thần Số Học Cốt Lõi
          </h2>
          <p style={{ fontFamily: 'var(--chani-mono)', fontSize: "13px", color: "#666" }}>
            Bộ khung năng lượng định hình bản sắc, tài năng và khát vọng sâu thẳm của {activeProfile.name}.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "20px" }}>
          {/* Life Path */}
          <div
            className="pillar-card"
            style={{
              padding: "32px 24px",
              background: "#eadbd4",
              border: "1px solid rgba(42,42,43,0.12)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {getNumerologyImagePath("walksOfLife", lifePath) && (
              <img
                src={getNumerologyImagePath("walksOfLife", lifePath)!}
                alt={`Số Đường Đời ${lifePath}`}
                className="pillar-card-icon"
              />
            )}
            <span style={{ fontSize: "36px", fontFamily: "var(--chani-serif)", color: "#8d6056", display: "block", marginBottom: "16px" }}>
              ✦ {lifePath}
            </span>
            <p className="batch-kicker" style={{ margin: "0 0 8px" }}>SỐ ĐƯỜNG ĐỜI</p>
            <h3 style={{ fontFamily: "var(--chani-serif)", fontSize: "22px", margin: "0 0 12px", color: "#2a2a2b" }}>
              La Bàn Cuộc Đời
            </h3>
            <p style={{ fontFamily: 'var(--chani-mono)', fontSize: "12px", lineHeight: "1.5", color: "#555", margin: 0 }}>
              Con đường và bài học linh hồn lớn nhất bạn đến cuộc đời này để trải nghiệm và làm chủ.
            </p>
          </div>

          {/* Destiny */}
          <div
            className="pillar-card"
            style={{
              padding: "32px 24px",
              background: "#e0e6db",
              border: "1px solid rgba(42,42,43,0.12)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {getNumerologyImagePath("mission", destiny) && (
              <img
                src={getNumerologyImagePath("mission", destiny)!}
                alt={`Số Sứ Mệnh ${destiny}`}
                className="pillar-card-icon"
              />
            )}
            <span style={{ fontSize: "36px", fontFamily: "var(--chani-serif)", color: "#5d7355", display: "block", marginBottom: "16px" }}>
              ☼ {destiny}
            </span>
            <p className="batch-kicker" style={{ margin: "0 0 8px" }}>SỐ SỨ MỆNH</p>
            <h3 style={{ fontFamily: "var(--chani-serif)", fontSize: "22px", margin: "0 0 12px", color: "#2a2a2b" }}>
              Năng Lực Hành Động
            </h3>
            <p style={{ fontFamily: 'var(--chani-mono)', fontSize: "12px", lineHeight: "1.5", color: "#555", margin: 0 }}>
              Công cụ và tiềm năng bẩm sinh mà vũ trụ trao tặng để bạn hiện thực hóa hoài bão.
            </p>
          </div>

          {/* Soul Urge */}
          <div
            className="pillar-card"
            style={{
              padding: "32px 24px",
              background: "#e4dce8",
              border: "1px solid rgba(42,42,43,0.12)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {getNumerologyImagePath("soul", soul) && (
              <img
                src={getNumerologyImagePath("soul", soul)!}
                alt={`Số Linh Hồn ${soul}`}
                className="pillar-card-icon"
              />
            )}
            <span style={{ fontSize: "36px", fontFamily: "var(--chani-serif)", color: "#745b7f", display: "block", marginBottom: "16px" }}>
              ♡ {soul}
            </span>
            <p className="batch-kicker" style={{ margin: "0 0 8px" }}>SỐ LINH HỒN</p>
            <h3 style={{ fontFamily: "var(--chani-serif)", fontSize: "22px", margin: "0 0 12px", color: "#2a2a2b" }}>
              Tiếng Nói Trái Tim
            </h3>
            <p style={{ fontFamily: 'var(--chani-mono)', fontSize: "12px", lineHeight: "1.5", color: "#555", margin: 0 }}>
              Khát khao chân thật, thầm kín nhất mang lại sự bình yên và hạnh phúc trọn vẹn.
            </p>
          </div>

          {/* Personality */}
          <div
            className="pillar-card"
            style={{
              padding: "32px 24px",
              background: "#eee5d9",
              border: "1px solid rgba(42,42,43,0.12)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {getNumerologyImagePath("personality", personalityNum) && (
              <img
                src={getNumerologyImagePath("personality", personalityNum)!}
                alt={`Số Nhân Cách ${personalityNum}`}
                className="pillar-card-icon"
              />
            )}
            <span style={{ fontSize: "36px", fontFamily: "var(--chani-serif)", color: "#9e793f", display: "block", marginBottom: "16px" }}>
              ◐ {personalityNum}
            </span>
            <p className="batch-kicker" style={{ margin: "0 0 8px" }}>SỐ NHÂN CÁCH</p>
            <h3 style={{ fontFamily: "var(--chani-serif)", fontSize: "22px", margin: "0 0 12px", color: "#2a2a2b" }}>
              Tấm Gương Ngoại Cảnh
            </h3>
            <p style={{ fontFamily: 'var(--chani-mono)', fontSize: "12px", lineHeight: "1.5", color: "#555", margin: 0 }}>
              Cách bạn bộc lộ bản thân ra thế giới bên ngoài và ấn tượng bạn tạo nên với mọi người.
            </p>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: "40px" }}>
          <Link
            href="/indicators"
            style={{
              display: "inline-block",
              padding: "14px 32px",
              background: "#2a2a2b",
              color: "#fff",
              textDecoration: "none",
              fontFamily: 'var(--chani-mono)',
              fontSize: "12px",
              letterSpacing: "0.06em",
            }}
          >
            KHÁM PHÁ TOÀN BỘ 24 CHỈ SỐ CHI TIẾT ↗
          </Link>
        </div>
      </section>

      {/* 4. SAVED PROFILES & FAMILY HUBS */}
      <section style={{ padding: "80px 13vw", background: "#f4f2ee", borderTop: "1px solid rgba(42,42,43,.15)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "20px", marginBottom: "36px" }}>
          <div>
            <p className="batch-kicker">{isVietnamese ? "BẢN ĐỒ GIA ĐÌNH & BẠN BÈ" : "FAMILY & FRIENDS MAPS"} ({uniqueProfiles.length}/10)</p>
            <h2 style={{ fontFamily: "var(--chani-serif)", fontSize: "clamp(32px, 4vw, 48px)", color: "#2a2a2b", margin: 0, textTransform: "uppercase" }}>
              Quản lý danh sách bản đồ đã lưu
            </h2>
          </div>
          <span style={{ fontFamily: 'var(--chani-mono)', fontSize: "11px", color: "#777" }}>
            Tự động lưu trữ trên {user ? "Đám mây Supabase" : "Trình duyệt"}
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px", marginBottom: "40px" }}>
          {uniqueProfiles.map((p) => {
            const isSelected = p.id === activeProfile?.id;
            return (
              <div
                key={p.id}
                style={{
                  padding: "24px",
                  background: isSelected ? "#fff" : "rgba(255,255,255,0.75)",
                  border: isSelected ? "2px solid #bda476" : "1px solid rgba(42,42,43,.15)",
                  boxShadow: isSelected ? "0 8px 24px rgba(189,164,118,0.2)" : "none",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "all 0.2s",
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                    <div>
                      <strong style={{ display: "block", fontSize: "18px", fontFamily: "var(--chani-serif)", color: "#2a2a2b" }}>
                        {p.name}
                      </strong>
                      <span style={{ fontSize: "12px", fontFamily: 'var(--chani-mono)', color: "#777" }}>
                        {p.birthDate}
                      </span>
                    </div>
                    {isSelected && (
                      <span style={{ padding: "3px 8px", background: "#ebd99e", fontSize: "9px", fontFamily: 'var(--chani-mono)', borderRadius: "10px" }}>
                        ĐANG CHỌN
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "8px", marginTop: "18px", borderTop: "1px solid rgba(0,0,0,0.06)", paddingTop: "14px" }}>
                  <button
                    type="button"
                    onClick={() => setActiveProfileId(p.id)}
                    style={{
                      flex: 1,
                      padding: "8px",
                      background: isSelected ? "#2a2a2b" : "transparent",
                      color: isSelected ? "#fff" : "#2a2a2b",
                      border: "1px solid #2a2a2b",
                      cursor: "pointer",
                      fontSize: "10px",
                      fontFamily: 'var(--chani-mono)',
                    }}
                  >
                    CHỌN BẢN ĐỒ
                  </button>
                  <Link
                    href="/indicators"
                    style={{
                      padding: "8px 12px",
                      background: "transparent",
                      color: "#2a2a2b",
                      border: "1px solid rgba(42,42,43,0.3)",
                      fontSize: "10px",
                      fontFamily: 'var(--chani-mono)',
                      textDecoration: "none",
                      display: "grid",
                      placeItems: "center",
                    }}
                    title="Xem 24 chỉ số"
                  >
                    24 CHỈ SỐ ↗
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteProfile(p.id)}
                    style={{
                      padding: "8px",
                      background: "none",
                      border: "none",
                      color: "#c44",
                      cursor: "pointer",
                      fontSize: "11px",
                      fontFamily: 'var(--chani-mono)',
                    }}
                    aria-label={`Xóa hồ sơ ${p.name}`}
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add New Profile Inline Form */}
        <div style={{ padding: "32px", background: "rgba(255,255,255,0.6)", border: "1px dashed rgba(42,42,43,0.3)" }}>
          <p className="batch-kicker" style={{ margin: "0 0 6px" }}>THÊM HỒ SƠ MỚI</p>
          <h3 style={{ fontFamily: "var(--chani-serif)", fontSize: "20px", margin: "0 0 16px", color: "#2a2a2b" }}>
            Lưu bản đồ người thân, con cái hoặc bạn bè
          </h3>
          <form onSubmit={handleAddNewProfile} style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
            <input
              type="text"
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              placeholder="Họ và tên người cần lưu"
              required
              style={{
                flex: "1 1 220px",
                padding: "10px 14px",
                border: "1px solid rgba(42,42,43,0.2)",
                background: "#fff",
                fontFamily: 'var(--chani-mono)',
                fontSize: "12px",
              }}
            />
            <input
              type="date"
              value={newProfileBirth}
              onChange={(e) => setNewProfileBirth(e.target.value)}
              required
              style={{
                flex: "1 1 180px",
                padding: "10px 14px",
                border: "1px solid rgba(42,42,43,0.2)",
                background: "#fff",
                fontFamily: 'var(--chani-mono)',
                fontSize: "12px",
              }}
            />
            <button
              type="submit"
              style={{
                padding: "11px 24px",
                background: "#2a2a2b",
                color: "#fff",
                border: "none",
                cursor: "pointer",
                fontFamily: 'var(--chani-mono)',
                fontSize: "11px",
                letterSpacing: "0.05em",
              }}
            >
              + THÊM HỒ SƠ
            </button>
            {newProfileSaved && (
              <span style={{ fontSize: "11px", color: "#477a45", fontFamily: 'var(--chani-mono)' }}>
                Đã thêm hồ sơ thành công! ✓
              </span>
            )}
          </form>
        </div>
      </section>

      {/* 5. 5-DIMENSIONS PSYCHOLOGY SECTION */}
      {personality?.scores && (
        <section style={{ padding: "80px 13vw", background: "#eee8df", borderTop: "1px solid rgba(42,42,43,.15)" }}>
          <p className="batch-kicker">{isVietnamese ? "BẢN ĐỒ CHIỀU SÂU NỘI TÂM" : "INNER DIMENSIONS MAP"}</p>
          <h2 style={{ fontFamily: "var(--chani-serif)", fontSize: "36px", color: "#2a2a2b", margin: "0 0 24px", textTransform: "uppercase" }}>
            5 Chiều Kích Tâm Lý Nội Tâm
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
            {Object.entries(personality.scores).map(([trait, score]) => (
              <div key={trait} style={{ padding: "20px", background: "rgba(255,255,255,0.7)", border: "1px solid rgba(42,42,43,0.12)" }}>
                <span style={{ fontSize: "11px", fontFamily: 'var(--chani-mono)', color: "#777", textTransform: "uppercase", display: "block" }}>
                  {trait}
                </span>
                <strong style={{ fontSize: "28px", fontFamily: "var(--chani-serif)", color: "#2a2a2b" }}>
                  {Math.round(score * 100)}%
                </strong>
                <div style={{ width: "100%", height: "4px", background: "#e0d9cf", marginTop: "8px", borderRadius: "2px", overflow: "hidden" }}>
                  <div style={{ width: `${Math.round(score * 100)}%`, height: "100%", background: "#8d6056" }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. SETTINGS & CLOUD SECURITY */}
      <BillingPanel locale={locale} />
      <section className="account-settings" id="settings">
        <AccountDetailsForm />
        <aside className="account-settings-side">
          <p className="batch-kicker">{isVietnamese ? "TÀI KHOẢN & BẢO MẬT" : "ACCOUNT & SECURITY"}</p>
          <h2>
            {isVietnamese ? "Không gian của bạn," : "Your space,"}<br />
            <em>{isVietnamese ? "nhịp điệu của bạn." : "your rhythm."}</em>
          </h2>
          <div className="account-setting-row">
            <span>◌</span>
            <div>
              <strong>Đồng bộ đám mây (Cloud Sync)</strong>
              <p>{user ? "Hồ sơ của bạn đang được tự động đồng bộ thời gian thực lên Supabase." : "Đăng nhập để tự động sao lưu dữ liệu vĩnh viễn trên đám mây."}</p>
            </div>
            <button type="button" aria-label={isVietnamese ? "Bật tắt đồng bộ đám mây" : "Toggle cloud sync status"}>
              {user ? (isVietnamese ? "BẬT" : "ON") : (isVietnamese ? "TẮT" : "OFF")}
            </button>
          </div>
          <div className="account-setting-row">
            <span>⌁</span>
            <div>
              <strong>Bảo mật bản đồ cá nhân</strong>
              <p>Mọi chỉ số và thông tin cá nhân đều được mã hóa an toàn.</p>
            </div>
            <button type="button" aria-label={isVietnamese ? "Bản đồ cá nhân đang được bảo mật" : "Private map enabled"}>
              {isVietnamese ? "BẬT" : "ON"}
            </button>
          </div>

          <div style={{ marginTop: "28px", display: "flex", gap: "20px", alignItems: "center" }}>
            <Link className="account-logout" href="/">
              TRỞ LẠI TRANG CHỦ ↗
            </Link>
            {user && (
              <button
                type="button"
                onClick={() => signOut()}
                style={{
                  marginTop: "28px",
                  background: "none",
                  border: "none",
                  color: "#a34e4e",
                  cursor: "pointer",
                  font: '10px "Courier New", monospace',
                  textDecoration: "underline",
                }}
              >
                ĐĂNG XUẤT ✕
              </button>
            )}
            {user && (
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={isDeletingAccount}
                style={{ marginTop: "28px", background: "none", border: "none", color: "#a34e4e", cursor: isDeletingAccount ? "wait" : "pointer", font: '10px "Courier New", monospace', textDecoration: "underline" }}
              >
                {isDeletingAccount ? "ĐANG XÓA…" : "XÓA TÀI KHOẢN ✕"}
              </button>
            )}
          </div>
        </aside>
      </section>
    </Shell>
  );
}

const numerologyCards = [
  ["card_01_walksOfLife.png", "01", "Số Đường Đời"], ["card_02_mission.png", "02", "Số Sứ Mệnh"], ["card_03_soul.png", "03", "Số Linh Hồn"], ["card_04_personality.png", "04", "Số Nhân Cách"], ["card_05_dateOfBirth.png", "05", "Số Ngày Sinh"], ["card_06_mature.png", "06", "Số Trưởng Thành"], ["card_07_balance.png", "07", "Số Cân Bằng"], ["card_08_rationalThinking.png", "08", "Số Tư Duy Lý Trí"], ["card_09_subconsciousPower.png", "09", "Sức Mạnh Tiềm Thức"], ["card_10_passion.png", "10", "Đam Mê Ẩn Giấu"], ["card_11_attitude.png", "11", "Thái Độ Tiếp Cận"], ["card_12_karmicDebts.png", "12", "Con Số Nợ Nghiệp"], ["card_13_missingNumbers.png", "13", "Bài Học Số Thiếu"], ["card_14_bridgeLifeMission.png", "14", "Cầu Nối Đường Đời - Sứ Mệnh"], ["card_15_bridgeSoulPersonality.png", "15", "Cầu Nối Linh Hồn - Nhân Cách"], ["card_16_bridgeMaturityPassion.png", "16", "Cầu Nối Trưởng Thành - Đam Mê"], ["card_17_yearIndividual.png", "17", "Năm Cá Nhân"], ["card_18_monthIndividual.png", "18", "Tháng Cá Nhân"], ["card_19_dayIndividual.png", "19", "Ngày Cá Nhân"], ["card_20_way.png", "20", "4 Đỉnh Cao Cuộc Đời"], ["card_21_challenges.png", "21", "4 Thách Thức Cuộc Đời"], ["card_22_arrows.png", "22", "8 Mũi Tên Cá Tính 3x3"], ["card_23_nameChart.png", "23", "Biểu Đồ Tên & Tần Suất"], ["card_24_birthChart.png", "24", "Biểu Đồ Ngày Sinh 3x3"],
];

function getCompactCardTitle(number: string, title: string) {
  const compactTitles: Record<string, string> = {
    "08": "Tư Duy Lý Trí",
    "09": "Sức Mạnh Tiềm Thức",
    "12": "Nợ Nghiệp",
    "13": "Số Thiếu",
    "14": "Nối Đường Đời – Sứ Mệnh",
    "15": "Nối Linh Hồn – Nhân Cách",
    "16": "Nối Trưởng Thành – Đam Mê",
    "20": "4 Đỉnh Cao",
    "21": "4 Thách Thức",
    "22": "Mũi Tên Cá Tính",
    "23": "Biểu Đồ Tên",
    "24": "Biểu Đồ Ngày Sinh",
  };
  return compactTitles[number] || title;
}

function getCompactCardValue(indicatorKey: string | undefined, value: string) {
  if (indicatorKey === "arrows") {
    return value
      .split("; ")
      .map((arrow) => {
        const [label, status] = arrow.split(":");
        const numbers = label?.match(/\([^)]*\)/)?.[0] || label;
        return `${numbers || "—"} ${status?.startsWith("Có") ? "✓" : "·"}`;
      })
      .join("  ");
  }
  if (indicatorKey === "nameChart") return value.replace("Tổng số ký tự:", "Ký tự:");
  if (indicatorKey === "birthChart") return value.replace("Tổng chữ số ngày sinh:", "Chữ số:");
  return value;
}

const INDICATOR_READING_CACHE_KEY = "pyra-indicator-readings-v1";
const INDICATOR_READING_CACHE_LIMIT = 100;
const NUMEROLOGY_REVEAL_DURATION_MS = 2400;

type CachedIndicatorReading = {
  analysis: string;
  savedAt: string;
  source?: "knowledge-fallback";
  fallbackReason?: "quota" | "usage-control" | "provider";
};

function getIndicatorReadingCacheKey(fullName: string, birthDate: string, indicatorKey: string, value: string | number, locale = "vi") {
  return [fullName.trim().toLocaleLowerCase(), birthDate, indicatorKey, String(value), locale].join("::");
}

function getCachedIndicatorReading(cacheKey: string): CachedIndicatorReading | null {
  if (typeof window === "undefined") return null;
  try {
    const cache = JSON.parse(window.localStorage.getItem(INDICATOR_READING_CACHE_KEY) || "{}");
    const entry = cache?.[cacheKey];
    return entry?.analysis ? entry : null;
  } catch {
    return null;
  }
}

function hasCachedIndicatorReading(cacheKey: string) {
  return Boolean(getCachedIndicatorReading(cacheKey));
}

function saveCachedIndicatorReading(
  cacheKey: string,
  analysis: string,
  source?: "knowledge-fallback",
  fallbackReason?: CachedIndicatorReading["fallbackReason"]
) {
  if (typeof window === "undefined" || !analysis.trim()) return;
  try {
    const cache = JSON.parse(window.localStorage.getItem(INDICATOR_READING_CACHE_KEY) || "{}");
    cache[cacheKey] = {
      analysis,
      savedAt: new Date().toISOString(),
      ...(source ? { source } : {}),
      ...(fallbackReason ? { fallbackReason } : {})
    } satisfies CachedIndicatorReading;
    const trimmedCache = Object.fromEntries(
      Object.entries(cache)
        .sort(([, left], [, right]) =>
          String((right as CachedIndicatorReading).savedAt).localeCompare(String((left as CachedIndicatorReading).savedAt))
        )
        .slice(0, INDICATOR_READING_CACHE_LIMIT)
    );
    window.localStorage.setItem(INDICATOR_READING_CACHE_KEY, JSON.stringify(trimmedCache));
  } catch {
    // A full/blocked localStorage must not stop the AI reading flow.
  }
}

function NumerologyProfileForm({ onSubmit }: { onSubmit: (name: string, birthDate: string) => void }) {
  const isVietnamese = useLocale() === "vi";
  const [name, setName] = useState("");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const birthDate = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    onSubmit(name, birthDate);
    setSubmitted(true);
  };

  return <form className="numerology-profile-form" onSubmit={submit}>
    <p className="batch-kicker">{isVietnamese ? "BẮT ĐẦU BẢN ĐỒ CÁ NHÂN" : "BEGIN YOUR PERSONAL MAP"}</p>
    <h2>{isVietnamese ? "Nhập thông tin của bạn" : "Enter your details"}</h2>
    <p>{isVietnamese ? "Chúng tôi sẽ dùng họ tên và ngày sinh để mở ra 24 con số tạo nên khuôn mẫu cá nhân của bạn." : "We’ll use your name and birth date to reveal the 24 numbers shaping your personal pattern."}</p>
    <label>{isVietnamese ? "Họ và tên" : "Full name"}<input type="text" value={name} onChange={(event) => setName(event.target.value)} placeholder={isVietnamese ? "Nhập họ và tên" : "Your name"} required /></label>
    <fieldset>
      <legend>{isVietnamese ? "Ngày sinh" : "Date of birth"}</legend>
      <div className="numerology-date-fields">
        <label>{isVietnamese ? "Ngày" : "Day"}<input type="number" min="1" max="31" value={day} onChange={(event) => setDay(event.target.value)} placeholder="DD" required /></label>
        <label>{isVietnamese ? "Tháng" : "Month"}<input type="number" min="1" max="12" value={month} onChange={(event) => setMonth(event.target.value)} placeholder="MM" required /></label>
        <label>{isVietnamese ? "Năm" : "Year"}<input type="number" min="1900" max="2100" value={year} onChange={(event) => setYear(event.target.value)} placeholder="YYYY" required /></label>
      </div>
    </fieldset>
    <button type="submit">{submitted ? (isVietnamese ? "24 CHỈ SỐ ĐÃ SẴN SÀNG" : "24 INDICATORS READY") : (isVietnamese ? "MỞ 24 CHỈ SỐ CỦA TÔI" : "REVEAL MY 24 INDICATORS")}</button>
    {submitted && <p className="numerology-form-message">{isVietnamese ? "Bản đồ cá nhân đã sẵn sàng. Hãy chọn một chỉ số để xem lời giải tham khảo." : "Your personal map is ready. Select an indicator below to view its reference reading."}</p>}
  </form>;
}

export function OurTeamPage() {
  const router = useRouter();
  const pathname = usePathname();
  const isVietnamese = useLocale() === "vi";
  const searchParams = useSearchParams();
  const { profiles, saveProfile } = useProfiles();

  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [selected, setSelected] = useState<{ title: string; name: string; value: string; key?: string } | null>(null);
  const [analysis, setAnalysis] = useState("");
  const [readingSource, setReadingSource] = useState<"local" | "knowledge-fallback">("knowledge-fallback");
  const [isLoading, setIsLoading] = useState(false);
  const [analysisStage, setAnalysisStage] = useState<"idle" | "preparing" | "generating" | "complete" | "error">("idle");
  const [assessmentPrompt, setAssessmentPrompt] = useState<{ name: string; birthDate: string; identityKey: string } | null>(null);
  const [revealPhase, setRevealPhase] = useState<"hidden" | "revealing" | "revealed">("hidden");
  const [butterflyAnim, setButterflyAnim] = useState<{
    stage: "crumpling" | "flying" | "converging" | "exploding";
    cardIndex: number;
    title: string;
    cardRect: { top: number; left: number; width: number; height: number };
    catchPos?: { x: number; y: number };
  } | null>(null);
  const [butterflyPos, setButterflyPos] = useState<{ x: number; y: number; facing: number; tilt: number }>({
    x: 0,
    y: 0,
    facing: 1,
    tilt: 0,
  });
  const numerologySectionRef = useRef<HTMLElement | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const activeFetchAbortControllerRef = useRef<AbortController | null>(null);

  const closeModal = () => {
    activeFetchAbortControllerRef.current?.abort();
    setSelected(null);
    setAnalysis("");
    setIsLoading(false);
    setAnalysisStage("idle");
  };
  const { skipAssessment } = usePersonalityProfile(
    fullName && birthDate ? { name: fullName, birthDate } : undefined
  );
  const indicators = useProcessNumerology(fullName, birthDate);

  const localePrefix = pathname.match(/^\/(en|vi)(?=\/|$)/)?.[0] || "";
  const requestedIdentityKey = searchParams.get("identityKey") || "";
  const shouldAnimateReturn = searchParams.get("reveal") === "1";

  useEffect(() => {
    if (!butterflyAnim || butterflyAnim.stage !== "flying") return;

    let animationFrameId: number;
    let currentX = butterflyAnim.cardRect.left + butterflyAnim.cardRect.width / 2;
    let currentY = butterflyAnim.cardRect.top + butterflyAnim.cardRect.height / 2;
    let targetX = Math.random() * (window.innerWidth - 220) + 110;
    let targetY = Math.random() * (window.innerHeight - 220) + 110;
    let lastTargetTime = Date.now();
    let startTime = Date.now();

    const animate = () => {
      const now = Date.now();
      const elapsed = (now - startTime) / 1000;

      if (now - lastTargetTime > 1600) {
        targetX = Math.random() * (window.innerWidth - 220) + 110;
        targetY = Math.random() * (window.innerHeight - 220) + 110;
        lastTargetTime = now;
      }

      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.048 + Math.sin(elapsed * 4.2) * 2.8;
      currentY += dy * 0.048 + Math.cos(elapsed * 3.6) * 3.2;

      // Facing: original sprite head is on the top-left.
      // When moving right (dx > 0), flip horizontally (-1) so head leads right.
      // When moving left (dx < 0), keep natural (1).
      const facing = dx >= 0 ? -1 : 1;
      const climbFactor = Math.max(-1, Math.min(1, dy / (Math.abs(dx) + 20)));
      const tilt = climbFactor * (facing === -1 ? -16 : 16) + Math.sin(elapsed * 6) * 4;

      setButterflyPos({ x: currentX, y: currentY, facing, tilt });
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [butterflyAnim?.stage]);

  const startReveal = (name: string, date: string) => {
    setFullName(name);
    setBirthDate(date);
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    setRevealPhase("revealing");
    window.requestAnimationFrame(() => {
      numerologySectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    revealTimerRef.current = window.setTimeout(() => {
      setRevealPhase("revealed");
    }, NUMEROLOGY_REVEAL_DURATION_MS);
  };

  useEffect(() => {
    // Restore the profile that started the assessment, not merely the newest
    // profile, so multiple names/dates never share one personality vector.
    const profile = requestedIdentityKey
      ? profiles.find((item) => getPersonalityIdentityKey(item.name, item.birthDate) === requestedIdentityKey)
      : profiles[0];
    if (profile && !fullName && !birthDate) {
      setFullName(profile.name);
      setBirthDate(profile.birthDate);
      const assessment = getStoredPersonalityAssessment(
        getPersonalityIdentityKey(profile.name, profile.birthDate)
      );
      if (assessment) {
        if (shouldAnimateReturn) {
          startReveal(profile.name, profile.birthDate);
          router.replace(`${localePrefix}/indicators`);
        } else {
          setRevealPhase("revealed");
        }
      }
    }
  }, [birthDate, fullName, localePrefix, profiles, requestedIdentityKey, router, shouldAnimateReturn]);

  useEffect(() => () => {
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    activeFetchAbortControllerRef.current?.abort();
  }, []);

  const reveal = (name: string, date: string) => {
    const trimmedName = name.trim();
    const identityKey = getPersonalityIdentityKey(trimmedName, date);
    setFullName(trimmedName);
    setBirthDate(date);
    saveProfile(trimmedName, date);

    if (!getStoredPersonalityAssessment(identityKey)) {
      setRevealPhase("hidden");
      setAssessmentPrompt({ name: trimmedName, birthDate: date, identityKey });
      return;
    }

    startReveal(trimmedName, date);
  };

  const continueAssessment = () => {
    if (!assessmentPrompt) return;
    router.push(`${localePrefix}/assessment?returnTo=indicators&identityKey=${encodeURIComponent(assessmentPrompt.identityKey)}`);
    setAssessmentPrompt(null);
  };

  const skipAssessmentForIdentity = () => {
    if (!assessmentPrompt) return;
    skipAssessment(assessmentPrompt.identityKey, {
      name: assessmentPrompt.name,
      birthDate: assessmentPrompt.birthDate
    });
    const { name, birthDate } = assessmentPrompt;
    setAssessmentPrompt(null);
    startReveal(name, birthDate);
  };

  const readIndicator = async (index: number, title: string, element?: HTMLElement) => {
    if (revealPhase !== "revealed" || butterflyAnim) return;
    const indicator = indicators[index];
    if (!indicator) return;

    // Abort any prior in-flight request
    activeFetchAbortControllerRef.current?.abort();
    const abortController = new AbortController();
    activeFetchAbortControllerRef.current = abortController;

    const indicatorValue = String(indicator.value);
    const cacheKey = getIndicatorReadingCacheKey(fullName, birthDate, indicator.key, indicatorValue, isVietnamese ? "vi" : "en");
    const cachedReading = getCachedIndicatorReading(cacheKey);

    // If reading is already cached locally -> open modal immediately without animation
    if (cachedReading) {
      setSelected({ title, name: indicator.name, value: indicatorValue, key: indicator.key });
      setReadingSource("knowledge-fallback");
      setAnalysis(cachedReading.analysis);
      setAnalysisStage("complete");
      setIsLoading(false);
      return;
    }

    // Reset analysis text so previous card's interpretation is never shown
    setAnalysis("");
    setReadingSource("knowledge-fallback");
    setIsLoading(true);
    setAnalysisStage("preparing");

    // 1. Immediately launch Card Crumple animation layer -> Butterfly flight for unread cards
    if (element) {
      const rect = element.getBoundingClientRect();
      setButterflyAnim({
        stage: "crumpling",
        cardIndex: index,
        title,
        cardRect: {
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        },
      });
    } else {
      setSelected({ title, name: indicator.name, value: indicatorValue, key: indicator.key });
    }

    // 2. Immediately trigger async API reading in the background
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 650));
      if (abortController.signal.aborted) return;
      setAnalysisStage("generating");
      const response = await fetch("/api/numerology/lazy-indicator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: crypto.randomUUID(),
          fullName,
          birthDay: birthDate,
          indicatorKey: indicator.key,
          indicatorName: indicator.name,
          indicatorValue: indicator.value,
          language: isVietnamese ? "Vietnamese" : "English"
        }),
        signal: abortController.signal
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || typeof payload?.content !== "string") {
        const message = typeof payload?.error === "string"
          ? payload.error
          : (isVietnamese ? "Chưa thể đọc chỉ số này lúc này." : "Unable to read this indicator right now.");
        throw new Error(message);
      }
      if (abortController.signal.aborted) return;
      const text = payload.content as string;
      setReadingSource("knowledge-fallback");
      setAnalysis(text);
      if (text.trim()) {
        saveCachedIndicatorReading(cacheKey, text, "knowledge-fallback");
      }
      setAnalysisStage("complete");
    } catch (error) {
      if (abortController.signal.aborted) return;
      setAnalysisStage("error");
      setAnalysis(error instanceof Error ? error.message : (isVietnamese ? "Chưa thể tải lời giải." : "Unable to load the reading."));
    } finally {
      if (!abortController.signal.aborted) {
        setIsLoading(false);
      }
    }
  };

  const handleCatchButterfly = () => {
    if (!butterflyAnim || butterflyAnim.stage !== "flying") return;
    const { cardIndex, title } = butterflyAnim;
    const indicator = indicators[cardIndex];
    if (!indicator) return;

    const currentCatchPos = { x: butterflyPos.x, y: butterflyPos.y };
    setButterflyAnim((prev) => (prev ? { ...prev, stage: "converging", catchPos: currentCatchPos } : null));

    // 1. Orb glides smoothly from catch position to screen center (620ms)
    window.setTimeout(() => {
      setButterflyAnim((prev) => (prev ? { ...prev, stage: "exploding" } : null));

      // 2. Huge center explosion erupts at center (680ms), then reveal reading modal
      window.setTimeout(() => {
        setButterflyAnim(null);
        setSelected({ title, name: indicator.name, value: String(indicator.value), key: indicator.key });
      }, 680);
    }, 620);
  };

  return <Shell>
    <section className="batch-simple-hero batch-team-hero numerology-profile-hero">
      <div className="numerology-profile-intro"><p className="batch-kicker">{isVietnamese ? "BẢN ĐỒ NHÂN SỐ HỌC CỦA BẠN" : "YOUR NUMEROLOGY DASHBOARD"}</p><h1>{isVietnamese ? "Hiểu những con số của bạn." : "Know your numbers."}</h1><p>{isVietnamese ? "Họ tên và ngày sinh lưu giữ một khuôn mẫu riêng. Hãy bắt đầu để khám phá 24 chỉ số định hình năng lượng, lựa chọn và nhịp thời gian của bạn." : "Your name and birth date hold a personal pattern. Start here to discover the 24 indicators that shape your energy, choices, and timing."}</p></div>
      <NumerologyProfileForm onSubmit={reveal} />
    </section>
    <section ref={numerologySectionRef} className={`batch-section batch-team-section numerology-card-section numerology-reveal-${revealPhase}`} aria-busy={revealPhase === "revealing"}>
      <div className="numerology-indicators-heading">
        <p className="batch-kicker batch-center">{isVietnamese ? "BẢN ĐỒ SỐ CỦA BẠN" : "YOUR NUMEROLOGY MAP"}</p>
            <h2>{isVietnamese ? "Khám phá bản đồ số của bạn" : "Discover your numerology map"}</h2>
            <p>{isVietnamese ? "Bộ chỉ số được tính riêng từ họ tên và ngày sinh của bạn." : "A personal set of indicators calculated from your name and birth date."}</p>
      </div>
      {revealPhase !== "revealed" && <p className="numerology-reveal-status" aria-live="polite">{revealPhase === "hidden" ? (isVietnamese ? "NHẬP THÔNG TIN ĐỂ MỞ BẢN ĐỒ CÁ NHÂN" : "ENTER YOUR DETAILS TO UNLOCK YOUR PERSONAL MAP") : (isVietnamese ? "BẢN ĐỒ CÁ NHÂN ĐANG THỨC TỈNH…" : "YOUR PERSONAL MAP IS AWAKENING…")}</p>}
      <div className="numerology-energy-wave" aria-hidden="true" />
      <div className="batch-team-grid numerology-card-grid">
        {numerologyCards.map(([image, number, title], index) => {
          const indicator = indicators[index];
          const value = indicator ? String(indicator.value) : "—";
          const displayTitle = isVietnamese ? getCompactCardTitle(number, title) : (indicator?.name_en || title);
          const displayValue = getCompactCardValue(indicator?.key, value);
          const isNumeric = /^\d+$/.test(value);
          const isReading = selected?.title === displayTitle && isLoading;
          const isCrumpled = butterflyAnim?.cardIndex === index;
          const isInteractive = Boolean(indicator) && revealPhase === "revealed" && !butterflyAnim;
          const cacheKey = indicator ? getIndicatorReadingCacheKey(fullName, birthDate, indicator.key, value, isVietnamese ? "vi" : "en") : "";
          const hasSavedReading = Boolean(indicator && hasCachedIndicatorReading(cacheKey));
          return <article className={`batch-team-card numerology-card ${isReading ? "is-reading" : ""}`} key={image} style={{ "--card-delay": `${Math.min(index, 23) * 55}ms`, opacity: isCrumpled ? 0 : 1, transition: "opacity 0.2s ease" } as CSSProperties} role={isInteractive ? "button" : undefined} tabIndex={isInteractive ? 0 : undefined} aria-busy={isReading} onClick={(event) => isInteractive && readIndicator(index, displayTitle, event.currentTarget)} onKeyDown={(event) => { if (isInteractive && (event.key === "Enter" || event.key === " ")) readIndicator(index, displayTitle, event.currentTarget as HTMLElement); }}>
            <div className="numerology-card-inner">
              <div className="numerology-card-face numerology-card-back" aria-hidden={revealPhase === "revealed"}>
                <span className="numerology-card-back-badge">#{number}</span>
              </div>
              <div className="numerology-card-face numerology-card-front" aria-hidden={revealPhase !== "revealed"}>
                <ChaniImage src={`/images/card/${image}`} alt={displayTitle} /><p className="numerology-card-number">{number} / 24</p><strong className={`numerology-card-value ${isNumeric ? "" : "is-text"}`} title={value}>{displayValue}</strong><h3 title={title}>{displayTitle}</h3><span>{isReading ? (isVietnamese ? "ĐANG TRA CỨU…" : "LOOKING UP…") : hasSavedReading ? (isVietnamese ? "XEM LỜI GIẢI ĐÃ LƯU" : "VIEW SAVED READING") : indicator ? (isVietnamese ? "NHẤN ĐỂ XEM LỜI GIẢI" : "CLICK TO VIEW READING") : (isVietnamese ? "NHẬP THÔNG TIN ĐỂ MỞ" : "ENTER DETAILS TO REVEAL")}</span>
              </div>
            </div>
          </article>;
        })}
      </div>
      <p className="numerology-disclaimer">{isVietnamese ? "Đừng buồn nếu con số của bạn trông hơi kém may mắn :)) Ngay cả máy tính cũng có thể sai." : "Don’t be sad if your number looks a little unlucky :)) Even calculators can be wrong too."}</p>
    </section>

    {/* Card Crumple Animation Layer */}
    {butterflyAnim?.stage === "crumpling" && (
      <div
        className="card-crumple-layer"
        style={{
          top: butterflyAnim.cardRect.top,
          left: butterflyAnim.cardRect.left,
          width: butterflyAnim.cardRect.width,
          height: butterflyAnim.cardRect.height,
        }}
      >
        <video
          src="/animation/start.webm"
          autoPlay
          muted
          playsInline
          ref={(el) => {
            if (el) el.playbackRate = 1.8;
          }}
          onPlay={(e) => {
            e.currentTarget.playbackRate = 1.8;
          }}
          onTimeUpdate={(e) => {
            // Con bướm origami đã thành hình trọn vẹn ở mốc 3.7s (chạy 1.8x mất ~2.0s).
            // Chuyển ngay sang trạng thái bướm bay lượn thay vì chờ hết 7s video tĩnh.
            if (e.currentTarget.currentTime >= 3.7) {
              setButterflyAnim((prev) => (prev?.stage === "crumpling" ? { ...prev, stage: "flying" } : prev));
            }
          }}
          onEnded={() => setButterflyAnim((prev) => (prev ? { ...prev, stage: "flying" } : null))}
          onError={() => setButterflyAnim((prev) => (prev ? { ...prev, stage: "flying" } : null))}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
    )}

    {/* Flying Butterfly & Energy Convergence & Center Explosion Backdrop */}
    {butterflyAnim && butterflyAnim.stage !== "crumpling" && (
      <div className="butterfly-flight-backdrop">
        {/* Stage 1: Flying Butterfly */}
        {butterflyAnim.stage === "flying" && (
          <>
            <div
              className="butterfly-flyer"
              style={{
                left: butterflyPos.x,
                top: butterflyPos.y,
                transform: "translate(-50%, -50%)",
              }}
              onClick={handleCatchButterfly}
              role="button"
              tabIndex={0}
              aria-label={isVietnamese ? "Bắt cánh bướm để mở lời luận giải" : "Catch the butterfly to reveal your reading"}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") handleCatchButterfly(); }}
            >
              <div
                className="butterfly-sprite-container"
                style={{
                  transform: `scaleX(${butterflyPos.facing}) rotate(${butterflyPos.tilt}deg)`,
                  transition: "transform 0.1s linear",
                }}
              >
                <video
                  src="/animation/excute.webm"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="butterfly-video-sprite"
                />
                <div className="butterfly-aura" />
              </div>
              <span className="butterfly-tap-label">✦ CHẠM ĐỂ BẮT ✦</span>
            </div>
            <div className="butterfly-guidance-pill">
              <p>✦ Bướm tinh linh đang mang thông điệp vũ trụ — Hãy chạm vào cánh bướm để mở lời giải!</p>
              <button type="button" onClick={handleCatchButterfly}>Bỏ qua & Xem ngay →</button>
            </div>
          </>
        )}

        {/* Stage 2: Glowing Purple Orb Gliding from Catch Position to Center */}
        {butterflyAnim.stage === "converging" && (
          <div
            className="purple-converge-orb"
            style={{
              "--start-x": `${butterflyAnim.catchPos?.x || butterflyPos.x}px`,
              "--start-y": `${butterflyAnim.catchPos?.y || butterflyPos.y}px`,
            } as React.CSSProperties}
            aria-hidden="true"
          />
        )}

        {/* Stage 3: Center Jackpot Explosion */}
        {butterflyAnim.stage === "exploding" && (
          <div className="purple-center-explosion" aria-hidden="true">
            <div className="jackpot-ring jackpot-ring-1" />
            <div className="jackpot-ring jackpot-ring-2" />
            <div className="jackpot-ring jackpot-ring-3" />
            <div className="jackpot-core-flare" />
            <div className="jackpot-starbeams" />

            {Array.from({ length: 20 }).map((_, i) => {
              const angle = (i * 360) / 20;
              const dist = 95 + (i % 3) * 50;
              const delay = (i % 4) * 0.025;
              const size = 14 + (i % 3) * 6;
              const isStar = i % 2 === 0;
              return (
                <span
                  key={i}
                  className={`jackpot-sparkle ${isStar ? "is-star" : "is-diamond"}`}
                  style={{
                    "--burst-angle": `${angle}deg`,
                    "--burst-dist": `${dist}px`,
                    "--burst-delay": `${delay}s`,
                    "--burst-size": `${size}px`,
                  } as React.CSSProperties}
                >
                  {isStar ? "✦" : "◆"}
                </span>
              );
            })}

            <div className="jackpot-banner-flash">
              <span>✦ THÔNG ĐIỆP ĐÃ MỞ ✦</span>
            </div>
          </div>
        )}
      </div>
    )}

    {assessmentPrompt && (
      <AssessmentPromptModal
        isVietnamese={isVietnamese}
        onStart={continueAssessment}
        onSkip={skipAssessmentForIdentity}
      />
    )}
    {selected && (() => {
      const illustrationSrc = getNumerologyImagePath(selected.key, selected.value, selected.title);
      return (
        <div className="indicator-ai-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !isLoading) closeModal(); }}>
          <section className={`indicator-ai-modal ${isLoading ? "is-loading" : "is-ready"}`} role="dialog" aria-modal="true" aria-labelledby="indicator-ai-title">
            <div className="indicator-ai-orbit" aria-hidden="true" />
            <button type="button" className="indicator-ai-close" onClick={closeModal} aria-label={isVietnamese ? "Đóng lời luận giải" : "Close interpretation"}>×</button>

            <div className="indicator-ai-modal-body indicator-ai-modal-split">
            {/* Left Column: Heading, Metadata, Status, and Detailed Interpretation */}
            <div className="indicator-ai-left-col">
              <p className="batch-kicker">NUMELYRA / {isVietnamese ? "CHỈ SỐ CÁ NHÂN" : "PERSONAL INDICATOR"}</p>
              <h2 id="indicator-ai-title">{selected.title}</h2>
              <p className="indicator-ai-value">{selected.name} · {selected.value}</p>
              <p className="indicator-ai-source is-local">
                {readingSource === "local"
                  ? (isVietnamese ? "ĐÃ LƯU TRÊN THIẾT BỊ · LUẬN GIẢI NGAY" : "SAVED ON THIS DEVICE · INSTANT READING")
                  : (isVietnamese ? "TỪ KHO KIẾN THỨC NUMELYRA" : "FROM THE NUMELYRA KNOWLEDGE LIBRARY")}
              </p>

              {isLoading && (
                <div className="indicator-ai-progress" aria-live="polite">
                  <div className="indicator-ai-progress-line">
                    <span className={analysisStage === "preparing" || analysisStage === "generating" || analysisStage === "complete" ? "is-active" : ""} />
                    <span className={analysisStage === "generating" || analysisStage === "complete" ? "is-active" : ""} />
                    <span className={analysisStage === "complete" ? "is-active" : ""} />
                  </div>
                  <div className="indicator-ai-status">
                    <span>{analysisStage === "preparing" ? "ĐANG CHUẨN BỊ DỮ LIỆU" : "ĐÃ CHUẨN BỊ"}</span>
                    <span>{analysisStage === "generating" ? "ĐANG TRA CỨU" : analysisStage === "complete" ? "ĐÃ TRA CỨU" : "CHỜ TRA CỨU"}</span>
                    <span>NUMELYRA</span>
                  </div>
                </div>
              )}

              <div className="indicator-ai-content">
                {isLoading && !analysis ? (
                  <div className="indicator-ai-loading-text">
                    <span className="indicator-ai-spinner">✦</span>
                    <p>NUMELYRA đang tra cứu tư liệu cho chỉ số <strong>{selected.title} {selected.value}</strong>…</p>
                  </div>
                ) : analysis ? (
                  <ReactMarkdown
                    components={{
                      strong: ({ node, ...props }) => <strong className="indicator-highlight-bold" {...props} />,
                      b: ({ node, ...props }) => <b className="indicator-highlight-bold" {...props} />,
                      h3: ({ node, ...props }) => <h3 className="indicator-section-h3" {...props} />,
                      h4: ({ node, ...props }) => <h4 className="indicator-section-h4" {...props} />,
                      li: ({ node, ...props }) => <li className="indicator-bullet-item" {...props} />,
                    }}
                  >
                    {analysis}
                  </ReactMarkdown>
                ) : (
                  <p>{isVietnamese ? "Chưa có lời luận giải." : "No interpretation available."}</p>
                )}
              </div>

              <div className="indicator-ai-actions">
                {analysisStage === "error" && (
                  <button type="button" className="indicator-ai-retry" onClick={() => { const index = indicators.findIndex((item) => item.name === selected.name); if (index >= 0) readIndicator(index, selected.title); }}>THỬ LẠI ↻</button>
                )}
                {!isLoading && <button type="button" className="indicator-ai-done" onClick={closeModal}>ĐÓNG LỜI GIẢI</button>}
              </div>
            </div>

            {/* Right Column: Sacred Energy Artwork Poster Card (Matching Layout from Image 2) */}
            <div className="indicator-ai-right-col">
              <div className="indicator-ai-poster-card">
                <p className="batch-kicker indicator-ai-poster-kicker">{isVietnamese ? "BIỂU TƯỢNG NĂNG LƯỢNG THIÊNG" : "SACRED ENERGY SYMBOL"}</p>
                {illustrationSrc ? (
                  <div className="indicator-ai-poster-media">
                    <img src={illustrationSrc} alt={selected.title} className="indicator-ai-poster-img" />
                    <div className="indicator-ai-poster-glow" />
                  </div>
                ) : (
                  <div className="indicator-ai-poster-fallback">
                    <span>✦</span>
                    <strong>{selected.value}</strong>
                  </div>
                )}
                <div className="indicator-ai-poster-meta">
                  <strong>{selected.title}</strong>
                  <span>CON SỐ BIỂU TRƯNG: {selected.value}</span>
                </div>
              </div>
            </div>
            </div>
          </section>
        </div>
      );
    })()}
  </Shell>;
}
